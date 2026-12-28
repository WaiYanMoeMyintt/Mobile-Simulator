import * as fs from 'fs';
import * as path from 'path';
import { execFileSync } from 'child_process';

export interface DetectedBrowser {
  name: string;
  executablePath: string;
}

const WINDOWS_CANDIDATES: Array<{ name: string; paths: string[] }> = [
  {
    name: 'Google Chrome',
    paths: [
      path.join(process.env['PROGRAMFILES'] || 'C:\\Program Files', 'Google\\Chrome\\Application\\chrome.exe'),
      path.join(process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)', 'Google\\Chrome\\Application\\chrome.exe'),
      path.join(process.env['LOCALAPPDATA'] || '', 'Google\\Chrome\\Application\\chrome.exe'),
    ],
  },
  {
    name: 'Microsoft Edge',
    paths: [
      path.join(process.env['PROGRAMFILES(X86)'] || 'C:\\Program Files (x86)', 'Microsoft\\Edge\\Application\\msedge.exe'),
      path.join(process.env['PROGRAMFILES'] || 'C:\\Program Files', 'Microsoft\\Edge\\Application\\msedge.exe'),
      path.join(process.env['LOCALAPPDATA'] || '', 'Microsoft\\Edge\\Application\\msedge.exe'),
    ],
  },
  {
    name: 'Brave Browser',
    paths: [
      path.join(process.env['PROGRAMFILES'] || 'C:\\Program Files', 'BraveSoftware\\Brave-Browser\\Application\\brave.exe'),
      path.join(process.env['LOCALAPPDATA'] || '', 'BraveSoftware\\Brave-Browser\\Application\\brave.exe'),
    ],
  },
];

const MAC_CANDIDATES: Array<{ name: string; paths: string[] }> = [
  {
    name: 'Google Chrome',
    paths: ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'],
  },
  {
    name: 'Microsoft Edge',
    paths: ['/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'],
  },
  {
    name: 'Brave Browser',
    paths: ['/Applications/Brave Browser.app/Contents/MacOS/Brave Browser'],
  },
  {
    name: 'Chromium',
    paths: ['/Applications/Chromium.app/Contents/MacOS/Chromium'],
  },
];

const LINUX_BINS: Array<{ name: string; bins: string[] }> = [
  { name: 'Google Chrome', bins: ['google-chrome', 'google-chrome-stable'] },
  { name: 'Chromium', bins: ['chromium', 'chromium-browser'] },
  { name: 'Microsoft Edge', bins: ['microsoft-edge', 'microsoft-edge-stable'] },
  { name: 'Brave Browser', bins: ['brave-browser'] },
];

export function findLocalBrowser(customPath?: string): DetectedBrowser | null {
  const trimmed = customPath?.trim();
  if (trimmed && fs.existsSync(trimmed)) {
    return { name: path.basename(trimmed), executablePath: trimmed };
  }

  if (process.platform === 'win32') {
    for (const candidate of WINDOWS_CANDIDATES) {
      for (const p of candidate.paths) {
        if (p && fs.existsSync(p)) {
          return { name: candidate.name, executablePath: p };
        }
      }
    }
    return null;
  }

  if (process.platform === 'darwin') {
    for (const candidate of MAC_CANDIDATES) {
      for (const p of candidate.paths) {
        if (fs.existsSync(p)) {
          return { name: candidate.name, executablePath: p };
        }
      }
    }
    return null;
  }

  for (const candidate of LINUX_BINS) {
    for (const bin of candidate.bins) {
      try {
        const resolved = execFileSync('which', [bin], { encoding: 'utf8' }).trim();
        if (resolved && fs.existsSync(resolved)) {
          return { name: candidate.name, executablePath: resolved };
        }
      } catch {
        // Ignore missing binary
      }
    }
  }

  return null;
}
