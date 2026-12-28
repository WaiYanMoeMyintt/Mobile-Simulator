import { spawn, type ChildProcess } from 'child_process';
import { EventEmitter } from 'events';
import * as fs from 'fs';
import WebSocket from 'ws';

export interface ViewportConfig {
  width: number;
  height: number;
  dpr: number;
  mobile: boolean;
  userAgent: string;
  quality: number;
}

interface PendingRpc {
  resolve: (value: any) => void;
  reject: (err: Error) => void;
}

export class CdpBrowserEngine extends EventEmitter {
  private proc: ChildProcess | null = null;
  private ws: WebSocket | null = null;
  private nextId = 1;
  private pending = new Map<number, PendingRpc>();
  private pageStack: string[] = [];
  private targetSessions = new Map<string, string>(); // targetId -> sessionId
  private targetUrls = new Map<string, string>();
  private tabTargets = new Map<string, string>(); // uiTabId -> baseTargetId
  private targetToTab = new Map<string, string>(); // baseTargetId -> uiTabId
  private activeUiTabId = 'tab-1';
  private viewport: ViewportConfig;
  private disposed = false;
  private browserPath: string;
  private profileDir: string;
  private lastFrameAt = 0;

  constructor(browserPath: string, profileDir: string, initialViewport: ViewportConfig) {
    super();
    this.browserPath = browserPath;
    this.profileDir = profileDir;
    this.viewport = initialViewport;
  }

  get activeTargetId(): string | undefined {
    return this.pageStack[this.pageStack.length - 1];
  }

  get activeSessionId(): string | undefined {
    const tid = this.activeTargetId;
    return tid ? this.targetSessions.get(tid) : undefined;
  }

  get isPopupActive(): boolean {
    return this.pageStack.length > 1;
  }

  async start(initialUrl: string, initialTabId = 'tab-1'): Promise<void> {
    if (this.disposed) return;
    this.activeUiTabId = initialTabId;

    fs.mkdirSync(this.profileDir, { recursive: true });

    const args = [
      '--headless=new',
      '--remote-debugging-port=0',
      `--user-data-dir=${this.profileDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
      '--disable-backgrounding-occluded-windows',
      '--window-size=1280,1080',
      'about:blank',
    ];

    const wsEndpoint = await new Promise<string>((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          reject(new Error('Timed out waiting for browser DevTools endpoint.'));
        }
      }, 15000);

      this.proc = spawn(this.browserPath, args, {
        stdio: ['ignore', 'ignore', 'pipe'],
        windowsHide: true,
      });

      this.proc.on('error', (err) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          reject(err);
        }
      });

      this.proc.on('exit', (code) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          reject(new Error(`Browser exited prematurely with code ${code}.`));
        } else if (!this.disposed) {
          this.emit('error', new Error('Browser process closed unexpectedly.'));
        }
      });

      let stderrBuf = '';
      this.proc.stderr?.on('data', (chunk: Buffer) => {
        stderrBuf += chunk.toString('utf8');
        const match = stderrBuf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
        if (match && !settled) {
          settled = true;
          clearTimeout(timer);
          resolve(match[1]);
        }
      });
    });

    await this.connectWebSocket(wsEndpoint);
    await this.send('Target.setDiscoverTargets', { discover: true });

    const { targetInfos } = await this.send('Target.getTargets');
    const pageTarget =
      (targetInfos || []).find((t: any) => t.type === 'page') ||
      null;

    if (pageTarget) {
      this.tabTargets.set(this.activeUiTabId, pageTarget.targetId);
      this.targetToTab.set(pageTarget.targetId, this.activeUiTabId);
      await this.switchToTarget(pageTarget.targetId, false);
      if (initialUrl && initialUrl !== 'about:blank') {
        await this.navigate(initialUrl);
      }
    } else {
      const { targetId } = await this.send('Target.createTarget', { url: 'about:blank' });
      this.tabTargets.set(this.activeUiTabId, targetId);
      this.targetToTab.set(targetId, this.activeUiTabId);
      await this.switchToTarget(targetId, false);
      if (initialUrl && initialUrl !== 'about:blank') {
        await this.navigate(initialUrl);
      }
    }
  }

  private connectWebSocket(wsUrl: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(wsUrl, { perMessageDeflate: false });
      this.ws = ws;

      ws.once('open', () => resolve());
      ws.once('error', (err) => reject(err));

      ws.on('message', (raw) => {
        try {
          const msg = JSON.parse(raw.toString('utf8'));
          if (msg.id && this.pending.has(msg.id)) {
            const rpc = this.pending.get(msg.id)!;
            this.pending.delete(msg.id);
            if (msg.error) {
              rpc.reject(new Error(msg.error.message || 'CDP error'));
            } else {
              rpc.resolve(msg.result);
            }
            return;
          }
          this.handleCdpEvent(msg);
        } catch {
          // Ignore malformed frame
        }
      });

      ws.on('close', () => {
        for (const [, rpc] of this.pending) {
          rpc.reject(new Error('WebSocket closed'));
        }
        this.pending.clear();
      });
    });
  }

  private send(method: string, params?: Record<string, any>, sessionId?: string): Promise<any> {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      return Promise.reject(new Error('Browser socket is not open'));
    }
    const id = this.nextId++;
    const payload: Record<string, any> = { id, method };
    if (params) payload.params = params;
    if (sessionId) payload.sessionId = sessionId;

    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws!.send(JSON.stringify(payload), (err) => {
        if (err && this.pending.has(id)) {
          this.pending.delete(id);
          reject(err);
        }
      });
    });
  }

  private handleCdpEvent(msg: any): void {
    const { method, params, sessionId } = msg;
    if (!method) return;

    if (method === 'Target.targetCreated' && params?.targetInfo) {
      const info = params.targetInfo;
      if (info.type === 'page') {
        this.targetUrls.set(info.targetId, info.url || '');
        // Auto-focus popup targets (e.g., Google OAuth window.open)
        if (info.openerId && this.pageStack.includes(info.openerId) && !this.pageStack.includes(info.targetId)) {
          const ownerTab = this.targetToTab.get(info.openerId);
          if (ownerTab) {
            this.targetToTab.set(info.targetId, ownerTab);
          }
          void this.switchToTarget(info.targetId, true);
        }
      }
      return;
    }

    if (method === 'Target.targetInfoChanged' && params?.targetInfo) {
      const info = params.targetInfo;
      this.targetUrls.set(info.targetId, info.url || '');
      if (info.targetId === this.activeTargetId && info.url) {
        this.emit('url', {
          tabId: this.targetToTab.get(info.targetId) || this.activeUiTabId,
          url: info.url,
          title: info.title || '',
          isPopup: this.isPopupActive,
        });
      }
      return;
    }

    if (method === 'Target.targetDestroyed' && params?.targetId) {
      const deadId = params.targetId;
      this.targetSessions.delete(deadId);
      this.targetUrls.delete(deadId);
      this.targetToTab.delete(deadId);
      const idx = this.pageStack.indexOf(deadId);
      if (idx !== -1) {
        const wasActive = idx === this.pageStack.length - 1;
        this.pageStack.splice(idx, 1);
        if (wasActive && this.pageStack.length > 0) {
          const parentId = this.pageStack[this.pageStack.length - 1];
          void this.switchToTarget(parentId, false);
        }
      }
      return;
    }

    if (sessionId !== this.activeSessionId) {
      return;
    }

    if (method === 'Page.screencastFrame' && params) {
      this.lastFrameAt = Date.now();
      void this.send('Page.screencastFrameAck', { sessionId: params.sessionId }, sessionId).catch(() => {});
      this.emit('frame', {
        data: params.data,
        metadata: params.metadata,
      });
      return;
    }

    if (method === 'Page.loadEventFired') {
      void this.emitSeedFrame(sessionId);
      return;
    }

    if (method === 'Page.frameNavigated' && params?.frame && !params.frame.parentId) {
      this.emit('url', {
        tabId: this.activeUiTabId,
        url: params.frame.url,
        title: '',
        isPopup: this.isPopupActive,
      });
      return;
    }

    if (method === 'Page.navigatedWithinDocument' && params?.url) {
      this.emit('url', {
        tabId: this.activeUiTabId,
        url: params.url,
        title: '',
        isPopup: this.isPopupActive,
      });
      return;
    }

    if (method === 'Page.javascriptDialogOpening') {
      void this.send('Page.handleJavaScriptDialog', { accept: true }, sessionId).catch(() => {});
    }
  }

  private async switchToTarget(targetId: string, pushToStack: boolean): Promise<void> {
    if (this.disposed) return;

    const prevSession = this.activeSessionId;
    if (prevSession && prevSession !== this.targetSessions.get(targetId)) {
      await this.send('Page.stopScreencast', {}, prevSession).catch(() => {});
    }

    if (pushToStack) {
      if (!this.pageStack.includes(targetId)) {
        this.pageStack.push(targetId);
      }
    } else if (!this.pageStack.includes(targetId)) {
      this.pageStack = [targetId];
    }

    let sessionId = this.targetSessions.get(targetId);
    if (!sessionId) {
      const attached = await this.send('Target.attachToTarget', { targetId, flatten: true });
      sessionId = attached.sessionId;
      this.targetSessions.set(targetId, sessionId!);
      await this.send('Page.enable', {}, sessionId);
      await this.send('Runtime.enable', {}, sessionId).catch(() => {});
      await this.send('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: false, flatten: true }, sessionId).catch(() => {});
    }

    await this.applyEmulation(sessionId!);
    await this.startScreencast(sessionId!);
    void this.scheduleSeedFrame(sessionId!);

    const url = this.targetUrls.get(targetId) || '';
    if (url) {
      this.emit('url', {
        tabId: this.targetToTab.get(targetId) || this.activeUiTabId,
        url,
        title: '',
        isPopup: this.isPopupActive,
      });
    }
    this.emit('popup', { isPopup: this.isPopupActive, url });
  }

  async createTab(tabId: string, url?: string): Promise<void> {
    if (this.disposed) return;
    this.activeUiTabId = tabId;
    const { targetId } = await this.send('Target.createTarget', { url: 'about:blank' });
    this.tabTargets.set(tabId, targetId);
    this.targetToTab.set(targetId, tabId);
    await this.switchToTarget(targetId, false);
    if (url && url !== 'about:blank') {
      await this.navigate(url);
    }
  }

  async activateTab(tabId: string, fallbackUrl?: string): Promise<void> {
    if (this.disposed) return;
    this.activeUiTabId = tabId;
    const targetId = this.tabTargets.get(tabId);
    if (targetId && this.targetUrls.has(targetId)) {
      await this.switchToTarget(targetId, false);
      const sessionId = this.activeSessionId;
      if (sessionId) {
        void this.emitSeedFrame(sessionId);
      }
      return;
    }
    await this.createTab(tabId, fallbackUrl);
  }

  async closeTab(tabId: string): Promise<void> {
    const targetId = this.tabTargets.get(tabId);
    this.tabTargets.delete(tabId);
    if (targetId) {
      this.targetToTab.delete(targetId);
      await this.send('Target.closeTarget', { targetId }).catch(() => {});
    }
  }

  async returnFromPopup(): Promise<void> {
    if (this.pageStack.length <= 1) return;
    const popupId = this.pageStack.pop()!;
    const parentId = this.pageStack[this.pageStack.length - 1];
    await this.send('Target.closeTarget', { targetId: popupId }).catch(() => {});
    await this.switchToTarget(parentId, false);
  }

  private async applyEmulation(sessionId: string): Promise<void> {
    const { width, height, dpr, mobile, userAgent } = this.viewport;
    await this.send(
      'Emulation.setDeviceMetricsOverride',
      {
        width: Math.max(200, Math.round(width)),
        height: Math.max(200, Math.round(height)),
        deviceScaleFactor: dpr,
        mobile,
        screenWidth: Math.max(200, Math.round(width)),
        screenHeight: Math.max(200, Math.round(height)),
      },
      sessionId
    );
    await this.send('Emulation.setTouchEmulationEnabled', { enabled: mobile, maxTouchPoints: 5 }, sessionId).catch(() => {});
    await this.send(
      'Emulation.setEmitTouchEventsForMouse',
      { enabled: mobile, configuration: mobile ? 'mobile' : 'desktop' },
      sessionId
    ).catch(() => {});
    if (userAgent) {
      await this.send('Emulation.setUserAgentOverride', { userAgent }, sessionId).catch(() => {});
    }
  }

  private async startScreencast(sessionId: string): Promise<void> {
    const maxW = Math.min(1600, Math.round(this.viewport.width * Math.min(this.viewport.dpr, 2)));
    const maxH = Math.min(2000, Math.round(this.viewport.height * Math.min(this.viewport.dpr, 2)));
    await this.send(
      'Page.startScreencast',
      {
        format: 'jpeg',
        quality: this.viewport.quality,
        maxWidth: maxW,
        maxHeight: maxH,
        everyNthFrame: 1,
      },
      sessionId
    );
  }

  private async emitSeedFrame(sessionId: string): Promise<void> {
    if (this.disposed || sessionId !== this.activeSessionId) return;
    try {
      const res = await this.send(
        'Page.captureScreenshot',
        { format: 'jpeg', quality: this.viewport.quality },
        sessionId
      );
      if (res?.data && !this.disposed && sessionId === this.activeSessionId) {
        this.lastFrameAt = Date.now();
        this.emit('frame', { data: res.data, metadata: {} });
      }
    } catch {
      // Ignore transient capture error during navigation
    }
  }

  private async scheduleSeedFrame(sessionId: string): Promise<void> {
    const startCheck = Date.now();
    setTimeout(() => {
      if (!this.disposed && sessionId === this.activeSessionId && this.lastFrameAt < startCheck) {
        void this.emitSeedFrame(sessionId);
      }
    }, 350);
  }

  async updateViewport(next: ViewportConfig): Promise<void> {
    this.viewport = next;
    const sessionId = this.activeSessionId;
    if (!sessionId) return;
    await this.send('Page.stopScreencast', {}, sessionId).catch(() => {});
    await this.applyEmulation(sessionId);
    await this.startScreencast(sessionId);
    void this.emitSeedFrame(sessionId);
  }

  async navigate(url: string): Promise<void> {
    const sessionId = this.activeSessionId;
    if (!sessionId) return;
    await this.send('Page.navigate', { url }, sessionId);
  }

  async reload(ignoreCache = false): Promise<void> {
    const sessionId = this.activeSessionId;
    if (!sessionId) return;
    await this.send('Page.reload', { ignoreCache }, sessionId);
  }

  async goBack(): Promise<void> {
    const sessionId = this.activeSessionId;
    if (!sessionId) return;
    const history = await this.send('Page.getNavigationHistory', {}, sessionId);
    if (history.currentIndex > 0) {
      const entry = history.entries[history.currentIndex - 1];
      await this.send('Page.navigateToHistoryEntry', { entryId: entry.id }, sessionId);
      return;
    }
    if (this.isPopupActive) {
      await this.returnFromPopup();
    }
  }

  async goForward(): Promise<void> {
    const sessionId = this.activeSessionId;
    if (!sessionId) return;
    const history = await this.send('Page.getNavigationHistory', {}, sessionId);
    if (history.currentIndex < history.entries.length - 1) {
      const entry = history.entries[history.currentIndex + 1];
      await this.send('Page.navigateToHistoryEntry', { entryId: entry.id }, sessionId);
    }
  }

  async dispatchMouse(params: {
    type: 'mousePressed' | 'mouseReleased' | 'mouseMoved' | 'mouseWheel';
    x: number;
    y: number;
    button?: 'left' | 'right' | 'middle' | 'none';
    clickCount?: number;
    deltaX?: number;
    deltaY?: number;
  }): Promise<void> {
    const sessionId = this.activeSessionId;
    if (!sessionId) return;
    await this.send('Input.dispatchMouseEvent', params, sessionId).catch(() => {});
  }

  async dispatchKey(params: {
    type: 'keyDown' | 'keyUp' | 'char';
    key?: string;
    code?: string;
    text?: string;
    windowsVirtualKeyCode?: number;
    modifiers?: number;
  }): Promise<void> {
    const sessionId = this.activeSessionId;
    if (!sessionId) return;
    await this.send('Input.dispatchKeyEvent', params, sessionId).catch(() => {});
  }

  async insertText(text: string): Promise<void> {
    const sessionId = this.activeSessionId;
    if (!sessionId || !text) return;
    await this.send('Input.insertText', { text }, sessionId).catch(() => {});
  }

  async captureScreenshot(): Promise<string | null> {
    const sessionId = this.activeSessionId;
    if (!sessionId) return null;
    const res = await this.send('Page.captureScreenshot', { format: 'png' }, sessionId);
    return res?.data || null;
  }

  dispose(): void {
    this.disposed = true;
    try {
      this.ws?.close();
    } catch {}
    this.ws = null;
    try {
      this.proc?.kill();
    } catch {}
    this.proc = null;
  }
}
