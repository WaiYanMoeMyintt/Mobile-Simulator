export type DeviceBrand = 'apple' | 'android' | 'custom';
export type BezelStyle = 'dynamic-island' | 'notch' | 'classic-iphone' | 'ipad' | 'punch-hole' | 'none';

export interface DevicePreset {
  id: string;
  name: string;
  shortName: string;
  brand: DeviceBrand;
  category: 'iPhone' | 'iPad' | 'Android' | 'Custom';
  width: number;
  height: number;
  dpr: number;
  bezelStyle: BezelStyle;
  cornerRadius: number;
  hasStatusBar: boolean;
  hasHomeIndicator: boolean;
  userAgent: string;
  mobile: boolean;
}

const IOS_18_IPHONE_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1';

const IPADOS_18_UA =
  'Mozilla/5.0 (iPad; CPU OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1';

const ANDROID_15_UA =
  'Mozilla/5.0 (Linux; Android 15; Pixel 9 Pro) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';

export const DEVICE_PRESETS: DevicePreset[] = [
  // Apple iPhones (Primary Focus)
  {
    id: 'iphone-16-pro-max',
    name: 'iPhone 16 Pro Max',
    shortName: '16 Pro Max',
    brand: 'apple',
    category: 'iPhone',
    width: 440,
    height: 956,
    dpr: 3,
    bezelStyle: 'dynamic-island',
    cornerRadius: 52,
    hasStatusBar: true,
    hasHomeIndicator: true,
    userAgent: IOS_18_IPHONE_UA,
    mobile: true,
  },
  {
    id: 'iphone-16-pro',
    name: 'iPhone 16 Pro',
    shortName: '16 Pro',
    brand: 'apple',
    category: 'iPhone',
    width: 402,
    height: 874,
    dpr: 3,
    bezelStyle: 'dynamic-island',
    cornerRadius: 48,
    hasStatusBar: true,
    hasHomeIndicator: true,
    userAgent: IOS_18_IPHONE_UA,
    mobile: true,
  },
  {
    id: 'iphone-16',
    name: 'iPhone 16',
    shortName: 'iPhone 16',
    brand: 'apple',
    category: 'iPhone',
    width: 393,
    height: 852,
    dpr: 3,
    bezelStyle: 'dynamic-island',
    cornerRadius: 46,
    hasStatusBar: true,
    hasHomeIndicator: true,
    userAgent: IOS_18_IPHONE_UA,
    mobile: true,
  },
  {
    id: 'iphone-15-pro',
    name: 'iPhone 15 Pro',
    shortName: '15 Pro',
    brand: 'apple',
    category: 'iPhone',
    width: 393,
    height: 852,
    dpr: 3,
    bezelStyle: 'dynamic-island',
    cornerRadius: 46,
    hasStatusBar: true,
    hasHomeIndicator: true,
    userAgent: IOS_18_IPHONE_UA,
    mobile: true,
  },
  {
    id: 'iphone-14',
    name: 'iPhone 14 / 13',
    shortName: 'iPhone 14',
    brand: 'apple',
    category: 'iPhone',
    width: 390,
    height: 844,
    dpr: 3,
    bezelStyle: 'notch',
    cornerRadius: 44,
    hasStatusBar: true,
    hasHomeIndicator: true,
    userAgent: IOS_18_IPHONE_UA,
    mobile: true,
  },
  {
    id: 'iphone-se',
    name: 'iPhone SE (3rd Gen)',
    shortName: 'iPhone SE',
    brand: 'apple',
    category: 'iPhone',
    width: 375,
    height: 667,
    dpr: 2,
    bezelStyle: 'classic-iphone',
    cornerRadius: 6,
    hasStatusBar: true,
    hasHomeIndicator: false,
    userAgent: IOS_18_IPHONE_UA,
    mobile: true,
  },

  // Apple iPads
  {
    id: 'ipad-pro-13',
    name: 'iPad Pro 13" (M4)',
    shortName: 'iPad Pro 13"',
    brand: 'apple',
    category: 'iPad',
    width: 1032,
    height: 1376,
    dpr: 2,
    bezelStyle: 'ipad',
    cornerRadius: 24,
    hasStatusBar: true,
    hasHomeIndicator: true,
    userAgent: IPADOS_18_UA,
    mobile: true,
  },
  {
    id: 'ipad-air-11',
    name: 'iPad Air 11"',
    shortName: 'iPad Air',
    brand: 'apple',
    category: 'iPad',
    width: 820,
    height: 1180,
    dpr: 2,
    bezelStyle: 'ipad',
    cornerRadius: 22,
    hasStatusBar: true,
    hasHomeIndicator: true,
    userAgent: IPADOS_18_UA,
    mobile: true,
  },
  {
    id: 'ipad-mini',
    name: 'iPad mini',
    shortName: 'iPad mini',
    brand: 'apple',
    category: 'iPad',
    width: 744,
    height: 1133,
    dpr: 2,
    bezelStyle: 'ipad',
    cornerRadius: 20,
    hasStatusBar: true,
    hasHomeIndicator: true,
    userAgent: IPADOS_18_UA,
    mobile: true,
  },

  // Android & Custom
  {
    id: 'pixel-9-pro',
    name: 'Google Pixel 9 Pro',
    shortName: 'Pixel 9 Pro',
    brand: 'android',
    category: 'Android',
    width: 412,
    height: 915,
    dpr: 3,
    bezelStyle: 'punch-hole',
    cornerRadius: 38,
    hasStatusBar: true,
    hasHomeIndicator: true,
    userAgent: ANDROID_15_UA,
    mobile: true,
  },
  {
    id: 'galaxy-s24-ultra',
    name: 'Samsung Galaxy S24 Ultra',
    shortName: 'Galaxy S24',
    brand: 'android',
    category: 'Android',
    width: 412,
    height: 915,
    dpr: 3,
    bezelStyle: 'punch-hole',
    cornerRadius: 16,
    hasStatusBar: true,
    hasHomeIndicator: true,
    userAgent: ANDROID_15_UA,
    mobile: true,
  },
  {
    id: 'custom',
    name: 'Custom Viewport',
    shortName: 'Custom',
    brand: 'custom',
    category: 'Custom',
    width: 402,
    height: 874,
    dpr: 2,
    bezelStyle: 'none',
    cornerRadius: 20,
    hasStatusBar: false,
    hasHomeIndicator: false,
    userAgent: IOS_18_IPHONE_UA,
    mobile: true,
  },
];

export function getDevicePreset(id: string): DevicePreset {
  return DEVICE_PRESETS.find((d) => d.id === id) || DEVICE_PRESETS[1];
}
