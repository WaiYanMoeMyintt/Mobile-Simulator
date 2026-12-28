import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import { pathToFileURL } from 'url';
import { spawn } from 'child_process';
import { findLocalBrowser } from './browserFinder';
import { CdpBrowserEngine, type ViewportConfig } from './cdpEngine';
import { getDevicePreset } from './devices';
import { buildWebviewHtml } from './webviewContent';

let currentPanel: SimulatorPanel | undefined;

class SimulatorPanel {
  private readonly panel: vscode.WebviewPanel;
  private readonly context: vscode.ExtensionContext;
  private cdp: CdpBrowserEngine | null = null;
  private viewport: ViewportConfig;
  private disposed = false;

  constructor(panel: vscode.WebviewPanel, context: vscode.ExtensionContext, initialUrl: string) {
    this.panel = panel;
    this.context = context;

    const cfg = vscode.workspace.getConfiguration('simulatorPreview');
    const deviceId = cfg.get<string>('defaultDevice', 'iphone-16-pro');
    const engineMode = cfg.get<'cdp' | 'iframe'>('defaultEngine', 'cdp');
    const customBrowserPath = cfg.get<string>('browserPath', '');
    const quality = Math.max(40, Math.min(100, cfg.get<number>('screencastQuality', 85)));

    const preset = getDevicePreset(deviceId);
    this.viewport = {
      width: preset.width,
      height: preset.height,
      dpr: preset.dpr,
      mobile: preset.mobile,
      userAgent: preset.userAgent,
      quality,
    };

    const detected = findLocalBrowser(customBrowserPath);

    this.panel.webview.html = buildWebviewHtml({
      initialUrl,
      initialDeviceId: preset.id,
      initialEngine: engineMode,
      hasBrowser: Boolean(detected),
      browserName: detected?.name || 'Chrome/Edge',
    });

    this.panel.onDidDispose(() => this.dispose());

    this.panel.webview.onDidReceiveMessage(async (msg) => {
      if (this.disposed || !msg?.type) return;

      switch (msg.type) {
        case 'startCdp':
          if (msg.viewport) {
            this.viewport = {
              ...this.viewport,
              width: Number(msg.viewport.width) || this.viewport.width,
              height: Number(msg.viewport.height) || this.viewport.height,
              dpr: Number(msg.viewport.dpr) || this.viewport.dpr,
              mobile: Boolean(msg.viewport.mobile),
              userAgent: String(msg.viewport.userAgent || this.viewport.userAgent),
            };
          }
          await this.startCdpEngine(msg.url || initialUrl, String(msg.tabId || 'tab-1'));
          break;

        case 'createTab':
          if (msg.tabId) {
            await this.cdp?.createTab(String(msg.tabId), msg.url ? String(msg.url) : undefined).catch(() => {});
          }
          break;

        case 'activateTab':
          if (msg.tabId) {
            await this.cdp?.activateTab(String(msg.tabId), msg.url ? String(msg.url) : undefined).catch(() => {});
          }
          break;

        case 'closeTab':
          if (msg.tabId) {
            await this.cdp?.closeTab(String(msg.tabId)).catch(() => {});
          }
          break;

        case 'switchEngine':
          if (msg.engine === 'cdp') {
            await this.startCdpEngine(msg.url || initialUrl);
          } else {
            this.stopCdpEngine();
          }
          break;

        case 'setViewport':
          if (msg.viewport) {
            this.viewport = {
              ...this.viewport,
              width: Number(msg.viewport.width) || this.viewport.width,
              height: Number(msg.viewport.height) || this.viewport.height,
              dpr: Number(msg.viewport.dpr) || this.viewport.dpr,
              mobile: Boolean(msg.viewport.mobile),
              userAgent: String(msg.viewport.userAgent || this.viewport.userAgent),
            };
            await this.cdp?.updateViewport(this.viewport).catch(() => {});
          }
          break;

        case 'navigate':
          await this.cdp?.navigate(String(msg.url || '')).catch(() => {});
          break;

        case 'reload':
          await this.cdp?.reload(Boolean(msg.ignoreCache)).catch(() => {});
          break;

        case 'goBack':
          await this.cdp?.goBack().catch(() => {});
          break;

        case 'goForward':
          await this.cdp?.goForward().catch(() => {});
          break;

        case 'returnFromPopup':
          await this.cdp?.returnFromPopup().catch(() => {});
          break;

        case 'mouse':
          if (msg.event) {
            await this.cdp?.dispatchMouse(msg.event);
          }
          break;

        case 'key':
          if (msg.event) {
            await this.cdp?.dispatchKey(msg.event);
          }
          break;

        case 'insertText':
          if (msg.text) {
            await this.cdp?.insertText(String(msg.text));
          }
          break;

        case 'screenshot':
          await this.saveScreenshot();
          break;

        case 'popout':
          await this.openExternalMobileWindow(String(msg.url || initialUrl));
          break;
      }
    });
  }

  public navigate(url: string): void {
    this.panel.reveal(vscode.ViewColumn.Beside);
    void this.panel.webview.postMessage({ type: 'navigateTo', url });
  }

  private async startCdpEngine(url: string, initialTabId = 'tab-1'): Promise<void> {
    if (this.cdp || this.disposed) return;

    const cfg = vscode.workspace.getConfiguration('simulatorPreview');
    const detected = findLocalBrowser(cfg.get<string>('browserPath', ''));
    if (!detected) {
      void this.panel.webview.postMessage({
        type: 'engineError',
        error: 'Chrome, Edge, or Brave was not found. Set simulatorPreview.browserPath in Settings or use Quick Frame mode.',
      });
      return;
    }

    const profileDir = path.join(this.context.globalStorageUri.fsPath, 'browser-profile');
    const engine = new CdpBrowserEngine(detected.executablePath, profileDir, this.viewport);
    this.cdp = engine;

    engine.on('frame', (frame) => {
      if (!this.disposed) {
        void this.panel.webview.postMessage({ type: 'frame', data: frame.data });
      }
    });

    engine.on('url', (info) => {
      if (!this.disposed) {
        void this.panel.webview.postMessage({
          type: 'url',
          tabId: info.tabId,
          url: info.url,
          title: info.title,
          isPopup: info.isPopup,
        });
      }
    });

    engine.on('popup', (info) => {
      if (!this.disposed) {
        void this.panel.webview.postMessage({ type: 'popup', isPopup: info.isPopup, url: info.url });
      }
    });

    engine.on('error', (err) => {
      if (!this.disposed) {
        void this.panel.webview.postMessage({ type: 'engineError', error: err.message });
      }
    });

    try {
      await engine.start(url, initialTabId);
      if (!this.disposed) {
        void this.panel.webview.postMessage({ type: 'engineReady', browserName: detected.name });
      }
    } catch (err: any) {
      this.stopCdpEngine();
      if (!this.disposed) {
        void this.panel.webview.postMessage({
          type: 'engineError',
          error: err?.message || 'Failed to launch local browser session.',
        });
      }
    }
  }

  private stopCdpEngine(): void {
    if (this.cdp) {
      this.cdp.dispose();
      this.cdp = null;
    }
  }

  private async saveScreenshot(): Promise<void> {
    if (!this.cdp) {
      void vscode.window.showInformationMessage('Switch to Browser Engine (OAuth) mode to capture PNG screenshots.');
      return;
    }
    const base64 = await this.cdp.captureScreenshot().catch(() => null);
    if (!base64) {
      void vscode.window.showErrorMessage('Unable to capture simulator screenshot.');
      return;
    }

    const defaultDir =
      vscode.workspace.workspaceFolders?.[0]?.uri.fsPath || process.env['USERPROFILE'] || process.env['HOME'] || '';
    const defaultUri = vscode.Uri.file(path.join(defaultDir, `simulator-${Date.now()}.png`));
    const saveUri = await vscode.window.showSaveDialog({
      defaultUri,
      filters: { 'PNG Image': ['png'] },
      title: 'Save Simulator Screenshot',
    });
    if (!saveUri) return;

    fs.writeFileSync(saveUri.fsPath, Buffer.from(base64, 'base64'));
    const action = await vscode.window.showInformationMessage(
      `Saved screenshot to ${path.basename(saveUri.fsPath)}`,
      'Open Image'
    );
    if (action === 'Open Image') {
      void vscode.commands.executeCommand('vscode.open', saveUri);
    }
  }

  private async openExternalMobileWindow(url: string): Promise<void> {
    const cfg = vscode.workspace.getConfiguration('simulatorPreview');
    const detected = findLocalBrowser(cfg.get<string>('browserPath', ''));
    if (detected) {
      const w = Math.max(360, this.viewport.width + 24);
      const h = Math.max(640, this.viewport.height + 64);
      spawn(detected.executablePath, [`--app=${url}`, `--window-size=${w},${h}`], {
        detached: true,
        stdio: 'ignore',
      }).unref();
      return;
    }
    void vscode.env.openExternal(vscode.Uri.parse(url));
  }

  public dispose(): void {
    this.disposed = true;
    this.stopCdpEngine();
    currentPanel = undefined;
  }
}

function openSimulator(context: vscode.ExtensionContext, targetUrl?: string): void {
  const cfg = vscode.workspace.getConfiguration('simulatorPreview');
  const url = targetUrl || cfg.get<string>('defaultUrl', 'http://localhost:3000');

  if (currentPanel) {
    currentPanel.navigate(url);
    return;
  }

  const panel = vscode.window.createWebviewPanel(
    'simulatorPreviewPanel',
    'Miracle — Mobile Simulator',
    vscode.ViewColumn.Beside,
    {
      enableScripts: true,
      retainContextWhenHidden: true,
    }
  );

  currentPanel = new SimulatorPanel(panel, context, url);
}

export function activate(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand('simulatorPreview.open', () => {
      openSimulator(context);
    }),

    vscode.commands.registerCommand('simulatorPreview.openUrl', async () => {
      const cfg = vscode.workspace.getConfiguration('simulatorPreview');
      const input = await vscode.window.showInputBox({
        prompt: 'Enter URL to open in Apple & Mobile Simulator',
        value: cfg.get<string>('defaultUrl', 'http://localhost:3000'),
        placeHolder: 'http://localhost:3000',
      });
      if (input && input.trim()) {
        openSimulator(context, input.trim());
      }
    }),

    vscode.commands.registerCommand('simulatorPreview.openCurrentHtml', (uri?: vscode.Uri) => {
      const fileUri = uri || vscode.window.activeTextEditor?.document.uri;
      if (!fileUri) {
        void vscode.window.showWarningMessage('Open an HTML file first to preview it.');
        return;
      }
      openSimulator(context, pathToFileURL(fileUri.fsPath).href);
    })
  );
}

export function deactivate(): void {
  currentPanel?.dispose();
}
