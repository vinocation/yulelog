import * as THREE from 'three';
import type { GiftItem, ThemeConfig, ThemeGiftPalette, ThemeKey } from './types';

export const THEMES: Record<ThemeKey, ThemeConfig> = {
  'rose-quartz': {
    bottom: new THREE.Color('#1d7252'),
    mid: new THREE.Color('#df99bd'),
    top: new THREE.Color('#ffe8f4'),
    leafBase: new THREE.Color('#1d5e48'),
    leafEmissive: new THREE.Color('#3b1e32'),
    glint: new THREE.Color('#fff2f8'),
    frost: new THREE.Color('#fff0f7'),
    ribbon: new THREE.Color('#f7b5d4'),
    baubleA: new THREE.Color('#f49bc3'),
    baubleB: new THREE.Color('#fff1d9'),
    bokeh: new THREE.Color('#e38cb8'),
    floor: new THREE.Color('#9c5a7a'),
    halo: new THREE.Color('#f7b5d4'),
    core: new THREE.Color('#102b22'),
    posterBg: ['#160c19', '#07050b'],
    accentHex: '#f2a2c4',
    accentStrongHex: '#ffd7e9',
    favicon: { bg: '#0e0810', accent: '#f2a2c4', tip: '#ffe8f2', deep: '#c76e95' },
    giftPalette: {
      wraps: ['#3a1d32', '#4c243b', '#272035'],
      ribbons: ['#f2a2c4', '#ffe0ee'],
      iconBg: '#130b14',
      iconPrimary: '#f2a2c4',
      iconSecondary: '#d17ba3',
      iconHighlight: '#fff0f7',
    },
  },
  'ice-galaxy': {
    bottom: new THREE.Color('#164575'),
    mid: new THREE.Color('#56c4f5'),
    top: new THREE.Color('#f0fdff'),
    leafBase: new THREE.Color('#153d63'),
    leafEmissive: new THREE.Color('#103652'),
    glint: new THREE.Color('#e2f9ff'),
    frost: new THREE.Color('#e6f9ff'),
    ribbon: new THREE.Color('#7ad9fa'),
    baubleA: new THREE.Color('#6dd3f5'),
    baubleB: new THREE.Color('#eefaff'),
    bokeh: new THREE.Color('#5bc2ed'),
    floor: new THREE.Color('#3b7da8'),
    halo: new THREE.Color('#7ad9fa'),
    core: new THREE.Color('#0c2138'),
    posterBg: ['#091424', '#04070e'],
    accentHex: '#73d6f5',
    accentStrongHex: '#d4f5ff',
    favicon: { bg: '#070c14', accent: '#73d6f5', tip: '#eafbff', deep: '#3b9cc4' },
    giftPalette: {
      wraps: ['#112845', '#183a5c', '#133749'],
      ribbons: ['#73d6f5', '#d9f6ff'],
      iconBg: '#08101b',
      iconPrimary: '#73d6f5',
      iconSecondary: '#4aa8cf',
      iconHighlight: '#ecfbff',
    },
  },
  'twin-gold': {
    bottom: new THREE.Color('#196342'),
    mid: new THREE.Color('#2d8a5c'),
    top: new THREE.Color('#f7dc92'),
    leafBase: new THREE.Color('#17563a'),
    leafEmissive: new THREE.Color('#183b28'),
    glint: new THREE.Color('#fff8de'),
    frost: new THREE.Color('#fff7e3'),
    ribbon: new THREE.Color('#f6cb63'),
    baubleA: new THREE.Color('#f4c553'),
    baubleB: new THREE.Color('#c93b47'),
    bokeh: new THREE.Color('#e5b44f'),
    floor: new THREE.Color('#a87e38'),
    halo: new THREE.Color('#f4c553'),
    core: new THREE.Color('#0f2b1d'),
    posterBg: ['#16100b', '#07060a'],
    accentHex: '#f4c553',
    accentStrongHex: '#ffe39a',
    favicon: { bg: '#090811', accent: '#f4c553', tip: '#fff4d1', deep: '#cfa03e' },
    giftPalette: {
      wraps: ['#173c2b', '#2b2014', '#3b2b18'],
      ribbons: ['#f4c553', '#ffe7aa'],
      iconBg: '#100e14',
      iconPrimary: '#f4c553',
      iconSecondary: '#c99a3e',
      iconHighlight: '#fff6db',
    },
  },
  'emerald-fir': {
    bottom: new THREE.Color('#115437'),
    mid: new THREE.Color('#32ba82'),
    top: new THREE.Color('#e4fdf3'),
    leafBase: new THREE.Color('#125238'),
    leafEmissive: new THREE.Color('#0e3d2b'),
    glint: new THREE.Color('#effffa'),
    frost: new THREE.Color('#e8fff6'),
    ribbon: new THREE.Color('#5be3ac'),
    baubleA: new THREE.Color('#4be0a2'),
    baubleB: new THREE.Color('#f4d58d'),
    bokeh: new THREE.Color('#3dc490'),
    floor: new THREE.Color('#2a7a59'),
    halo: new THREE.Color('#5be3ac'),
    core: new THREE.Color('#0a291c'),
    posterBg: ['#091713', '#050809'],
    accentHex: '#4be0a2',
    accentStrongHex: '#c2ffea',
    favicon: { bg: '#060e0b', accent: '#4be0a2', tip: '#e6fff4', deep: '#249c6e' },
    giftPalette: {
      wraps: ['#0f3928', '#164938', '#0e2d24'],
      ribbons: ['#4be0a2', '#ccfceb'],
      iconBg: '#07130e',
      iconPrimary: '#4be0a2',
      iconSecondary: '#2ba576',
      iconHighlight: '#e8fff6',
    },
  },
};

type GlyphBuilder = (palette: ThemeGiftPalette) => string;

const THEME_ICON_GLYPHS: Record<string, GlyphBuilder> = {
  'midnight-prompt': (p) => `
    <path d="M72 86a28 28 0 1 1-14-52 22 22 0 1 0 14 52Z" stroke="${p.iconPrimary}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M84 30l3.2 8.8L96 42l-8.8 3.2L84 54l-3.2-8.8L72 42l8.8-3.2L84 30Z" fill="${p.iconHighlight}"/>
    <circle cx="94" cy="64" r="3.2" fill="${p.iconSecondary}"/>`,
  'shipkit-cli': (p) => `
    <rect x="26" y="30" width="76" height="68" rx="14" stroke="${p.iconSecondary}" stroke-width="4.2"/>
    <path d="M44 54l12 10-12 10" stroke="${p.iconHighlight}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M64 74h20" stroke="${p.iconPrimary}" stroke-width="4.6" stroke-linecap="round"/>
    <circle cx="40" cy="42" r="2.8" fill="${p.iconSecondary}"/>
    <circle cx="51" cy="42" r="2.8" fill="${p.iconPrimary}"/>`,
  'local-whisper': (p) => `
    <path d="M46 48v32M60 34v60M74 44v40M88 52v24" stroke="${p.iconHighlight}" stroke-width="4.8" stroke-linecap="round"/>
    <path d="M32 56v16M96 56v16" stroke="${p.iconPrimary}" stroke-width="4.4" stroke-linecap="round"/>
    <circle cx="60" cy="34" r="3.2" fill="${p.iconPrimary}"/>`,
  'shader-garden': (p) => `
    <ellipse cx="64" cy="64" rx="38" ry="16" transform="rotate(-30 64 64)" stroke="${p.iconSecondary}" stroke-width="3.6" stroke-opacity="0.82"/>
    <ellipse cx="64" cy="64" rx="38" ry="16" transform="rotate(30 64 64)" stroke="${p.iconPrimary}" stroke-width="3.6" stroke-opacity="0.82"/>
    <polygon points="64,34 86,78 42,78" stroke="${p.iconHighlight}" stroke-width="4.2" stroke-linejoin="round"/>
    <circle cx="64" cy="62" r="4.5" fill="${p.iconHighlight}"/>`,
  'weekend-saas': (p) => `
    <path d="M64 28c14 10 20 26 20 44H44c0-18 6-34 20-44Z" stroke="${p.iconHighlight}" stroke-width="4.4" stroke-linejoin="round"/>
    <circle cx="64" cy="54" r="6" stroke="${p.iconPrimary}" stroke-width="4"/>
    <path d="M44 68l-10 12h14M84 68l10 12H80M56 82v14M64 82v18M72 82v14" stroke="${p.iconSecondary}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  'dotfiles-2026': (p) => `
    <path d="M46 34c-8 0-12 4-12 12v10c0 5-3 8-8 8 5 0 8 3 8 8v10c0 8 4 12 12 12" stroke="${p.iconPrimary}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M82 34c8 0 12 4 12 12v10c0 5 3 8 8 8-5 0-8 3-8 8v10c0 8-4 12-12 12" stroke="${p.iconPrimary}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="56" cy="64" r="4.2" fill="${p.iconHighlight}"/>
    <circle cx="72" cy="64" r="4.2" fill="${p.iconSecondary}"/>`,
  'paper-digest': (p) => `
    <rect x="34" y="26" width="60" height="76" rx="11" stroke="${p.iconPrimary}" stroke-width="4.2"/>
    <path d="M48 48h32M48 63h26M48 78h18" stroke="${p.iconSecondary}" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M82 72l2.2 5.8L90 80l-5.8 2.2L82 88l-2.2-5.8L74 80l5.8-2.2L82 72Z" fill="${p.iconHighlight}"/>`,
  'bug-slayer': (p) => `
    <circle cx="64" cy="64" r="30" stroke="${p.iconPrimary}" stroke-width="4.2"/>
    <path d="M64 24v12M64 92v12M24 64h12M92 64h12" stroke="${p.iconSecondary}" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M51 64l9 9 18-19" stroke="${p.iconHighlight}" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>`,
  'focus-timer': (p) => `
    <circle cx="64" cy="64" r="34" stroke="${p.iconSecondary}" stroke-width="3.6" stroke-opacity="0.38"/>
    <path d="M64 30a34 34 0 1 1-27.5 14" stroke="${p.iconPrimary}" stroke-width="4.8" stroke-linecap="round"/>
    <path d="M64 46v18l12 8" stroke="${p.iconHighlight}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  'first-skill': (p) => `
    <path d="M64 24c7.2 10.2 15.6 17.6 15.6 28.4 0 8.8-7 15.2-15.6 15.2s-15.6-6.4-15.6-15.2c0-6.8 4.4-12.6 8.6-17.6.8 4.4 3.4 6.6 5.2 6.6 1.2-6 .8-12 1.8-17.4Z" fill="${p.iconPrimary}"/>
    <path d="M64 45c3.4 4.2 6.2 7.4 6.2 11.8 0 3.6-2.8 6.4-6.2 6.4s-6.2-2.8-6.2-6.4c0-4.4 2.8-7.6 6.2-11.8Z" fill="${p.iconHighlight}"/>
    <circle cx="64" cy="79" r="9.2" stroke="${p.iconPrimary}" stroke-width="4.2" fill="${p.iconBg}"/>
    <circle cx="64" cy="79" r="2.4" fill="${p.iconHighlight}"/>
    <circle cx="48" cy="94" r="9.2" stroke="${p.iconSecondary}" stroke-width="4.2" fill="${p.iconBg}"/>
    <circle cx="48" cy="94" r="2.4" fill="${p.iconHighlight}"/>
    <circle cx="80" cy="94" r="9.2" stroke="${p.iconSecondary}" stroke-width="4.2" fill="${p.iconBg}"/>
    <circle cx="80" cy="94" r="2.4" fill="${p.iconHighlight}"/>`,
};

const themedIconCache = new Map<string, string>();

export function getThemedIconSrc(gift: GiftItem | undefined, themeKey: ThemeKey): string {
  if (!gift) return '';
  const glyphFn = THEME_ICON_GLYPHS[gift.id];
  if (!glyphFn) return gift.icon ?? '';

  const key = `${themeKey}:${gift.id}`;
  const cached = themedIconCache.get(key);
  if (cached !== undefined) return cached;

  const p = THEMES[themeKey].giftPalette;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none">
    <defs>
      <radialGradient id="g" cx="50%" cy="38%" r="60%">
        <stop offset="0%" stop-color="${p.iconPrimary}" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="${p.iconBg}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="128" height="128" rx="28" fill="${p.iconBg}"/>
    <rect width="128" height="128" rx="28" fill="url(#g)"/>
    ${glyphFn(p)}
  </svg>`
    .replace(/\s+/g, ' ')
    .trim();

  const uri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  themedIconCache.set(key, uri);
  return uri;
}

export function getGiftThemeColors(
  idx: number,
  themeKey: ThemeKey,
): { readonly wrap: string; readonly ribbon: string } {
  const p = THEMES[themeKey].giftPalette;
  return {
    wrap: p.wraps[idx % p.wraps.length] ?? p.wraps[0],
    ribbon: p.ribbons[idx % p.ribbons.length] ?? p.ribbons[0],
  };
}

export function buildFaviconSvg(themeKey: ThemeKey): string {
  const f = THEMES[themeKey].favicon;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
    <defs>
      <radialGradient id="g" cx="50%" cy="32%" r="54%">
        <stop offset="0%" stop-color="${f.accent}" stop-opacity="0.38"/>
        <stop offset="100%" stop-color="${f.accent}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="fl" x1="32" y1="9" x2="32" y2="33" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="${f.tip}"/>
        <stop offset="60%" stop-color="${f.accent}"/>
        <stop offset="100%" stop-color="${f.deep}"/>
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="60" height="60" rx="15" fill="${f.bg}"/>
    <rect x="2.75" y="2.75" width="58.5" height="58.5" rx="14.25" stroke="${f.accent}" stroke-opacity="0.4" stroke-width="1.5"/>
    <rect x="2" y="2" width="60" height="60" rx="15" fill="url(#g)"/>
    <path d="M32 9.5C35.8 14.8 40.2 18.7 40.2 24.4C40.2 29.1 36.6 32.5 32 32.5C27.4 32.5 23.8 29.1 23.8 24.4C23.8 20.8 26.2 17.8 28.4 15.2C28.8 17.5 30.2 18.6 31.1 18.6C31.7 15.4 31.5 12.2 32 9.5Z" fill="url(#fl)"/>
    <path d="M32 20.5C33.9 22.8 35.4 24.6 35.4 27C35.4 29 33.9 30.5 32 30.5C30.1 30.5 28.6 29 28.6 27C28.6 24.6 30.1 22.8 32 20.5Z" fill="${f.tip}"/>
    <circle cx="32" cy="39.5" r="5.2" stroke="${f.accent}" stroke-width="2.6" fill="${f.bg}"/>
    <circle cx="32" cy="39.5" r="1.4" fill="${f.tip}"/>
    <circle cx="23.4" cy="48.5" r="5.4" stroke="${f.accent}" stroke-width="2.6" fill="${f.bg}"/>
    <circle cx="23.4" cy="48.5" r="1.4" fill="${f.tip}"/>
    <circle cx="40.6" cy="48.5" r="5.4" stroke="${f.accent}" stroke-width="2.6" fill="${f.bg}"/>
    <circle cx="40.6" cy="48.5" r="1.4" fill="${f.tip}"/>
    <path d="M13.5 52.8L18.2 50.6M50.5 52.8L45.8 50.6" stroke="${f.accent}" stroke-opacity="0.72" stroke-width="2.6" stroke-linecap="round"/>
  </svg>`;
}

export function updateDynamicFavicon(themeKey: ThemeKey): void {
  const link = document.getElementById('dynamic-favicon');
  if (!(link instanceof HTMLLinkElement)) return;
  const svg = buildFaviconSvg(themeKey).replace(/\s+/g, ' ').trim();
  link.href = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
