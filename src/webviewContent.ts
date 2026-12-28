import { DEVICE_PRESETS } from './devices';

export interface WebviewInitOptions {
  initialUrl: string;
  initialDeviceId: string;
  initialEngine: 'cdp' | 'iframe';
  hasBrowser: boolean;
  browserName: string;
}

export function buildWebviewHtml(opts: WebviewInitOptions): string {
  const presetsJson = JSON.stringify(DEVICE_PRESETS);
  const initJson = JSON.stringify(opts);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: https: http:; frame-src http: https: file:; style-src 'unsafe-inline'; script-src 'unsafe-inline';" />
<title>Apple & Mobile Simulator</title>
<style>
  :root {
    --sim-bg: var(--vscode-editor-background, #1e1e1e);
    --sim-bar-bg: var(--vscode-editorGroupHeader-tabsBackground, #252526);
    --sim-statusbar-bg: var(--vscode-statusBar-background, #181818);
    --sim-border: var(--vscode-panel-border, #2d2d30);
    --sim-border-subtle: rgba(128, 128, 128, 0.22);
    --sim-input-bg: var(--vscode-input-background, #2a2a2c);
    --sim-input-fg: var(--vscode-input-foreground, #cccccc);
    --sim-input-border: var(--vscode-input-border, #3c3c3c);
    --sim-btn-bg: var(--vscode-button-background, #0e639c);
    --sim-btn-fg: var(--vscode-button-foreground, #ffffff);
    --sim-btn-hover: var(--vscode-button-hoverBackground, #1177bb);
    --sim-sec-bg: var(--vscode-button-secondaryBackground, #313134);
    --sim-sec-fg: var(--vscode-button-secondaryForeground, #cccccc);
    --sim-sec-hover: var(--vscode-button-secondaryHoverBackground, #3c3c40);
    --sim-hover: var(--vscode-toolbar-hoverBackground, rgba(255, 255, 255, 0.08));
    --sim-fg: var(--vscode-foreground, #cccccc);
    --sim-muted: var(--vscode-descriptionForeground, #8b949e);
    --sim-focus: var(--vscode-focusBorder, #007fd4);
    --sim-scroll: var(--vscode-scrollbarSlider-background, rgba(121, 121, 121, 0.35));
    --sim-scroll-hover: var(--vscode-scrollbarSlider-hoverBackground, rgba(121, 121, 121, 0.55));
    --sim-ok: #3fb950;
    --sim-warn: #d29922;

    /* Apple Device Chassis Tokens (Natural Titanium Default) */
    --chassis-grad: linear-gradient(145deg, #9d9991 0%, #6d6a63 22%, #524f49 52%, #7d7971 80%, #98948c 100%);
    --chassis-btn: linear-gradient(180deg, #8b8780 0%, #64615b 50%, #7d7972 100%);
    --chassis-shadow: 0 18px 42px rgba(0, 0, 0, 0.55), 0 2px 8px rgba(0, 0, 0, 0.38);
    --chassis-bezel: #000000;
  }

  * {
    box-sizing: border-box;
  }

  html, body {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: var(--sim-bg);
    color: var(--sim-fg);
    font-family: var(--vscode-font-family, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
    font-size: 12px;
    line-height: 1.3;
    -webkit-font-smoothing: antialiased;
    user-select: none;
  }

  .app {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    background: var(--sim-bg);
  }

  /* ---------- Top Toolbar (Native VS Code Chrome) ---------- */
  .toolbar {
    flex: 0 0 auto;
    display: flex;
    flex-direction: column;
    background: var(--sim-bar-bg);
    border-bottom: 1px solid var(--sim-border);
  }

  .toolbar-row {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 5px 10px;
    min-height: 36px;
    flex-wrap: wrap;
  }

  /* Browser Tab Strip (+ New Tab) */
  .tab-strip {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 4px 10px 0 10px;
    min-height: 31px;
    background: var(--vscode-tab-inactiveBackground, #1b1b1c);
    border-bottom: 1px solid var(--sim-border);
    overflow-x: auto;
    scrollbar-width: none;
  }

  .tab-strip::-webkit-scrollbar {
    display: none;
  }

  .tab-list {
    display: flex;
    align-items: center;
    gap: 3px;
    min-width: 0;
  }

  .sim-tab {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 26px;
    max-width: 170px;
    padding: 0 8px;
    border: 1px solid transparent;
    border-bottom: none;
    border-top-left-radius: 5px;
    border-top-right-radius: 5px;
    background: transparent;
    color: var(--sim-muted);
    font-size: 11.5px;
    cursor: pointer;
    flex-shrink: 0;
  }

  .sim-tab:hover {
    background: rgba(255, 255, 255, 0.05);
    color: var(--sim-fg);
  }

  .sim-tab.active {
    background: var(--sim-bar-bg);
    color: #ffffff;
    border-color: var(--sim-border);
    box-shadow: inset 0 1.5px 0 var(--sim-focus);
  }

  .sim-tab-label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .sim-tab-close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 16px;
    height: 16px;
    border: none;
    border-radius: 3px;
    background: transparent;
    color: var(--sim-muted);
    cursor: pointer;
    padding: 0;
    font-size: 13px;
    line-height: 1;
    flex-shrink: 0;
  }

  .sim-tab-close:hover {
    background: rgba(255, 255, 255, 0.14);
    color: #ffffff;
  }

  .new-tab-btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: 24px;
    padding: 0 8px;
    margin-bottom: 2px;
    border: 1px solid var(--sim-border-subtle);
    border-radius: 4px;
    background: var(--sim-input-bg);
    color: var(--sim-fg);
    font-size: 11px;
    font-family: inherit;
    cursor: pointer;
    flex-shrink: 0;
    white-space: nowrap;
  }

  .new-tab-btn:hover {
    background: var(--sim-hover);
    border-color: rgba(255, 255, 255, 0.25);
  }

  .new-tab-btn svg {
    width: 12px;
    height: 12px;
    stroke: currentColor;
    fill: none;
    stroke-width: 2;
    stroke-linecap: round;
  }

  .refresh-btn {
    border: 1px solid var(--sim-border-subtle);
    background: var(--sim-input-bg);
    padding: 0 8px;
    font-weight: 500;
  }

  .refresh-btn:hover {
    background: var(--sim-hover);
    border-color: rgba(255, 255, 255, 0.24);
  }

  .toolbar-row.secondary {
    min-height: 32px;
    padding: 4px 10px;
    background: var(--sim-bg);
    border-top: 1px solid var(--sim-border);
    justify-content: space-between;
  }

  .group {
    display: flex;
    align-items: center;
    gap: 4px;
    min-width: 0;
  }

  .divider {
    width: 1px;
    height: 16px;
    background: var(--sim-border-subtle);
    margin: 0 2px;
  }

  .icon-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    height: 26px;
    min-width: 26px;
    padding: 0 6px;
    border: 1px solid transparent;
    border-radius: 4px;
    background: transparent;
    color: var(--sim-fg);
    cursor: pointer;
    font-size: 11px;
    font-family: inherit;
    white-space: nowrap;
  }

  .icon-btn:hover {
    background: var(--sim-hover);
  }

  .icon-btn:active {
    background: rgba(255, 255, 255, 0.12);
  }

  .icon-btn.active {
    background: var(--sim-sec-bg);
    border-color: var(--sim-border-subtle);
    color: #ffffff;
  }

  .icon-btn svg {
    width: 14px;
    height: 14px;
    stroke: currentColor;
    fill: none;
    stroke-width: 1.7;
    stroke-linecap: round;
    stroke-linejoin: round;
    flex-shrink: 0;
  }

  /* Address Bar */
  .url-box {
    flex: 1;
    min-width: 200px;
    display: flex;
    align-items: center;
    height: 26px;
    background: var(--sim-input-bg);
    border: 1px solid var(--sim-input-border);
    border-radius: 4px;
    padding: 0 3px 0 8px;
    gap: 5px;
  }

  .url-box:focus-within {
    border-color: var(--sim-focus);
  }

  .url-icon {
    width: 13px;
    height: 13px;
    color: var(--sim-muted);
    flex-shrink: 0;
  }

  .url-input {
    flex: 1;
    min-width: 0;
    height: 100%;
    border: none;
    outline: none;
    background: transparent;
    color: var(--sim-input-fg);
    font-size: 12px;
    font-family: var(--vscode-editor-font-family, Consolas, "Courier New", monospace);
    user-select: text;
  }

  .port-chip {
    border: none;
    background: transparent;
    color: var(--sim-muted);
    font-size: 11px;
    font-family: var(--vscode-editor-font-family, Consolas, monospace);
    padding: 2px 5px;
    border-radius: 3px;
    cursor: pointer;
  }

  .port-chip:hover {
    color: var(--sim-fg);
    background: var(--sim-hover);
  }

  .go-btn {
    height: 20px;
    padding: 0 9px;
    border: none;
    border-radius: 3px;
    background: var(--sim-btn-bg);
    color: var(--sim-btn-fg);
    font-size: 11px;
    font-weight: 500;
    font-family: inherit;
    cursor: pointer;
  }

  .go-btn:hover {
    background: var(--sim-btn-hover);
  }

  /* Native VS Code Select & Numeric Inputs */
  .vs-select, .dim-input {
    height: 24px;
    background: var(--vscode-dropdown-background, var(--sim-input-bg));
    color: var(--vscode-dropdown-foreground, var(--sim-input-fg));
    border: 1px solid var(--vscode-dropdown-border, var(--sim-input-border));
    border-radius: 4px;
    font-size: 11.5px;
    font-family: inherit;
    padding: 0 7px;
    outline: none;
    cursor: pointer;
  }

  .vs-select:focus, .dim-input:focus {
    border-color: var(--sim-focus);
  }

  .dim-input {
    width: 52px;
    text-align: center;
    cursor: text;
    font-variant-numeric: tabular-nums;
  }

  /* Compact Mode Switch */
  .mode-wrap {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 26px;
    padding: 0 8px;
    background: var(--sim-input-bg);
    border: 1px solid var(--sim-input-border);
    border-radius: 4px;
  }

  .status-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--sim-ok);
    flex-shrink: 0;
  }

  .status-dot.warn {
    background: var(--sim-warn);
  }

  .mode-select {
    border: none;
    background: transparent;
    color: var(--sim-fg);
    font-size: 11.5px;
    font-family: inherit;
    outline: none;
    cursor: pointer;
    padding-right: 2px;
  }

  .mode-select option {
    background: var(--sim-bar-bg);
    color: var(--sim-fg);
  }

  /* OAuth Popup Bar */
  .popup-bar {
    display: none;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 5px 12px;
    background: rgba(14, 99, 156, 0.16);
    border-bottom: 1px solid rgba(14, 99, 156, 0.45);
    color: var(--sim-fg);
    font-size: 11.5px;
  }

  .popup-bar.visible {
    display: flex;
  }

  .popup-btn {
    border: 1px solid var(--sim-border-subtle);
    background: var(--sim-sec-bg);
    color: var(--sim-sec-fg);
    padding: 2px 9px;
    border-radius: 3px;
    font-size: 11px;
    cursor: pointer;
  }

  .popup-btn:hover {
    background: var(--sim-sec-hover);
  }

  /* ---------- Scrollable Simulator Stage (Fixes 100% Zoom Clipping) ---------- */
  .stage {
    flex: 1 1 0;
    min-height: 0;
    width: 100%;
    overflow: auto;
    display: flex;
    padding: 24px;
    background: var(--sim-bg);
  }

  .stage::-webkit-scrollbar {
    width: 10px;
    height: 10px;
  }

  .stage::-webkit-scrollbar-thumb {
    background: var(--sim-scroll);
    border-radius: 5px;
  }

  .stage::-webkit-scrollbar-thumb:hover {
    background: var(--sim-scroll-hover);
  }

  .stage::-webkit-scrollbar-corner {
    background: transparent;
  }

  .stage-sizer {
    position: relative;
    flex: 0 0 auto;
    margin: auto;
    transition: width 0.26s cubic-bezier(0.22, 1, 0.36, 1), height 0.26s cubic-bezier(0.22, 1, 0.36, 1);
  }

  .device-wrapper {
    position: absolute;
    top: 0;
    left: 0;
    transform-origin: top left;
    transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1), width 0.26s cubic-bezier(0.22, 1, 0.36, 1), height 0.26s cubic-bezier(0.22, 1, 0.36, 1);
  }

  /* ---------- Authentic Apple Hardware Chassis ---------- */
  .device-frame {
    position: relative;
    border-radius: 62px;
    padding: 2.5px;
    background: var(--chassis-grad);
    box-shadow: var(--chassis-shadow);
    transition: border-radius 0.26s cubic-bezier(0.22, 1, 0.36, 1);
  }

  .device-frame.finish-obsidian {
    --chassis-grad: linear-gradient(145deg, #636770 0%, #3a3d43 24%, #202226 54%, #45484f 80%, #5e626b 100%);
    --chassis-btn: linear-gradient(180deg, #565a62 0%, #2d2f34 50%, #4a4d54 100%);
    box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.16), var(--chassis-shadow);
  }

  .device-frame.finish-silver {
    --chassis-grad: linear-gradient(145deg, #e7e7e9 0%, #bfc0c4 28%, #9fa1a6 55%, #d6d7da 82%, #ececef 100%);
    --chassis-btn: linear-gradient(180deg, #dcdde0 0%, #b4b5b9 50%, #d2d3d6 100%);
  }

  .device-frame.finish-desert {
    --chassis-grad: linear-gradient(145deg, #c9b5a0 0%, #9f8b77 28%, #7f6d5c 55%, #b19d88 82%, #c7b49f 100%);
    --chassis-btn: linear-gradient(180deg, #bfa994 0%, #93806c 50%, #b29d88 100%);
  }

  .device-frame.finish-frameless {
    padding: 0;
    background: transparent;
    border-radius: 0;
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
  }

  /* Inner dark glass bezel directly inside titanium outer ring */
  .device-bezel {
    position: relative;
    padding: 10px;
    border-radius: 59px;
    background: var(--chassis-bezel);
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.08);
    transition: padding 0.26s cubic-bezier(0.22, 1, 0.36, 1), border-radius 0.26s cubic-bezier(0.22, 1, 0.36, 1);
  }

  .device-frame.style-ipad .device-bezel {
    padding: 16px;
    border-radius: 36px;
  }

  .device-frame.style-ipad {
    border-radius: 38px;
  }

  .device-frame.style-classic-iphone .device-bezel {
    padding: 58px 14px;
    border-radius: 48px;
  }

  .device-frame.style-classic-iphone {
    border-radius: 50px;
  }

  .device-frame.style-punch-hole .device-bezel {
    padding: 9px;
    border-radius: 40px;
  }

  .device-frame.style-punch-hole {
    border-radius: 42px;
  }

  .device-frame.finish-frameless .device-bezel {
    padding: 0;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
  }

  /* Top Speaker Slit recessed in black iPhone bezel */
  .earpiece-slit {
    position: absolute;
    top: 3px;
    left: 50%;
    transform: translateX(-50%);
    width: 44px;
    height: 3px;
    border-radius: 999px;
    background: #1a1b1e;
    box-shadow: inset 0 1px 1px rgba(0, 0, 0, 0.9);
    z-index: 5;
    pointer-events: none;
  }

  .device-frame.finish-frameless .earpiece-slit,
  .device-frame.style-ipad .earpiece-slit,
  .device-frame.style-punch-hole .earpiece-slit,
  .device-frame.is-landscape .earpiece-slit {
    display: none;
  }

  /* Physical Side Buttons (Apple hardware layout) */
  .hw-btn {
    position: absolute;
    background: var(--chassis-btn);
    pointer-events: none;
    z-index: 1;
  }

  .hw-action { left: -3px; top: 126px; width: 3px; height: 22px; border-radius: 2px 0 0 2px; }
  .hw-vol-up { left: -3px; top: 168px; width: 3px; height: 42px; border-radius: 2px 0 0 2px; }
  .hw-vol-dn { left: -3px; top: 220px; width: 3px; height: 42px; border-radius: 2px 0 0 2px; }
  .hw-power  { right: -3px; top: 186px; width: 3px; height: 64px; border-radius: 0 2px 2px 0; }

  .device-frame.finish-frameless .hw-btn,
  .device-frame.style-ipad .hw-btn,
  .device-frame.is-landscape .hw-btn {
    display: none;
  }

  /* Classic SE Home Button */
  .classic-home-btn {
    display: none;
    position: absolute;
    bottom: 11px;
    left: 50%;
    transform: translateX(-50%);
    width: 38px;
    height: 38px;
    border-radius: 50%;
    background: radial-gradient(circle at 50% 50%, #141518 65%, #2b2d33 100%);
    border: 2px solid #5a5d66;
    pointer-events: none;
  }

  .device-frame.style-classic-iphone:not(.finish-frameless):not(.is-landscape) .classic-home-btn {
    display: block;
  }

  /* ---------- Inner Screen (Non-Overlapping Flex Stack!) ---------- */
  .screen {
    position: relative;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #ffffff;
    border-radius: 49px;
    transition: width 0.26s cubic-bezier(0.22, 1, 0.36, 1), height 0.26s cubic-bezier(0.22, 1, 0.36, 1), border-radius 0.26s cubic-bezier(0.22, 1, 0.36, 1);
  }

  .device-frame.style-ipad .screen { border-radius: 22px; }
  .device-frame.style-classic-iphone .screen { border-radius: 3px; }
  .device-frame.style-punch-hole .screen { border-radius: 31px; }
  .device-frame.finish-frameless .screen { border-radius: 0 !important; }

  /* Top iOS Safe Area Bar (Dedicated non-overlapping header above page content!) */
  .top-safe-area {
    flex: 0 0 auto;
    position: relative;
    width: 100%;
    height: 52px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 24px;
    background: #ffffff;
    color: #000000;
    transition: background-color 0.16s ease, color 0.16s ease;
    z-index: 4;
  }

  .top-safe-area.dark-surface {
    background: #0f0f0f;
    color: #ffffff;
  }

  .top-safe-area.hidden {
    display: none;
  }

  .sb-left {
    display: flex;
    align-items: center;
    min-width: 58px;
  }

  .sb-time {
    font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", sans-serif;
    font-size: 14px;
    font-weight: 600;
    letter-spacing: -0.25px;
    font-variant-numeric: tabular-nums;
  }

  .sb-right {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 5px;
    min-width: 68px;
  }

  /* Dynamic Island inside Top Safe Area */
  .dynamic-island {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    width: 118px;
    height: 32px;
    border-radius: 999px;
    background: #000000;
    box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.16), inset 0 1px 2px rgba(255, 255, 255, 0.06);
    display: flex;
    align-items: center;
    justify-content: flex-end;
    padding-right: 10px;
    gap: 6px;
    pointer-events: none;
  }

  .di-sensor {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: radial-gradient(circle, #382716 0%, #140f0a 80%);
    opacity: 0.7;
  }

  .di-lens {
    width: 13px;
    height: 13px;
    border-radius: 50%;
    background: radial-gradient(circle at 38% 35%, #2b4c96 0%, #101b38 45%, #05070e 78%);
    border: 1.5px solid #16181f;
    box-shadow: inset 0 0 2px rgba(120, 175, 255, 0.45);
  }

  /* Classic Notch cutout inside Top Safe Area */
  .ios-notch {
    display: none;
    position: absolute;
    left: 50%;
    top: 0;
    transform: translateX(-50%);
    width: 148px;
    height: 28px;
    background: #000000;
    border-bottom-left-radius: 16px;
    border-bottom-right-radius: 16px;
    align-items: center;
    justify-content: center;
    gap: 10px;
  }

  /* Punch-hole camera for Android */
  .punch-hole {
    display: none;
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 35%, #233b6e 0%, #05070d 70%);
    border: 1.5px solid #141418;
  }

  /* Viewport Slot (Dedicated clean rectangle matching CDP dimensions 1:1!) */
  .viewport-slot {
    position: relative;
    flex: 1 1 0;
    min-height: 0;
    width: 100%;
    overflow: hidden;
    background: #ffffff;
    cursor: pointer;
  }

  .viewport-slot:focus {
    outline: none;
  }

  .cdp-viewport, .iframe-viewport {
    display: block;
    width: 100%;
    height: 100%;
    border: none;
    background: #ffffff;
    -webkit-user-drag: none;
  }

  .cdp-viewport {
    object-fit: contain;
    transition: opacity 0.16s ease;
  }

  .cdp-viewport.is-rotating {
    opacity: 0.72;
  }

  #btnRotate svg {
    transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
  }

  #btnRotate.active svg {
    transform: rotate(90deg);
  }

  .hidden {
    display: none !important;
  }

  /* Touch tap ripple */
  .touch-ripple {
    position: absolute;
    width: 24px;
    height: 24px;
    margin-left: -12px;
    margin-top: -12px;
    border-radius: 50%;
    background: rgba(128, 128, 128, 0.25);
    border: 1.5px solid rgba(128, 128, 128, 0.65);
    pointer-events: none;
    transform: scale(0.45);
    opacity: 0;
    transition: transform 0.22s ease-out, opacity 0.22s ease-out;
    z-index: 9;
  }

  .touch-ripple.active {
    transform: scale(1.1);
    opacity: 1;
  }

  /* Bottom Home Indicator & Android Navigation Bar (Dedicated non-overlapping strip below page content!) */
  .bottom-safe-area {
    flex: 0 0 auto;
    width: 100%;
    height: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #ffffff;
    color: rgba(0, 0, 0, 0.78);
    transition: background-color 0.16s ease, color 0.16s ease;
    z-index: 4;
    pointer-events: none;
  }

  .bottom-safe-area.dark-surface {
    background: #0f0f0f;
    color: rgba(255, 255, 255, 0.85);
  }

  .bottom-safe-area.is-android {
    pointer-events: auto;
    border-top: 1px solid rgba(128, 128, 128, 0.16);
  }

  .bottom-safe-area.hidden {
    display: none;
  }

  .home-pill {
    width: 128px;
    height: 4.5px;
    border-radius: 999px;
    background: rgba(0, 0, 0, 0.85);
    transition: background-color 0.16s ease;
  }

  .bottom-safe-area.dark-surface .home-pill {
    background: rgba(255, 255, 255, 0.88);
  }

  .android-nav {
    display: none;
    width: 100%;
    height: 100%;
    align-items: center;
    justify-content: space-around;
    padding: 0 28px;
  }

  .bottom-safe-area.is-android .home-pill {
    display: none;
  }

  .bottom-safe-area.is-android .android-nav {
    display: flex;
  }

  .android-nav-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 26px;
    border: none;
    border-radius: 13px;
    background: transparent;
    color: inherit;
    cursor: pointer;
    padding: 0;
  }

  .android-nav-btn:hover {
    background: rgba(128, 128, 128, 0.18);
  }

  .android-nav-btn:active {
    background: rgba(128, 128, 128, 0.3);
  }

  .android-nav-btn svg {
    width: 16px;
    height: 16px;
    stroke: currentColor;
    fill: none;
    stroke-width: 1.9;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  /* iOS AssistiveTouch Quick Ball (Circle Quick Ball inside iPhone/iPad screen) */
  .ios-assistive-ball {
    position: absolute;
    right: 12px;
    bottom: 16px;
    width: 38px;
    height: 38px;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.24);
    background: rgba(38, 38, 42, 0.72);
    backdrop-filter: blur(10px);
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.38);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: grab;
    opacity: 0.78;
    transition: opacity 0.16s ease, transform 0.14s ease, box-shadow 0.16s ease;
    z-index: 10;
    padding: 0;
    touch-action: none;
  }

  .ios-assistive-ball:hover,
  .ios-assistive-ball.open {
    opacity: 1;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.48);
  }

  .ios-assistive-ball:active {
    cursor: grabbing;
    transform: scale(0.95);
  }

  .ios-assistive-ball .at-ring {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    pointer-events: none;
  }

  .ios-assistive-ball .at-core {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.88);
    box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.22);
    pointer-events: none;
  }

  .ios-assistive-menu {
    position: absolute;
    right: 12px;
    bottom: 62px;
    width: 144px;
    padding: 6px;
    border-radius: 14px;
    background: rgba(30, 30, 34, 0.92);
    backdrop-filter: blur(16px);
    border: 1px solid rgba(255, 255, 255, 0.18);
    box-shadow: 0 12px 28px rgba(0, 0, 0, 0.5);
    display: none;
    grid-template-columns: 1fr 1fr;
    gap: 4px;
    z-index: 11;
  }

  .ios-assistive-menu.visible {
    display: grid;
  }

  .at-menu-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    height: 50px;
    border: none;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.06);
    color: #f3f4f6;
    font-size: 10.5px;
    font-family: inherit;
    cursor: pointer;
    padding: 4px;
  }

  .at-menu-btn:hover {
    background: rgba(255, 255, 255, 0.15);
  }

  .at-menu-btn svg {
    width: 15px;
    height: 15px;
    stroke: currentColor;
    fill: none;
    stroke-width: 1.9;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  /* Loading / Error Overlay inside Viewport */
  .overlay-state {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 24px;
    text-align: center;
    background: #1e1e1e;
    color: #cccccc;
    z-index: 6;
  }

  .overlay-state.hidden {
    display: none;
  }

  .spinner {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: 2px solid rgba(255, 255, 255, 0.14);
    border-top-color: var(--sim-focus);
    animation: spin 0.75s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .overlay-title {
    font-size: 13px;
    font-weight: 600;
    color: #ffffff;
  }

  .overlay-sub {
    font-size: 11.5px;
    color: var(--sim-muted);
    max-width: 270px;
    line-height: 1.45;
  }

  .overlay-actions {
    display: flex;
    gap: 8px;
    margin-top: 4px;
  }

  .btn-primary {
    height: 26px;
    padding: 0 12px;
    border: none;
    border-radius: 4px;
    background: var(--sim-btn-bg);
    color: var(--sim-btn-fg);
    font-size: 11.5px;
    cursor: pointer;
  }

  .btn-secondary {
    height: 26px;
    padding: 0 12px;
    border: 1px solid var(--sim-border-subtle);
    border-radius: 4px;
    background: var(--sim-sec-bg);
    color: var(--sim-sec-fg);
    font-size: 11.5px;
    cursor: pointer;
  }

  /* ---------- Bottom IDE Status Strip ---------- */
  .statusbar {
    flex: 0 0 auto;
    height: 22px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 12px;
    background: var(--sim-statusbar-bg);
    border-top: 1px solid var(--sim-border);
    font-size: 11px;
    color: var(--sim-muted);
    font-variant-numeric: tabular-nums;
  }
</style>
</head>
<body>
<div class="app">
  <header class="toolbar">
    <!-- Row 0: Browser Preview Tabs (+ New Tab) -->
    <div class="tab-strip" id="tabStrip">
      <div class="tab-list" id="tabList"></div>
      <button class="new-tab-btn" id="btnNewTab" type="button" title="Open New Preview Tab (Ctrl+T)">
        <svg viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        <span>New Tab</span>
      </button>
    </div>

    <!-- Row 1: Navigation + Refresh + URL + Engine -->
    <div class="toolbar-row">
      <div class="group">
        <button class="icon-btn" id="btnBack" title="Back" type="button" aria-label="Back">
          <svg viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <button class="icon-btn" id="btnForward" title="Forward" type="button" aria-label="Forward">
          <svg viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
        <button class="icon-btn refresh-btn" id="btnReload" title="Refresh Page (F5 / Shift+Click hard reload)" type="button" aria-label="Refresh">
          <svg viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
          <span>Refresh</span>
        </button>
      </div>

      <div class="url-box">
        <svg class="url-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
        </svg>
        <input class="url-input" id="urlInput" type="text" spellcheck="false" placeholder="http://localhost:3000" />
        <button class="port-chip" data-port="3000" type="button" title="Open localhost:3000">:3000</button>
        <button class="port-chip" data-port="5173" type="button" title="Open localhost:5173">:5173</button>
        <button class="port-chip" data-port="8080" type="button" title="Open localhost:8080">:8080</button>
        <button class="go-btn" id="btnGo" type="button">Go</button>
      </div>

      <div class="mode-wrap" title="Live Browser runs real Chrome/Edge (supports logins, OAuth & popups); Lite Preview uses a basic embed frame">
        <span class="status-dot" id="engineDot"></span>
        <select class="mode-select" id="engineSelect">
          <option value="cdp">Live Browser</option>
          <option value="iframe">Lite Preview</option>
        </select>
      </div>
    </div>

    <!-- Row 2: Device, Orientation, Finish, Zoom & Utilities -->
    <div class="toolbar-row secondary">
      <div class="group">
        <select class="vs-select" id="deviceSelect" title="Select Device"></select>

        <div class="group hidden" id="customDims">
          <input class="dim-input" id="customW" type="number" min="240" max="2000" value="402" />
          <span style="color:var(--sim-muted)">×</span>
          <input class="dim-input" id="customH" type="number" min="320" max="2400" value="874" />
        </div>

        <div class="divider"></div>

        <button class="icon-btn" id="btnRotate" type="button" title="Rotate Portrait / Landscape">
          <svg viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="2"/><path d="M12 18h.01"/></svg>
          <span>Rotate</span>
        </button>

        <select class="vs-select" id="finishSelect" title="Device Finish">
          <option value="titanium">Natural Titanium</option>
          <option value="obsidian">Black Titanium</option>
          <option value="silver">White Titanium</option>
          <option value="desert">Desert Titanium</option>
          <option value="frameless">Frameless</option>
        </select>
      </div>

      <div class="group">
        <button class="icon-btn" id="btnZoomOut" type="button" title="Zoom Out">
          <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
        </button>

        <select class="vs-select" id="zoomSelect" title="Zoom Level">
          <option value="fit">Fit</option>
          <option value="0.5">50%</option>
          <option value="0.75">75%</option>
          <option value="1">100%</option>
          <option value="1.25">125%</option>
        </select>

        <button class="icon-btn" id="btnZoomIn" type="button" title="Zoom In">
          <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
        </button>

        <div class="divider"></div>

        <button class="icon-btn active" id="btnStatusBar" type="button" title="Toggle iOS Status Bar (9:41) & Dynamic Island">
          <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><line x1="8" y1="8" x2="16" y2="8"/></svg>
          <span>9:41 Bar</span>
        </button>

        <button class="icon-btn" id="btnScreenshot" type="button" title="Save PNG Screenshot">
          <svg viewBox="0 0 24 24"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
        </button>

        <button class="icon-btn" id="btnPopout" type="button" title="Open Standalone Mobile Window">
          <svg viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
        </button>
      </div>
    </div>
  </header>

  <div class="popup-bar" id="popupBar">
    <span id="popupText">Authentication / popup window active</span>
    <button class="popup-btn" id="btnReturnPopup" type="button">Return to App Tab</button>
  </div>

  <!-- Main Simulator Stage -->
  <main class="stage" id="stage">
    <div class="stage-sizer" id="stageSizer">
      <div class="device-wrapper" id="deviceWrapper">
        <div class="device-frame style-dynamic-island" id="deviceFrame">
          <div class="hw-btn hw-action"></div>
          <div class="hw-btn hw-vol-up"></div>
          <div class="hw-btn hw-vol-dn"></div>
          <div class="hw-btn hw-power"></div>

          <div class="device-bezel" id="deviceBezel">
            <div class="earpiece-slit"></div>

            <div class="screen" id="screen">
              <!-- Dedicated Non-Overlapping Top Safe Area -->
              <div class="top-safe-area" id="topSafeArea">
                <div class="sb-left">
                  <span class="sb-time" id="sbTime">9:41</span>
                </div>

                <div class="dynamic-island" id="dynamicIsland">
                  <span class="di-sensor"></span>
                  <span class="di-lens"></span>
                </div>

                <div class="ios-notch" id="iosNotch"></div>
                <div class="punch-hole" id="punchHole"></div>

                <div class="sb-right" id="sbRight">
                  <!-- Cellular Signal -->
                  <svg width="16" height="11" viewBox="0 0 16 11" fill="currentColor">
                    <rect x="0" y="7" width="2.6" height="4" rx="0.8"/>
                    <rect x="4" y="5" width="2.6" height="6" rx="0.8"/>
                    <rect x="8" y="2.5" width="2.6" height="8.5" rx="0.8"/>
                    <rect x="12" y="0" width="2.6" height="11" rx="0.8"/>
                  </svg>
                  <!-- Wi-Fi -->
                  <svg width="14" height="11" viewBox="0 0 16 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
                    <path d="M1.2 4.2a10.5 10.5 0 0 1 13.6 0"/>
                    <path d="M4.2 7.2a6.2 6.2 0 0 1 7.6 0"/>
                    <circle cx="8" cy="10.2" r="1.2" fill="currentColor" stroke="none"/>
                  </svg>
                  <!-- Battery -->
                  <svg width="24" height="11" viewBox="0 0 25 12" fill="none">
                    <rect x="0.7" y="1" width="20.6" height="10" rx="2.8" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.2"/>
                    <rect x="2.2" y="2.5" width="16.5" height="7" rx="1.6" fill="currentColor"/>
                    <path d="M22.6 4.1v3.8a1.4 1.4 0 0 0 0-3.8z" fill="currentColor" fill-opacity="0.45"/>
                  </svg>
                </div>
              </div>

              <!-- Dedicated Webpage / App Viewport Slot -->
              <div class="viewport-slot" id="viewportSlot" tabindex="0">
                <img class="cdp-viewport" id="cdpView" alt="Simulator Viewport" />
                <iframe class="iframe-viewport hidden" id="iframeView" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals"></iframe>
                <div class="touch-ripple" id="touchRipple"></div>

                <!-- iOS AssistiveTouch Circle Quick Ball & Floating Menu -->
                <button class="ios-assistive-ball hidden" id="iosQuickBall" type="button" title="AssistiveTouch (Click: Menu · Double-click: Back · Drag: Move)" aria-label="iOS Quick Ball">
                  <span class="at-ring"><span class="at-core"></span></span>
                </button>
                <div class="ios-assistive-menu" id="iosQuickMenu" role="menu">
                  <button class="at-menu-btn" id="atBack" type="button" title="Back (or exit OAuth popup)">
                    <svg viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>
                    <span>Back</span>
                  </button>
                  <button class="at-menu-btn" id="atForward" type="button" title="Forward">
                    <svg viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>
                    <span>Forward</span>
                  </button>
                  <button class="at-menu-btn" id="atReload" type="button" title="Refresh">
                    <svg viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
                    <span>Refresh</span>
                  </button>
                  <button class="at-menu-btn" id="atHome" type="button" title="Return to App Start URL">
                    <svg viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
                    <span>Home</span>
                  </button>
                </div>

                <div class="overlay-state hidden" id="overlayState">
                  <div class="spinner" id="overlaySpinner"></div>
                  <div class="overlay-title" id="overlayTitle">Starting Browser Engine...</div>
                  <div class="overlay-sub" id="overlaySub">Connecting local mobile session.</div>
                  <div class="overlay-actions hidden" id="overlayActions">
                    <button class="btn-primary" id="btnSwitchIframe" type="button">Use Lite Preview</button>
                    <button class="btn-secondary" id="btnRetryCdp" type="button">Retry</button>
                  </div>
                </div>
              </div>

              <!-- Dedicated Non-Overlapping Bottom Safe Area (iOS Home Indicator / Android Nav Bar) -->
              <div class="bottom-safe-area" id="bottomSafeArea">
                <div class="home-pill"></div>
                <div class="android-nav" id="androidNavBar">
                  <button class="android-nav-btn" id="btnAndroidBack" type="button" title="Android Back">
                    <svg viewBox="0 0 24 24"><polygon points="16 5 6 12 16 19 16 5"/></svg>
                  </button>
                  <button class="android-nav-btn" id="btnAndroidHome" type="button" title="Return to App Home">
                    <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/></svg>
                  </button>
                  <button class="android-nav-btn" id="btnAndroidReload" type="button" title="Refresh Page">
                    <svg viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
                  </button>
                </div>
              </div>
            </div>

            <div class="classic-home-btn"></div>
          </div>
        </div>
      </div>
    </div>
  </main>

  <footer class="statusbar">
    <span id="statusDevice">iPhone 16 Pro · 402 × 874 · @3x</span>
    <span id="statusEngine">Initializing...</span>
  </footer>
</div>

<script>
(function () {
  const vscode = acquireVsCodeApi();
  const PRESETS = ${presetsJson};
  const INIT = ${initJson};
  const ZOOM_STEPS = [0.5, 0.75, 1, 1.25];

  const els = {
    tabList: document.getElementById('tabList'),
    btnNewTab: document.getElementById('btnNewTab'),
    urlInput: document.getElementById('urlInput'),
    btnGo: document.getElementById('btnGo'),
    btnBack: document.getElementById('btnBack'),
    btnForward: document.getElementById('btnForward'),
    btnReload: document.getElementById('btnReload'),
    engineSelect: document.getElementById('engineSelect'),
    engineDot: document.getElementById('engineDot'),
    deviceSelect: document.getElementById('deviceSelect'),
    customDims: document.getElementById('customDims'),
    customW: document.getElementById('customW'),
    customH: document.getElementById('customH'),
    btnRotate: document.getElementById('btnRotate'),
    finishSelect: document.getElementById('finishSelect'),
    zoomSelect: document.getElementById('zoomSelect'),
    btnZoomOut: document.getElementById('btnZoomOut'),
    btnZoomIn: document.getElementById('btnZoomIn'),
    btnStatusBar: document.getElementById('btnStatusBar'),
    btnScreenshot: document.getElementById('btnScreenshot'),
    btnPopout: document.getElementById('btnPopout'),
    popupBar: document.getElementById('popupBar'),
    popupText: document.getElementById('popupText'),
    btnReturnPopup: document.getElementById('btnReturnPopup'),
    stage: document.getElementById('stage'),
    stageSizer: document.getElementById('stageSizer'),
    deviceWrapper: document.getElementById('deviceWrapper'),
    deviceFrame: document.getElementById('deviceFrame'),
    deviceBezel: document.getElementById('deviceBezel'),
    screen: document.getElementById('screen'),
    topSafeArea: document.getElementById('topSafeArea'),
    dynamicIsland: document.getElementById('dynamicIsland'),
    iosNotch: document.getElementById('iosNotch'),
    punchHole: document.getElementById('punchHole'),
    viewportSlot: document.getElementById('viewportSlot'),
    bottomSafeArea: document.getElementById('bottomSafeArea'),
    iosQuickBall: document.getElementById('iosQuickBall'),
    iosQuickMenu: document.getElementById('iosQuickMenu'),
    atBack: document.getElementById('atBack'),
    atForward: document.getElementById('atForward'),
    atReload: document.getElementById('atReload'),
    atHome: document.getElementById('atHome'),
    btnAndroidBack: document.getElementById('btnAndroidBack'),
    btnAndroidHome: document.getElementById('btnAndroidHome'),
    btnAndroidReload: document.getElementById('btnAndroidReload'),
    cdpView: document.getElementById('cdpView'),
    iframeView: document.getElementById('iframeView'),
    touchRipple: document.getElementById('touchRipple'),
    overlayState: document.getElementById('overlayState'),
    overlaySpinner: document.getElementById('overlaySpinner'),
    overlayTitle: document.getElementById('overlayTitle'),
    overlaySub: document.getElementById('overlaySub'),
    overlayActions: document.getElementById('overlayActions'),
    btnSwitchIframe: document.getElementById('btnSwitchIframe'),
    btnRetryCdp: document.getElementById('btnRetryCdp'),
    statusDevice: document.getElementById('statusDevice'),
    statusEngine: document.getElementById('statusEngine'),
  };

  const state = {
    url: INIT.initialUrl || 'http://localhost:3000',
    deviceId: INIT.initialDeviceId || 'iphone-16-pro',
    engine: INIT.initialEngine === 'iframe' ? 'iframe' : (INIT.hasBrowser ? 'cdp' : 'iframe'),
    landscape: false,
    finish: 'titanium',
    zoom: 'fit',
    currentScale: 1,
    showChrome: true,
    customWidth: 402,
    customHeight: 874,
    pointerDown: false,
    hasFrame: false,
    tabCounter: 1,
    activeTabId: 'tab-1',
    tabs: [{ id: 'tab-1', url: INIT.initialUrl || 'http://localhost:3000', homeUrl: INIT.initialUrl || 'http://localhost:3000', title: '' }],
  };

  // Tiny offscreen canvas to match iOS safe-area background seamlessly with rendered webpage
  const sampleCanvas = document.createElement('canvas');
  sampleCanvas.width = 4;
  sampleCanvas.height = 2;
  const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });

  function getPreset() {
    return PRESETS.find((p) => p.id === state.deviceId) || PRESETS[0];
  }

  function activeDims() {
    const preset = getPreset();
    let w = preset.id === 'custom' ? state.customWidth : preset.width;
    let h = preset.id === 'custom' ? state.customHeight : preset.height;
    if (state.landscape) {
      const t = w; w = h; h = t;
    }

    let topSafeH = 0;
    let bottomSafeH = 0;
    if (state.showChrome && state.finish !== 'frameless') {
      if (preset.hasStatusBar) {
        if (state.landscape) {
          topSafeH = 26;
        } else if (preset.bezelStyle === 'dynamic-island') {
          topSafeH = 52;
        } else if (preset.bezelStyle === 'notch') {
          topSafeH = 44;
        } else if (preset.bezelStyle === 'punch-hole') {
          topSafeH = 32;
        } else {
          topSafeH = 22;
        }
      }
      if (preset.hasHomeIndicator) {
        if (preset.brand === 'android') {
          bottomSafeH = state.landscape ? 30 : 34;
        } else {
          bottomSafeH = state.landscape ? 16 : 20;
        }
      }
    }

    const viewportW = w;
    const viewportH = Math.max(240, h - topSafeH - bottomSafeH);
    return { preset, w, h, topSafeH, bottomSafeH, viewportW, viewportH };
  }

  function normalizeUrl(raw) {
    const trimmed = String(raw || '').trim();
    if (!trimmed) return 'http://localhost:3000';
    if (trimmed.indexOf('://') === -1) {
      if (trimmed.startsWith('localhost') || trimmed.startsWith('127.0.0.1') || trimmed.startsWith(':')) {
        const clean = trimmed.startsWith(':') ? 'localhost' + trimmed : trimmed;
        return 'http://' + clean;
      }
      return 'https://' + trimmed;
    }
    return trimmed;
  }

  function populateDeviceDropdown() {
    const groups = { iPhone: [], iPad: [], Android: [], Custom: [] };
    PRESETS.forEach((p) => {
      if (groups[p.category]) groups[p.category].push(p);
    });
    els.deviceSelect.innerHTML = '';
    Object.keys(groups).forEach((cat) => {
      const list = groups[cat];
      if (!list.length) return;
      const optGroup = document.createElement('optgroup');
      optGroup.label = cat;
      list.forEach((p) => {
        const opt = document.createElement('option');
        opt.value = p.id;
        opt.textContent = p.id === 'custom' ? p.name : p.name + ' (' + p.width + '×' + p.height + ')';
        optGroup.appendChild(opt);
      });
      els.deviceSelect.appendChild(optGroup);
    });
    els.deviceSelect.value = state.deviceId;
  }

  function setSafeAreaTheme(topDark, bottomDark, topRgb, bottomRgb) {
    if (topRgb) {
      els.topSafeArea.style.backgroundColor = topRgb;
    } else {
      els.topSafeArea.style.backgroundColor = '';
    }
    if (bottomRgb) {
      els.bottomSafeArea.style.backgroundColor = bottomRgb;
    } else {
      els.bottomSafeArea.style.backgroundColor = '';
    }
    els.topSafeArea.classList.toggle('dark-surface', Boolean(topDark));
    els.bottomSafeArea.classList.toggle('dark-surface', Boolean(bottomDark));
  }

  function adaptSafeAreaFromFrame() {
    if (!sampleCtx || !els.cdpView.complete || !els.cdpView.naturalWidth || !els.cdpView.naturalHeight) return;
    try {
      const iw = els.cdpView.naturalWidth;
      const ih = els.cdpView.naturalHeight;
      // Sample only the very top 3px row and very bottom 3px row of the rendered page
      sampleCtx.drawImage(els.cdpView, 0, 0, iw, Math.min(3, ih), 0, 0, 4, 1);
      sampleCtx.drawImage(els.cdpView, 0, Math.max(0, ih - 3), iw, Math.min(3, ih), 0, 1, 4, 1);
      const data = sampleCtx.getImageData(0, 0, 4, 2).data;
      let tr = 0, tg = 0, tb = 0, br = 0, bg = 0, bb = 0;
      for (let x = 0; x < 4; x++) {
        const ti = x * 4;
        tr += data[ti]; tg += data[ti + 1]; tb += data[ti + 2];
        const bi = (4 + x) * 4;
        br += data[bi]; bg += data[bi + 1]; bb += data[bi + 2];
      }
      tr = Math.round(tr / 4); tg = Math.round(tg / 4); tb = Math.round(tb / 4);
      br = Math.round(br / 4); bg = Math.round(bg / 4); bb = Math.round(bb / 4);

      const topLum = 0.299 * tr + 0.587 * tg + 0.114 * tb;
      const botLum = 0.299 * br + 0.587 * bg + 0.114 * bb;

      setSafeAreaTheme(
        topLum < 135,
        botLum < 135,
        'rgb(' + tr + ',' + tg + ',' + tb + ')',
        'rgb(' + br + ',' + bg + ',' + bb + ')'
      );
    } catch (_) {}
  }

  function applyDevicePresentation() {
    const { preset, w, h, topSafeH, bottomSafeH, viewportW, viewportH } = activeDims();
    els.customDims.classList.toggle('hidden', preset.id !== 'custom');

    els.screen.style.width = w + 'px';
    els.screen.style.height = h + 'px';

    if (state.finish !== 'frameless') {
      const innerRad = Math.max(0, Math.min(preset.cornerRadius, Math.round(Math.min(w, h) * 0.14)));
      els.screen.style.borderRadius = innerRad + 'px';
      const pad = preset.bezelStyle === 'ipad' ? 16 : preset.bezelStyle === 'classic-iphone' ? 14 : preset.bezelStyle === 'punch-hole' ? 9 : 10;
      els.deviceBezel.style.borderRadius = (innerRad + pad) + 'px';
      els.deviceFrame.style.borderRadius = (innerRad + pad + 3) + 'px';
    } else {
      els.screen.style.borderRadius = '0px';
      els.deviceBezel.style.borderRadius = '0px';
      els.deviceFrame.style.borderRadius = '0px';
    }

    const classes = ['device-frame', 'finish-' + state.finish, 'style-' + preset.bezelStyle];
    if (state.landscape) classes.push('is-landscape');
    els.deviceFrame.className = classes.join(' ');

    // Top Safe Area layout
    if (topSafeH > 0) {
      els.topSafeArea.classList.remove('hidden');
      els.topSafeArea.style.height = topSafeH + 'px';
      els.topSafeArea.style.padding = state.landscape ? '0 18px' : '0 22px';
      const showDI = preset.bezelStyle === 'dynamic-island' && !state.landscape;
      const showNotch = preset.bezelStyle === 'notch' && !state.landscape;
      const showPunch = preset.bezelStyle === 'punch-hole' && !state.landscape;
      els.dynamicIsland.style.display = showDI ? 'flex' : 'none';
      els.iosNotch.style.display = showNotch ? 'flex' : 'none';
      els.punchHole.style.display = showPunch ? 'block' : 'none';
    } else {
      els.topSafeArea.classList.add('hidden');
    }

    // Bottom Safe Area layout & device-specific navigation UI
    if (bottomSafeH > 0) {
      els.bottomSafeArea.classList.remove('hidden');
      els.bottomSafeArea.style.height = bottomSafeH + 'px';
      els.bottomSafeArea.classList.toggle('is-android', preset.brand === 'android');
    } else {
      els.bottomSafeArea.classList.add('hidden');
      els.bottomSafeArea.classList.remove('is-android');
    }

    // iOS AssistiveTouch Circle Quick Ball (Apple devices when frame chrome is active)
    const showQuickBall = preset.brand === 'apple' && state.finish !== 'frameless';
    els.iosQuickBall.classList.toggle('hidden', !showQuickBall);
    if (!showQuickBall) {
      els.iosQuickMenu.classList.remove('visible');
      els.iosQuickBall.classList.remove('open');
    }

    els.statusDevice.textContent =
      preset.name + ' · ' + w + ' × ' + h + ' (Viewport ' + viewportW + ' × ' + viewportH + ') · @' + preset.dpr + 'x';

    fitDeviceToStage();
  }

  function fitDeviceToStage() {
    const stageRect = els.stage.getBoundingClientRect();
    const { preset, w, h } = activeDims();
    const bezelPadX = state.finish === 'frameless' ? 0 : (preset.bezelStyle === 'ipad' ? 37 : preset.bezelStyle === 'classic-iphone' ? 33 : 25);
    const bezelPadY = state.finish === 'frameless' ? 0 : (preset.bezelStyle === 'ipad' ? 37 : preset.bezelStyle === 'classic-iphone' ? 121 : 25);
    const fullW = w + bezelPadX;
    const fullH = h + bezelPadY;

    let scale = 1;
    if (state.zoom === 'fit') {
      const availW = Math.max(120, stageRect.width - 48);
      const availH = Math.max(120, stageRect.height - 48);
      scale = Math.min(1, availW / fullW, availH / fullH);
    } else {
      scale = Number(state.zoom) || 1;
    }

    state.currentScale = scale;
    els.stageSizer.style.width = Math.ceil(fullW * scale) + 'px';
    els.stageSizer.style.height = Math.ceil(fullH * scale) + 'px';
    els.deviceWrapper.style.width = fullW + 'px';
    els.deviceWrapper.style.height = fullH + 'px';
    els.deviceWrapper.style.transform = 'scale(' + scale.toFixed(4) + ')';
  }

  function currentViewportPayload() {
    const { preset, viewportW, viewportH } = activeDims();
    return {
      width: viewportW,
      height: viewportH,
      dpr: preset.dpr,
      mobile: preset.mobile,
      userAgent: preset.userAgent,
    };
  }

  function syncViewportToExtension() {
    vscode.postMessage({
      type: 'setViewport',
      viewport: currentViewportPayload(),
    });
  }

  function showOverlay(mode, title, sub) {
    els.overlayState.classList.remove('hidden');
    els.overlayTitle.textContent = title;
    els.overlaySub.textContent = sub;
    if (mode === 'loading') {
      els.overlaySpinner.classList.remove('hidden');
      els.overlayActions.classList.add('hidden');
    } else {
      els.overlaySpinner.classList.add('hidden');
      els.overlayActions.classList.remove('hidden');
    }
  }

  function hideOverlay() {
    els.overlayState.classList.add('hidden');
  }

  function updateEngineUi() {
    els.engineSelect.value = state.engine;
    const isCdp = state.engine === 'cdp';
    els.cdpView.classList.toggle('hidden', !isCdp);
    els.iframeView.classList.toggle('hidden', isCdp);
    els.engineDot.classList.toggle('warn', !isCdp);

    if (isCdp) {
      els.statusEngine.textContent = INIT.hasBrowser
        ? (INIT.browserName + ' · Ready')
        : 'Browser Not Detected';
    } else {
      els.statusEngine.textContent = 'Lite Preview · Basic Frame';
    }
  }

  function activeTab() {
    return state.tabs.find((t) => t.id === state.activeTabId) || state.tabs[0];
  }

  function formatTabTitle(tab) {
    if (tab.title && tab.title.trim()) return tab.title.trim();
    try {
      const parsed = new URL(tab.url);
      if (parsed.hostname) {
        return parsed.port ? parsed.hostname + ':' + parsed.port : parsed.hostname;
      }
    } catch (_) {}
    return tab.url || 'New Tab';
  }

  function renderTabs() {
    els.tabList.innerHTML = '';
    state.tabs.forEach((tab) => {
      const btn = document.createElement('div');
      btn.className = 'sim-tab' + (tab.id === state.activeTabId ? ' active' : '');
      btn.title = tab.url;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', tab.id === state.activeTabId ? 'true' : 'false');

      const label = document.createElement('span');
      label.className = 'sim-tab-label';
      label.textContent = formatTabTitle(tab);
      btn.appendChild(label);

      if (state.tabs.length > 1) {
        const closeBtn = document.createElement('button');
        closeBtn.className = 'sim-tab-close';
        closeBtn.type = 'button';
        closeBtn.title = 'Close Tab';
        closeBtn.textContent = '×';
        closeBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          closeTab(tab.id);
        });
        btn.appendChild(closeBtn);
      }

      btn.addEventListener('click', () => activateTab(tab.id));
      els.tabList.appendChild(btn);
    });
  }

  function createNewTab(initialUrl) {
    const id = 'tab-' + (++state.tabCounter);
    const nextUrl = normalizeUrl(initialUrl || state.url || 'http://localhost:3000');
    const tab = { id, url: nextUrl, homeUrl: nextUrl, title: '' };
    state.tabs.push(tab);
    state.activeTabId = id;
    state.url = nextUrl;
    state.hasFrame = false;
    els.urlInput.value = nextUrl;
    setSafeAreaTheme(false, false, null, null);
    renderTabs();

    if (state.engine === 'cdp') {
      showOverlay('loading', 'Opening New Preview Tab...', nextUrl);
      vscode.postMessage({ type: 'createTab', tabId: id, url: nextUrl });
    } else {
      hideOverlay();
      els.iframeView.src = nextUrl;
    }
    setTimeout(() => {
      els.urlInput.focus();
      els.urlInput.select();
    }, 30);
  }

  function activateTab(tabId) {
    if (tabId === state.activeTabId) return;
    const tab = state.tabs.find((t) => t.id === tabId);
    if (!tab) return;
    state.activeTabId = tabId;
    state.url = tab.url;
    state.hasFrame = false;
    els.urlInput.value = tab.url;
    setSafeAreaTheme(false, false, null, null);
    renderTabs();

    if (state.engine === 'cdp') {
      showOverlay('loading', 'Switching Preview Tab...', tab.url);
      vscode.postMessage({ type: 'activateTab', tabId, url: tab.url });
    } else {
      hideOverlay();
      els.iframeView.src = tab.url;
    }
  }

  function closeTab(tabId) {
    if (state.tabs.length <= 1) return;
    const idx = state.tabs.findIndex((t) => t.id === tabId);
    if (idx === -1) return;
    const wasActive = state.activeTabId === tabId;
    state.tabs.splice(idx, 1);
    if (state.engine === 'cdp') {
      vscode.postMessage({ type: 'closeTab', tabId });
    }
    if (wasActive) {
      const fallback = state.tabs[Math.max(0, idx - 1)] || state.tabs[0];
      state.activeTabId = '';
      activateTab(fallback.id);
    } else {
      renderTabs();
    }
  }

  function navigateTo(rawUrl) {
    const target = normalizeUrl(rawUrl);
    state.url = target;
    const tab = activeTab();
    if (tab) {
      tab.url = target;
      tab.title = '';
      renderTabs();
    }
    els.urlInput.value = target;
    setSafeAreaTheme(false, false, null, null);

    if (state.engine === 'cdp') {
      if (!state.hasFrame) {
        showOverlay('loading', 'Loading Mobile Viewport...', target);
      }
      vscode.postMessage({ type: 'navigate', url: target });
    } else {
      hideOverlay();
      els.iframeView.src = target;
    }
  }

  function switchEngine(nextEngine) {
    state.engine = nextEngine;
    state.hasFrame = false;
    updateEngineUi();
    if (nextEngine === 'cdp') {
      showOverlay('loading', 'Starting ' + INIT.browserName + ' Session...', 'Preparing OAuth-ready mobile session');
      vscode.postMessage({ type: 'switchEngine', engine: 'cdp', url: state.url });
      syncViewportToExtension();
    } else {
      hideOverlay();
      vscode.postMessage({ type: 'switchEngine', engine: 'iframe' });
      els.iframeView.src = state.url;
    }
  }

  function flashTouch(clientX, clientY) {
    const rect = els.viewportSlot.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const { viewportW, viewportH } = activeDims();
    const x = ((clientX - rect.left) / rect.width) * viewportW;
    const y = ((clientY - rect.top) / rect.height) * viewportH;
    els.touchRipple.style.left = x + 'px';
    els.touchRipple.style.top = y + 'px';
    els.touchRipple.classList.remove('active');
    void els.touchRipple.offsetWidth;
    els.touchRipple.classList.add('active');
    setTimeout(() => els.touchRipple.classList.remove('active'), 200);
  }

  function getScreenCoords(e) {
    const rect = els.viewportSlot.getBoundingClientRect();
    const { viewportW, viewportH } = activeDims();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * viewportW);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * viewportH);
    return {
      x: Math.max(0, Math.min(viewportW, x)),
      y: Math.max(0, Math.min(viewportH, y)),
    };
  }

  function performBack() {
    if (state.engine === 'cdp') vscode.postMessage({ type: 'goBack' });
    else try { els.iframeView.contentWindow.history.back(); } catch (_) {}
  }

  function performForward() {
    if (state.engine === 'cdp') vscode.postMessage({ type: 'goForward' });
    else try { els.iframeView.contentWindow.history.forward(); } catch (_) {}
  }

  function performReload(ignoreCache) {
    if (state.engine === 'cdp') vscode.postMessage({ type: 'reload', ignoreCache: Boolean(ignoreCache) });
    else els.iframeView.src = state.url;
  }

  function performHome() {
    if (state.engine === 'cdp') {
      vscode.postMessage({ type: 'returnFromPopup' });
    }
    const tab = activeTab();
    const homeUrl = (tab && tab.homeUrl) ? tab.homeUrl : (INIT.initialUrl || 'http://localhost:3000');
    navigateTo(homeUrl);
  }

  function positionQuickMenu() {
    const ballTop = els.iosQuickBall.offsetTop;
    const ballLeft = els.iosQuickBall.offsetLeft;
    const slotW = els.viewportSlot.clientWidth;
    const menuW = 144;
    const menuH = 116;
    const left = Math.max(8, Math.min(slotW - menuW - 8, ballLeft - menuW + 38));
    const top = ballTop > menuH + 16 ? ballTop - menuH - 8 : ballTop + 46;
    els.iosQuickMenu.style.left = left + 'px';
    els.iosQuickMenu.style.top = top + 'px';
    els.iosQuickMenu.style.right = 'auto';
    els.iosQuickMenu.style.bottom = 'auto';
  }

  function closeQuickMenu() {
    els.iosQuickMenu.classList.remove('visible');
    els.iosQuickBall.classList.remove('open');
  }

  // Forward pointer, scroll & keyboard input in CDP mode
  els.viewportSlot.addEventListener('mousedown', (e) => {
    if (els.iosQuickBall.contains(e.target) || els.iosQuickMenu.contains(e.target)) {
      return;
    }
    closeQuickMenu();
    if (state.engine !== 'cdp') return;
    els.viewportSlot.focus();
    state.pointerDown = true;
    const { x, y } = getScreenCoords(e);
    flashTouch(e.clientX, e.clientY);
    vscode.postMessage({ type: 'mouse', event: { type: 'mousePressed', x, y, button: e.button === 2 ? 'right' : 'left', clickCount: 1 } });
  });

  // Draggable iOS AssistiveTouch Circle Quick Ball
  (function setupAssistiveBall() {
    let dragging = false;
    let moved = false;
    let startX = 0, startY = 0, origLeft = 0, origTop = 0;

    els.iosQuickBall.addEventListener('mousedown', (e) => {
      e.stopPropagation();
      if (e.button !== 0) return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      origLeft = els.iosQuickBall.offsetLeft;
      origTop = els.iosQuickBall.offsetTop;
    });

    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      const scale = state.currentScale || 1;
      const dx = (e.clientX - startX) / scale;
      const dy = (e.clientY - startY) / scale;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
      const maxL = Math.max(8, els.viewportSlot.clientWidth - 46);
      const maxT = Math.max(8, els.viewportSlot.clientHeight - 46);
      els.iosQuickBall.style.left = Math.max(8, Math.min(maxL, origLeft + dx)) + 'px';
      els.iosQuickBall.style.top = Math.max(8, Math.min(maxT, origTop + dy)) + 'px';
      els.iosQuickBall.style.right = 'auto';
      els.iosQuickBall.style.bottom = 'auto';
      if (els.iosQuickMenu.classList.contains('visible')) {
        positionQuickMenu();
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (!dragging) return;
      e.stopPropagation();
      dragging = false;
      if (!moved) {
        const opening = !els.iosQuickMenu.classList.contains('visible');
        if (opening) {
          positionQuickMenu();
          els.iosQuickMenu.classList.add('visible');
          els.iosQuickBall.classList.add('open');
        } else {
          closeQuickMenu();
        }
      }
    });

    els.iosQuickBall.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      closeQuickMenu();
      performBack();
    });

    els.iosQuickBall.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeQuickMenu();
      performBack();
    });

    els.iosQuickMenu.addEventListener('mousedown', (e) => e.stopPropagation());
    els.atBack.addEventListener('click', () => { closeQuickMenu(); performBack(); });
    els.atForward.addEventListener('click', () => { closeQuickMenu(); performForward(); });
    els.atReload.addEventListener('click', () => { closeQuickMenu(); performReload(false); });
    els.atHome.addEventListener('click', () => { closeQuickMenu(); performHome(); });
  })();

  els.btnAndroidBack.addEventListener('click', () => performBack());
  els.btnAndroidHome.addEventListener('click', () => performHome());
  els.btnAndroidReload.addEventListener('click', () => performReload(false));

  window.addEventListener('mousemove', (e) => {
    if (state.engine !== 'cdp' || !state.pointerDown) return;
    const { x, y } = getScreenCoords(e);
    vscode.postMessage({ type: 'mouse', event: { type: 'mouseMoved', x, y, button: 'left' } });
  });

  window.addEventListener('mouseup', (e) => {
    if (state.engine !== 'cdp' || !state.pointerDown) return;
    state.pointerDown = false;
    const { x, y } = getScreenCoords(e);
    vscode.postMessage({ type: 'mouse', event: { type: 'mouseReleased', x, y, button: e.button === 2 ? 'right' : 'left', clickCount: 1 } });
  });

  els.viewportSlot.addEventListener('wheel', (e) => {
    if (state.engine !== 'cdp') return;
    e.preventDefault();
    const { x, y } = getScreenCoords(e);
    vscode.postMessage({ type: 'mouse', event: { type: 'mouseWheel', x, y, deltaX: e.deltaX, deltaY: e.deltaY } });
  }, { passive: false });

  els.viewportSlot.addEventListener('keydown', (e) => {
    if (state.engine !== 'cdp') return;
    if (e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    if (e.key.length === 1) {
      vscode.postMessage({ type: 'insertText', text: e.key });
    } else {
      vscode.postMessage({ type: 'key', event: { type: 'keyDown', key: e.key, code: e.code, keyCode: e.keyCode } });
      vscode.postMessage({ type: 'key', event: { type: 'keyUp', key: e.key, code: e.code, keyCode: e.keyCode } });
    }
  });

  // Toolbar & Tab controls
  els.btnNewTab.addEventListener('click', () => createNewTab());
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 't') {
      e.preventDefault();
      createNewTab();
    } else if (e.key === 'F5' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'r')) {
      e.preventDefault();
      if (state.engine === 'cdp') vscode.postMessage({ type: 'reload', ignoreCache: e.shiftKey });
      else els.iframeView.src = state.url;
    }
  });

  els.btnGo.addEventListener('click', () => navigateTo(els.urlInput.value));
  els.urlInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') navigateTo(els.urlInput.value);
  });

  document.querySelectorAll('.port-chip').forEach((chip) => {
    chip.addEventListener('click', () => navigateTo('http://localhost:' + chip.getAttribute('data-port')));
  });

  els.btnBack.addEventListener('click', () => performBack());
  els.btnForward.addEventListener('click', () => performForward());
  els.btnReload.addEventListener('click', (e) => performReload(e.shiftKey));

  els.engineSelect.addEventListener('change', () => switchEngine(els.engineSelect.value));

  els.deviceSelect.addEventListener('change', () => {
    state.deviceId = els.deviceSelect.value;
    applyDevicePresentation();
    syncViewportToExtension();
  });

  const applyCustom = () => {
    state.customWidth = Math.max(240, Math.min(2000, Number(els.customW.value) || 402));
    state.customHeight = Math.max(320, Math.min(2400, Number(els.customH.value) || 874));
    applyDevicePresentation();
    syncViewportToExtension();
  };
  els.customW.addEventListener('change', applyCustom);
  els.customH.addEventListener('change', applyCustom);

  els.btnRotate.addEventListener('click', () => {
    state.landscape = !state.landscape;
    els.btnRotate.classList.toggle('active', state.landscape);
    els.cdpView.classList.add('is-rotating');
    setTimeout(() => els.cdpView.classList.remove('is-rotating'), 320);
    applyDevicePresentation();
    syncViewportToExtension();
  });

  els.finishSelect.addEventListener('change', () => {
    state.finish = els.finishSelect.value;
    applyDevicePresentation();
    syncViewportToExtension();
  });

  els.zoomSelect.addEventListener('change', () => {
    state.zoom = els.zoomSelect.value;
    fitDeviceToStage();
  });

  function stepZoom(dir) {
    const current = state.zoom === 'fit' ? state.currentScale : Number(state.zoom);
    let next = ZOOM_STEPS[0];
    if (dir > 0) {
      next = ZOOM_STEPS.find((z) => z > current + 0.04) || ZOOM_STEPS[ZOOM_STEPS.length - 1];
    } else {
      const rev = ZOOM_STEPS.slice().reverse();
      next = rev.find((z) => z < current - 0.04) || ZOOM_STEPS[0];
    }
    state.zoom = String(next);
    els.zoomSelect.value = state.zoom;
    fitDeviceToStage();
  }

  els.btnZoomIn.addEventListener('click', () => stepZoom(1));
  els.btnZoomOut.addEventListener('click', () => stepZoom(-1));

  els.btnStatusBar.addEventListener('click', () => {
    state.showChrome = !state.showChrome;
    els.btnStatusBar.classList.toggle('active', state.showChrome);
    applyDevicePresentation();
    syncViewportToExtension();
  });

  els.btnScreenshot.addEventListener('click', () => vscode.postMessage({ type: 'screenshot' }));
  els.btnPopout.addEventListener('click', () => vscode.postMessage({ type: 'popout', url: state.url }));
  els.btnReturnPopup.addEventListener('click', () => vscode.postMessage({ type: 'returnFromPopup' }));
  els.btnSwitchIframe.addEventListener('click', () => switchEngine('iframe'));
  els.btnRetryCdp.addEventListener('click', () => {
    state.hasFrame = false;
    showOverlay('loading', 'Reconnecting Browser Engine...', state.url);
    vscode.postMessage({ type: 'switchEngine', engine: 'cdp', url: state.url, viewport: currentViewportPayload() });
  });

  // Live Clock inside iOS Status Bar
  function refreshClock() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const el = document.getElementById('sbTime');
    if (el) el.textContent = hh + ':' + mm;
  }
  refreshClock();
  setInterval(refreshClock, 15000);

  // Sample edge color once CDP image renders
  els.cdpView.addEventListener('load', adaptSafeAreaFromFrame);

  window.addEventListener('resize', fitDeviceToStage);
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(fitDeviceToStage).observe(els.stage);
  }

  // Extension Host Messages
  window.addEventListener('message', (event) => {
    const msg = event.data;
    if (!msg || !msg.type) return;

    switch (msg.type) {
      case 'frame':
        if (state.engine !== 'cdp') return;
        state.hasFrame = true;
        els.cdpView.classList.remove('is-rotating');
        hideOverlay();
        els.cdpView.src = 'data:image/jpeg;base64,' + msg.data;
        break;

      case 'url':
        if (msg.url && msg.url !== 'about:blank') {
          const targetTabId = msg.tabId || state.activeTabId;
          const matchingTab = state.tabs.find((t) => t.id === targetTabId);
          if (matchingTab) {
            matchingTab.url = msg.url;
            if (msg.title) matchingTab.title = msg.title;
            renderTabs();
          }
          if (targetTabId === state.activeTabId) {
            state.url = msg.url;
            if (document.activeElement !== els.urlInput) {
              els.urlInput.value = msg.url;
            }
          }
        }
        break;

      case 'popup':
        els.popupBar.classList.toggle('visible', Boolean(msg.isPopup));
        if (msg.isPopup) {
          els.popupText.textContent = 'Popup / OAuth window active' + (msg.url ? ': ' + msg.url.slice(0, 64) : '');
        }
        break;

      case 'engineReady':
        els.statusEngine.textContent = msg.browserName + ' · Ready';
        break;

      case 'engineError':
        showOverlay('error', 'Browser Engine Unavailable', msg.error || 'Could not start local Chrome/Edge session.');
        break;

      case 'navigateTo':
        if (msg.url) navigateTo(msg.url);
        break;
    }
  });

  // Boot
  populateDeviceDropdown();
  renderTabs();
  els.urlInput.value = state.url;
  updateEngineUi();
  applyDevicePresentation();

  if (state.engine === 'cdp') {
    showOverlay('loading', 'Starting ' + INIT.browserName + '...', 'Launching headless mobile engine for OAuth & live preview');
    vscode.postMessage({ type: 'startCdp', tabId: state.activeTabId, url: state.url, viewport: currentViewportPayload() });
  } else {
    els.iframeView.src = state.url;
  }
})();
</script>
</body>
</html>`;
}
