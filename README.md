# Miracle — Apple & Mobile Simulator

A lightweight, **100% free & MIT open-source** mobile device simulator by **Miracle** for **VS Code**, **Antigravity IDE**, **Cursor**, and **Windsurf**.

Preview `localhost`, web apps, and HTML files inside realistic **Apple iPhone & iPad** frames (plus Android presets) right beside your code — **with real Chrome/Edge Live Browser support so Google OAuth, SSO logins, and popups work directly inside the simulator.**

## Features

- **Apple-Focused Device Frames**
  - **iPhones:** `iPhone 16 Pro Max`, `iPhone 16 Pro`, `iPhone 16`, `iPhone 15 Pro`, `iPhone 14 / 13`, `iPhone SE (3rd Gen)`
  - **iPads:** `iPad Pro 13" (M4)`, `iPad Air 11"`, `iPad mini`
  - **Android & Custom:** `Google Pixel 9 Pro`, `Samsung Galaxy S24 Ultra`, and `Custom Viewport (W × H)`
  - Realistic **Dynamic Island**, **Notch**, **Adaptive iOS `9:41` Status Bar**, **Home Indicator**, and **Natural Titanium / Black Titanium / White Titanium / Desert Titanium / Frameless** finishes.
- **Multi-Tab Preview & Device Navigation**
  - **`+ New Tab`** browser tab bar for opening and switching multiple preview pages side-by-side (`Ctrl+T` / `F5` Refresh).
  - **iOS AssistiveTouch Quick Ball** (Apple devices) & **Android Navigation Bar** (`Back`, `Home`, `Refresh`) so navigating back from Google OAuth/SSO screens works natively per device.
- **Google OAuth & SSO Login Support (`Live Browser`)**
  - Unlike standard `<iframe>` preview extensions (which break on **Continue with Google** due to `X-Frame-Options: DENY` and blocked `window.open` popups), **Live Browser** runs a real local Chrome/Edge mobile session via CDP:
    - Top-level navigation and automatic popup switching (`accounts.google.com`, SSO providers).
    - Persistent session cookies across reloads and tabs.
- **Smooth & Lightweight**
  - Zero Playwright/Puppeteer runtime bloat — uses your already-installed Chrome, Edge, or Brave.
  - Smooth Portrait ↔ Landscape rotation, Auto-Fit / Zoom % scrolling, touch emulation, keyboard forwarding, and PNG screenshot export.

## Commands

- **Simulator Preview: Open Mobile Simulator** (`simulatorPreview.open`) — Also available from the editor title bar icon.
- **Simulator Preview: Open URL in Simulator** (`simulatorPreview.openUrl`)
- **Simulator Preview: Preview Current HTML File** (`simulatorPreview.openCurrentHtml`)

## Extension Settings

| Setting | Default | Description |
| :--- | :--- | :--- |
| `simulatorPreview.defaultUrl` | `http://localhost:3000` | Initial URL loaded on open |
| `simulatorPreview.defaultDevice` | `iphone-16-pro` | Default device preset |
| `simulatorPreview.defaultEngine` | `cdp` | `cdp` (`Live Browser`) or `iframe` (`Lite Preview`) |
| `simulatorPreview.browserPath` | `""` | Optional custom path to Chrome/Edge/Brave |
| `simulatorPreview.screencastQuality` | `85` | Live JPEG quality (`40–100`) |

## License

MIT — © 2026 Miracle. Free for personal and commercial use.
