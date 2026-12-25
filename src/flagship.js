import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { loadTreeData, derivePersona, MusicBoxAudio, seededRandom } from './shared.js';

// ---------- 4 Curated Luxury Tree Palettes (+ Garland, Baubles & Dynamic Favicon) ----------
const THEMES = {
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
    favicon: { bg: '#0e0810', accent: '#f2a2c4', tip: '#ffe8f2', deep: '#c76e95' }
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
    favicon: { bg: '#070c14', accent: '#73d6f5', tip: '#eafbff', deep: '#3b9cc4' }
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
    favicon: { bg: '#090811', accent: '#f4c553', tip: '#fff4d1', deep: '#cfa03e' }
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
    favicon: { bg: '#060e0b', accent: '#4be0a2', tip: '#e6fff4', deep: '#249c6e' }
  }
};

// ---------- Universal English Prompt & Agent Skill Payloads (Always EN, vinocation repo) ----------
const REPO_URL = 'https://github.com/vinocation/yulelog';

const AI_SNIPPETS = {
  prompt: `Clone ${REPO_URL} and follow skills/yulelog/SKILL.md:
1. Scan my local projects & 2026 AI histories (Claude Code, Codex, OpenCode, Cindy) via scripts/scan.py --extract-icons.
2. Extract each project's real icon into assets/icons/ (or draw clean minimal SVG emblems if missing).
3. Strip private IPs, emails & paths, show me the gift list to approve, then launch my 3D Yulelog tree.`,
  skill: `# Install the built-in Agent Skill (Claude Code / Codex / OpenCode / Antigravity / Cindy)
git clone ${REPO_URL}.git
cp -r yulelog/skills/yulelog ~/.agents/skills/

# Then simply tell your AI:
"Build my 2026 Yulelog tree"`
};

// ---------- Bilingual UI Dictionary (Promo & Showcase Framing) ----------
const I18N = {
  zh: {
    brandSub: '用星光封存这一年的 AI 造物',
    soundOn: '音效开',
    soundOff: '静音',
    soundTitle: '切换八音盒交互音效',
    posterBtn: '保存海报',
    po34Title: '社媒竖版海报',
    po34Sub: '小红书 · Instagram · Threads · X (1200×1600)',
    po916Title: '全屏竖图封面',
    po916Sub: '抖音 · Stories · Reels (1080×1920)',
    kicker: (year, persona, isDemo) =>
      isDemo
        ? `${year} YULELOG · 开源 AGENT SKILL & PROMPT`
        : `${year} YULELOG · ${persona.archetypeZh}`,
    headlineHtml: (owner, year, isDemo) =>
      isDemo
        ? `把你这一年的 AI 造物，<br />点亮成<span class="accent-word">一棵光之圣诞树</span>`
        : `${owner} 的 ${year} AI 造物年，<br />点亮成<span class="accent-word">一棵光之圣诞树</span>`,
    heroDesc: (sessions, partners, gifts, isDemo) =>
      isDemo
        ? `复制下方 Prompt 或 Agent Skill，100% 本地扫描你这一年的 AI 对话与代码作品，3 分钟生成专属 3D 圣诞树与树下图标礼盒。`
        : `${sessions} 次 AI 对话横跨 ${partners} 位伙伴，凝结成树下 ${gifts} 件真实图标礼盒。悬停任意礼盒预览，点击即可拆箱。`,
    statSessions: 'AI 对话',
    statCreations: '年度作品',
    statCommits: '代码提交',
    sparkLabel: (isDemo) => (isDemo ? '示例脉动' : '月度脉动'),
    sparkPeak: (month, count) => `${Number(month.slice(5))}月峰值 · ${count}`,
    themes: {
      'rose-quartz': '玫瑰石英',
      'ice-galaxy': '冰川星河',
      'twin-gold': '流金岁寒',
      'emerald-fir': '祖母绿松'
    },
    dockLabel: (count, isDemo) =>
      isDemo ? `树下 ${count} 件示例礼盒 · 点击定位拆箱` : `树下 ${count} 件作品 · 点击定位拆箱`,
    dockKbdHint: '← / → 切换礼物',
    makeYoursTitle: '立即生成你的同款 · Make Yours',
    previewOpen: '预览内容',
    previewClose: '收起预览',
    cardPromptTitle: '复制 AI Prompt',
    cardPromptSub: '粘贴给 Claude / Codex / Cindy',
    cardSkillTitle: '复制 Agent Skill',
    cardSkillSub: '安装一次，随时一句话更新树',
    copiedShort: '已复制',
    copyBtn: '复制',
    stageMerry: 'MERRY CHRISTMAS',
    stageHint: '点击树顶星触发流光 · 悬停礼盒预览 · 点击拆箱',
    msLabel: '里程碑特效 · 按作品数解锁',
    msPills: ['起点', '3件 飘雪', '5件 彩灯', '7件 星环', '10件 烟花'],
    prevLabel: '上一个',
    nextLabel: '下一个',
    commitsSuffix: (n) => `${n} 次提交`,
    tiers: { large: '旗舰作品', medium: '精选作品', small: '灵感小品' },
    giftMeta: (idx, total, date) =>
      `礼物 ${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}${date ? ` · ${date}` : ''}`,
    toastPromptCopied: '已复制英文 AI Prompt，直接粘贴给你的 AI 即可',
    toastSkillCopied: '已复制英文 Agent Skill 安装指令',
    toastCopyFallback: '请点开「预览内容」手动复制',
    toastStarPulse: '星光波纹已点亮整棵圣诞树 ✨',
    toastPosterSaved: (ratio) => `已导出 ${ratio} 社媒高清海报 PNG`,
    posterStats: (sessions, gifts, persona) =>
      `${sessions} 次 AI 对话   ·   ${gifts} 件年度作品   ·   ${persona.archetypeZh}`,
    posterFooter: (year, owner, handle, isDemo) => {
      if (handle) return `YULELOG ${year}   ·   ${handle}`;
      if (isDemo) return `YULELOG ${year}   ·   GITHUB.COM/VINOCATION/YULELOG`;
      return `YULELOG ${year}   ·   BY ${owner.toUpperCase()} · 本地真实数据生成`;
    }
  },
  en: {
    brandSub: 'YOUR YEAR IN AI, WRAPPED IN LIGHT',
    soundOn: 'Chime On',
    soundOff: 'Muted',
    soundTitle: 'Toggle interactive music-box chime',
    posterBtn: 'Save Poster',
    po34Title: 'Social Portrait Poster',
    po34Sub: 'Xiaohongshu · Instagram · Threads · X (1200×1600)',
    po916Title: 'Full-Screen Vertical',
    po916Sub: 'Douyin · Stories · Reels (1080×1920)',
    kicker: (year, persona, isDemo) =>
      isDemo
        ? `${year} YULELOG · OPEN AGENT SKILL & PROMPT`
        : `${year} YULELOG · ${persona.archetype.toUpperCase()}`,
    headlineHtml: (owner, year, isDemo) =>
      isDemo
        ? `Turn your ${year} AI journey<br />into <span class="accent-word">one living tree</span>`
        : `${owner}'s ${year} AI journey,<br />lit into <span class="accent-word">one living tree</span>`,
    heroDesc: (sessions, partners, gifts, isDemo) =>
      isDemo
        ? `Copy the Prompt or Agent Skill below to scan your local AI histories & builds privately — generate your own 3D tree and icon gift cubes in 3 minutes.`
        : `${sessions} AI conversations across ${partners} partners, crystallized into ${gifts} icon gift cubes beneath the branches. Hover to preview, click to unwrap.`,
    statSessions: 'AI Sessions',
    statCreations: 'Creations',
    statCommits: 'Commits',
    sparkLabel: (isDemo) => (isDemo ? 'Sample Pulse' : 'Monthly Pulse'),
    sparkPeak: (month, count) => `Peak ${month.slice(5)} · ${count}`,
    themes: {
      'rose-quartz': 'Rose Quartz',
      'ice-galaxy': 'Ice Galaxy',
      'twin-gold': 'Twin Gold',
      'emerald-fir': 'Emerald Fir'
    },
    dockLabel: (count, isDemo) =>
      isDemo ? `${count} Sample Creations · Click to Inspect` : `${count} Creations Beneath the Tree · Click to Inspect`,
    dockKbdHint: '← / → Cycle Gifts',
    makeYoursTitle: 'Make Yours in 3 Minutes',
    previewOpen: 'Preview',
    previewClose: 'Hide',
    cardPromptTitle: 'Copy AI Prompt',
    cardPromptSub: 'Paste into Claude, Codex & Cindy',
    cardSkillTitle: 'Copy Agent Skill',
    cardSkillSub: 'Install once, update anytime',
    copiedShort: 'Copied',
    copyBtn: 'Copy',
    stageMerry: 'MERRY CHRISTMAS',
    stageHint: 'Click topper star for pulse · Hover cubes · Click to unwrap',
    msLabel: 'Milestones · Unlocked by Creations',
    msPills: ['Start', '3 Snow', '5 Lights', '7 Halo', '10 Fireworks'],
    prevLabel: 'Prev',
    nextLabel: 'Next',
    commitsSuffix: (n) => `${n} commits`,
    tiers: { large: 'Flagship', medium: 'Featured', small: 'Gem' },
    giftMeta: (idx, total, date) =>
      `GIFT ${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}${date ? ` · ${date}` : ''}`,
    toastPromptCopied: 'English AI Prompt copied — paste into your AI!',
    toastSkillCopied: 'English Agent Skill command copied!',
    toastCopyFallback: 'Open Preview to copy manually',
    toastStarPulse: 'Starlight wave cascaded down the tree ✨',
    toastPosterSaved: (ratio) => `${ratio} social poster saved as PNG!`,
    posterStats: (sessions, gifts, persona) =>
      `${sessions} AI SESSIONS   ·   ${gifts} CREATIONS   ·   ${persona.archetype.toUpperCase()}`,
    posterFooter: (year, owner, handle, isDemo) => {
      if (handle) return `YULELOG ${year}   ·   ${handle}`;
      if (isDemo) return `YULELOG ${year}   ·   GITHUB.COM/VINOCATION/YULELOG`;
      return `YULELOG ${year}   ·   BY ${owner.toUpperCase()} · GENERATED LOCALLY`;
    }
  }
};

// ---------- Dynamic Theme-Synced Tab Favicon ----------
function buildFaviconSvg(themeKey) {
  const f = (THEMES[themeKey] || THEMES['twin-gold']).favicon;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
    <defs>
      <radialGradient id="g" cx="50%" cy="28%" r="54%">
        <stop offset="0%" stop-color="${f.accent}" stop-opacity="0.36"/>
        <stop offset="100%" stop-color="${f.accent}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="p" x1="32" y1="18" x2="32" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="${f.tip}"/>
        <stop offset="55%" stop-color="${f.accent}"/>
        <stop offset="100%" stop-color="${f.deep}"/>
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="60" height="60" rx="15" fill="${f.bg}"/>
    <rect x="2.75" y="2.75" width="58.5" height="58.5" rx="14.25" stroke="${f.accent}" stroke-opacity="0.4" stroke-width="1.5"/>
    <rect x="2" y="2" width="60" height="60" rx="15" fill="url(#g)"/>
    <path d="M32 7.5L34.3 13.7L40.5 16L34.3 18.3L32 24.5L29.7 18.3L23.5 16L29.7 13.7Z" fill="${f.tip}"/>
    <path d="M22.5 30.5L32 23.2L41.5 30.5" stroke="url(#p)" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M17.5 40.5L32 30.2L46.5 40.5" stroke="url(#p)" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M12.5 50.5L32 37.8L51.5 50.5" stroke="url(#p)" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M32 48.5V54.5" stroke="${f.accent}" stroke-opacity="0.9" stroke-width="3.4" stroke-linecap="round"/>
  </svg>`;
}

function updateDynamicFavicon(themeKey) {
  const link = document.getElementById('dynamic-favicon');
  if (!link) return;
  const svg = buildFaviconSvg(themeKey).replace(/\s+/g, ' ').trim();
  link.href = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

// ---------- State ----------
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const audio = new MusicBoxAudio();
const clock = new THREE.Clock();
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2(-9, -9);

function detectInitialLang() {
  try {
    const saved = localStorage.getItem('ai-tree-lang');
    if (saved === 'zh' || saved === 'en') return saved;
  } catch { /* ignore */ }
  return (navigator.language || '').toLowerCase().startsWith('zh') ? 'zh' : 'en';
}

let lang = detectInitialLang();
let data = null;
let currentTheme = 'twin-gold';
let milestoneLevel = 4;
let activeGift = -1;
let hoveredGift = -1;
let dockHoveredGift = -1;
let hoveredTopper = false;
let pointerDown = { x: 0, y: 0 };
let previewMode = 'prompt';

// Smooth mouse parallax breathing
let mouseNorm = { x: 0, y: 0 };
let smoothParallax = { x: 0, y: 0 };

// Smooth camera-facing tree rotation target when user picks from Gift Dock
let targetTreeRotY = null;

// Opening 1.25s Spiral Ignition Ritual
const IGNITE_DURATION = 1.25;
let igniteElapsed = prefersReducedMotion ? IGNITE_DURATION : 0;

// Star Topper Click Cascade Pulse (-1 inactive, 0..1 active wave from top to base)
let starPulse = -1;

// Visibility / Power-saving rAF handle
let rafId = 0;

let scene, camera, renderer, controls;
let treeRoot, foliageUniforms, frostUniforms, glintUniforms, ribbonUniforms, starFlareUniforms;
let floorPoolMat, floorDustMat, floorRingMats = [], coreConeMat, bokehMat, frondLeafMat;
let baubleMats = [];
let frondMesh;
let snowPoints, bokehPoints, lightsGroup, haloGroup, giftsGroup, topperGroup, topperCrystalMesh, topperWireMesh;
let giftEntries = [];
let fairyLights = [];
let fireworks = [];
let nextFireworkTimer = 0.9;

// ---------- DOM ----------
const hostEl = document.getElementById('canvas-host');
const stageHintEl = document.getElementById('stage-hint');
const toastEl = document.getElementById('toast');
const giftCardEl = document.getElementById('gift-card');
const hoverTipEl = document.getElementById('hover-tip');

let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
}

// ---------- Localized Data Helpers ----------
function getTreeTitle(treeData, language = lang) {
  if (!treeData) return 'Yulelog';
  const owner = treeData.owner || '2026';
  const year = treeData.year || 2026;
  if (language === 'zh') {
    return treeData.titleZh || `${owner} 的 ${year} Yulelog`;
  }
  return treeData.titleEn || treeData.title || `${owner}'s ${year} Yulelog`;
}

function getGiftField(g, field, language = lang) {
  if (!g) return '';
  if (language === 'zh') {
    return g[`${field}Zh`] || g[field] || g[`${field}En`] || '';
  }
  return g[`${field}En`] || g[field] || g[`${field}Zh`] || '';
}

// ---------- Cinema-Grade GLSL Shaders ----------
// 1. 80,000 Crisp Herringbone Pine Needles + Opening Spiral Reveal + Starlight Cascade Pulse
const foliageVert = `
  attribute float aHeight;
  attribute float aRadial;
  attribute float aSize;
  attribute float aPhase;
  attribute float aTip;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uReveal;
  uniform float uPulse;
  uniform vec3 uColBottom;
  uniform vec3 uColMid;
  uniform vec3 uColTop;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    float sway = sin(uTime * 0.85 + aPhase + aHeight * 3.5) * 0.011 * aRadial;
    pos.x += sway;
    pos.z += cos(uTime * 0.75 + aPhase) * 0.009 * aRadial;

    // Opening spiral bottom-to-top ignition
    float angleNorm = fract((atan(pos.z, pos.x + 1e-5) + 3.14159265) / 6.2831853 + aHeight * 1.45);
    float threshold = aHeight * 0.84 + angleNorm * 0.16;
    float revealMask = smoothstep(threshold - 0.12, threshold + 0.04, uReveal * 1.15);
    float igniteFlash = smoothstep(0.0, 0.45, revealMask) * (1.0 - smoothstep(0.45, 1.0, revealMask));

    // Top-to-bottom Starlight Cascade Wave when clicking topper star
    float waveFront = 1.0 - uPulse * 1.25;
    float pulseWave = uPulse >= 0.0 ? exp(-pow((aHeight - waveFront) * 6.5, 2.0)) : 0.0;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    float twinkle = 0.85 + 0.15 * sin(uTime * (1.8 + mod(aPhase, 2.4)) + aPhase * 5.0);

    gl_PointSize = aSize * (0.34 + 0.66 * revealMask + pulseWave * 0.45) * uPixelRatio * (27.5 / -mvPos.z);
    gl_Position = projectionMatrix * mvPos;

    vec3 grad = aHeight < 0.48
      ? mix(uColBottom, uColMid, smoothstep(0.03, 0.50, aHeight))
      : mix(uColMid, uColTop, smoothstep(0.42, 0.94, aHeight));

    float frost = smoothstep(0.64, 1.0, aRadial) * (0.30 + 0.36 * aTip);
    vec3 col = mix(grad, vec3(1.0, 0.988, 0.965), frost);

    // Sculpted directional studio light so layered pine boughs read richly in 3D
    vec3 fakeN = normalize(vec3(pos.x, 0.55, pos.z) + vec3(0.0, 0.001, 0.0));
    float keyLit = 0.72 + 0.42 * max(0.0, dot(fakeN, normalize(vec3(0.45, 0.52, 0.72))));
    float depthShade = 0.48 + 0.52 * pow(aRadial, 0.72);
    vColor = col * depthShade * keyLit * (twinkle + aTip * 0.24 + igniteFlash * 0.75) + vec3(1.0, 0.96, 0.85) * pulseWave * 0.85;
    vAlpha = (0.76 + 0.24 * aRadial) * revealMask;
  }
`;

const foliageFrag = `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    if (vAlpha <= 0.01) discard;
    vec2 uv = gl_PointCoord - vec2(0.5);
    // Crisp diamond-feathered pine needle bristle silhouette
    float d = length(uv);
    if (d > 0.5) discard;
    float needle = pow(clamp(1.0 - (abs(uv.x) * 1.45 + abs(uv.y) * 1.45), 0.0, 1.0), 1.35);
    float core = pow(clamp(1.0 - d * 2.0, 0.0, 1.0), 1.45);
    gl_FragColor = vec4(vColor, max(needle, core * 0.88) * vAlpha);
  }
`;

// 2. Shimmering Frost-Snow Crown Crystals along upper bough ridges
const frostVert = `
  attribute float aHeight;
  attribute float aSize;
  attribute float aPhase;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uReveal;
  uniform float uPulse;

  varying float vAlpha;

  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    float revealMask = smoothstep(aHeight * 0.86 - 0.05, aHeight * 0.86 + 0.10, uReveal * 1.12);
    float waveFront = 1.0 - uPulse * 1.25;
    float pulseWave = uPulse >= 0.0 ? exp(-pow((aHeight - waveFront) * 6.0, 2.0)) : 0.0;
    float shimmer = 0.65 + 0.35 * sin(uTime * 2.6 + aPhase * 8.0);
    vAlpha = (0.38 + 0.48 * shimmer + pulseWave * 0.5) * revealMask;
    gl_PointSize = aSize * (0.9 + pulseWave * 0.5) * uPixelRatio * (18.5 / -mvPos.z);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const frostFrag = `
  uniform vec3 uColFrost;
  varying float vAlpha;

  void main() {
    if (vAlpha <= 0.01) discard;
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;
    float ice = pow(clamp(1.0 - d * 2.0, 0.0, 1.0), 2.1);
    gl_FragColor = vec4(uColFrost, ice * vAlpha);
  }
`;

// 3. Razor-Sharp 4-Point Anamorphic Starburst Glints
const glintVert = `
  attribute float aSize;
  attribute float aPhase;
  attribute float aHeight;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uReveal;
  uniform float uPulse;

  varying float vTwinkle;

  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    float revealMask = smoothstep(aHeight * 0.88 - 0.06, aHeight * 0.88 + 0.12, uReveal * 1.12);
    float waveFront = 1.0 - uPulse * 1.25;
    float pulseWave = uPulse >= 0.0 ? exp(-pow((aHeight - waveFront) * 5.5, 2.0)) : 0.0;
    float pulse = pow(0.5 + 0.5 * sin(uTime * (1.7 + mod(aPhase, 2.1)) + aPhase * 6.283), 2.6);
    vTwinkle = clamp((0.22 + 0.78 * pulse + pulseWave * 0.9) * revealMask, 0.0, 1.2);
    gl_PointSize = aSize * (0.62 + 0.58 * pulse + pulseWave * 0.65) * revealMask * uPixelRatio * (114.0 / -mvPos.z);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const glintFrag = `
  uniform vec3 uColGlint;
  varying float vTwinkle;

  void main() {
    if (vTwinkle <= 0.01) discard;
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float core = exp(-d * d * 78.0);
    float spikeH = exp(-abs(uv.y) * 44.0) * exp(-abs(uv.x) * 5.8);
    float spikeV = exp(-abs(uv.x) * 44.0) * exp(-abs(uv.y) * 5.8);
    float glow = exp(-d * d * 18.0) * 0.22;

    float intensity = clamp(core + (spikeH + spikeV) * 0.78 + glow, 0.0, 1.0);
    gl_FragColor = vec4(uColGlint * (1.0 + core * 0.55), intensity * vTwinkle);
  }
`;

// 4. Luminous Flowing Silk Garland Ribbon Shader
const ribbonVert = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ribbonFrag = `
  uniform float uTime;
  uniform float uReveal;
  uniform float uPulse;
  uniform vec3 uColRibbon;
  varying vec2 vUv;

  void main() {
    float revealMask = smoothstep(vUv.x - 0.08, vUv.x + 0.02, uReveal * 1.08);
    if (revealMask <= 0.01) discard;

    // Soft flowing light waves gliding gracefully along the spiral ribbon
    float flow1 = 0.5 + 0.5 * sin(vUv.x * 26.0 - uTime * 2.2);
    float flow2 = 0.5 + 0.5 * sin(vUv.x * 52.0 + uTime * 1.4);
    float sparkle = pow(flow1, 3.0) * 0.65 + pow(flow2, 5.0) * 0.35;

    float waveFront = 1.0 - uPulse * 1.25;
    float pulseBoost = uPulse >= 0.0 ? exp(-pow((vUv.x - waveFront) * 6.0, 2.0)) : 0.0;

    // Taper smoothly at very bottom and tip — subtle silk accent that lets pine leaves shine
    float edgeFade = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x);
    vec3 col = mix(uColRibbon, vec3(1.0, 0.98, 0.92), 0.32 + sparkle * 0.42 + pulseBoost * 0.5);
    float alpha = (0.15 + sparkle * 0.28 + pulseBoost * 0.38) * edgeFade * revealMask;
    gl_FragColor = vec4(col, alpha);
  }
`;

// 5. Cinema Hero Star Topper Anamorphic Cross-Flare Shader
const starFlareVert = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const starFlareFrag = `
  uniform float uTime;
  uniform vec3 uColAccent;
  uniform float uBoost;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv - vec2(0.5);
    float d = length(p);
    if (d > 0.5) discard;

    float breath = 0.90 + 0.10 * sin(uTime * 2.2);
    // Razor-sharp anamorphic 4-point cinema streaks + delicate 45° diagonal glints
    float core = exp(-d * d * 95.0);
    float spikeH = exp(-abs(p.y) * 52.0) * exp(-abs(p.x) * 3.8);
    float spikeV = exp(-abs(p.x) * 52.0) * exp(-abs(p.y) * 4.4);

    vec2 diag = vec2(p.x + p.y, p.x - p.y) * 0.7071;
    float spikeD1 = exp(-abs(diag.y) * 58.0) * exp(-abs(diag.x) * 8.5);
    float spikeD2 = exp(-abs(diag.x) * 58.0) * exp(-abs(diag.y) * 8.5);

    float edgeMask = smoothstep(0.49, 0.14, d);
    float aura = exp(-d * d * 26.0) * 0.30;
    float intensity = clamp(core * 1.2 + (spikeH + spikeV) * 0.85 + (spikeD1 + spikeD2) * 0.42 + aura, 0.0, 1.35) * edgeMask;
    vec3 col = mix(uColAccent, vec3(1.0, 0.99, 0.95), clamp(core + (spikeH + spikeV) * 0.55, 0.0, 1.0));
    gl_FragColor = vec4(col * (breath + uBoost * 0.65), intensity * (0.92 + uBoost * 0.25));
  }
`;

function createSoftDiscTexture(inner = 'rgba(255,255,255,0.9)', outer = 'rgba(255,255,255,0)') {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, inner);
  g.addColorStop(0.45, 'rgba(255,244,225,0.28)');
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function createBokehTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  g.addColorStop(0, 'rgba(255,255,255,0.24)');
  g.addColorStop(0.72, 'rgba(255,255,255,0.16)');
  g.addColorStop(0.88, 'rgba(255,255,255,0.34)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

// ---------- High-DPI Project-Icon Gift Cube Texture ----------
function createGiftFaceTexture(gift, onLoaded) {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S; c.height = S;
  const ctx = c.getContext('2d');

  const wrap = gift.wrapColor || '#264653';
  const ribbon = gift.ribbonColor || '#f4c553';

  const drawBase = (img = null) => {
    const bg = ctx.createLinearGradient(0, 0, S, S);
    bg.addColorStop(0, wrap);
    bg.addColorStop(1, '#100d14');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, S, S);

    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(0, 0, S, S * 0.46);

    ctx.fillStyle = ribbon;
    ctx.globalAlpha = 0.86;
    ctx.fillRect(S / 2 - 13, 0, 26, S);
    ctx.fillRect(0, S / 2 - 13, S, 26);
    ctx.globalAlpha = 1.0;

    ctx.strokeStyle = 'rgba(255, 244, 214, 0.36)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, S - 8, S - 8);

    const pad = 40;
    const size = S - pad * 2;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(pad, pad, size, size, 28);
    ctx.fillStyle = 'rgba(11, 10, 17, 0.94)';
    ctx.shadowColor = 'rgba(0,0,0,0.68)';
    ctx.shadowBlur = 18;
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(pad + 5, pad + 5, size - 10, size - 10, 23);
    ctx.clip();

    if (img) {
      const inset = pad + 8;
      const box = size - 16;
      const aspect = img.width / Math.max(1, img.height);
      let dw = box, dh = box;
      if (aspect > 1) dh = box / aspect;
      else dw = box * aspect;
      ctx.drawImage(img, inset + (box - dw) / 2, inset + (box - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = '#f7f2ea';
      ctx.font = '700 62px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText((gift.name || 'AI').slice(0, 2).toUpperCase(), S / 2, S / 2 + 4);
    }
    ctx.restore();

    ctx.strokeStyle = ribbon;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(pad, pad, size, size, 28);
    ctx.stroke();
  };

  drawBase(null);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  if (gift.icon) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      drawBase(img);
      tex.needsUpdate = true;
      if (onLoaded) onLoaded();
    };
    img.src = gift.icon;
  }

  return tex;
}

// ---------- Scene Initialization ----------
function initScene() {
  scene = new THREE.Scene();

  const w = hostEl.clientWidth || 520;
  const h = hostEl.clientHeight || 680;
  camera = new THREE.PerspectiveCamera(34.5, w / h, 0.1, 100);
  camera.position.set(0, 3.05, 13.0);

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(w, h);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;
  hostEl.appendChild(renderer.domElement);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.055;
  controls.target.set(0, 2.72, 0);
  controls.minDistance = 8.2;
  controls.maxDistance = 16.5;
  controls.maxPolarAngle = Math.PI * 0.54;
  controls.minPolarAngle = Math.PI * 0.20;
  controls.enablePan = false;

  // Studio 3-point lighting for lush sculpted pine leaves, glass baubles & gift cubes
  scene.add(new THREE.HemisphereLight(0xfff6ea, 0x162420, 1.65));
  const key = new THREE.DirectionalLight(0xffefd6, 2.15);
  key.position.set(4.8, 9.5, 7.6);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xb2dcff, 1.25);
  rim.position.set(-5.8, 5.4, -4.8);
  scene.add(rim);
  const crownLight = new THREE.PointLight(0xffe9b5, 1.9, 9.5, 1.8);
  crownLight.position.set(0, 5.4, 1.0);
  scene.add(crownLight);

  treeRoot = new THREE.Group();
  scene.add(treeRoot);
}

// ---------- Build Cinema-Grade 80,000-Needle Pine Tree + Garland + Baubles + Crystal Star ----------
function buildLivingPineTree(treeData) {
  while (treeRoot.children.length) treeRoot.remove(treeRoot.children[0]);
  if (snowPoints) {
    scene.remove(snowPoints);
    snowPoints = null;
  }
  if (bokehPoints) {
    scene.remove(bokehPoints);
    bokehPoints = null;
  }
  giftEntries = [];
  fairyLights = [];
  baubleMats = [];
  floorRingMats = [];
  igniteElapsed = prefersReducedMotion ? IGNITE_DURATION : 0;

  const rand = seededRandom(20261225);
  const theme = THEMES[currentTheme];
  const glowTex = createSoftDiscTexture();
  const shadowTex = createSoftDiscTexture('rgba(0,0,0,0.68)', 'rgba(0,0,0,0)');

  // 0. Background Cinema Bokeh Depth Orbs (Layer 3 Depth of Field)
  const bokehCount = 140;
  const bPos = new Float32Array(bokehCount * 3);
  for (let i = 0; i < bokehCount; i++) {
    bPos[i * 3] = (rand() - 0.5) * 11.5;
    bPos[i * 3 + 1] = 0.4 + rand() * 7.2;
    bPos[i * 3 + 2] = -3.4 - rand() * 4.5;
  }
  const bokehGeo = new THREE.BufferGeometry();
  bokehGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
  bokehMat = new THREE.PointsMaterial({
    size: 0.46,
    map: createBokehTexture(),
    color: theme.bokeh.clone(),
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  bokehPoints = new THREE.Points(bokehGeo, bokehMat);
  scene.add(bokehPoints);

  // 1. Reflective Dark-Ice Floor Pool + Concentric Star-Orbit Rings + Stardust
  floorPoolMat = new THREE.MeshBasicMaterial({
    map: createSoftDiscTexture('rgba(255,255,255,0.74)', 'rgba(255,255,255,0)'),
    color: theme.floor.clone(),
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const floorPool = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 7.6), floorPoolMat);
  floorPool.rotation.x = -Math.PI / 2;
  floorPool.position.y = 0.01;
  treeRoot.add(floorPool);

  // Ultra-fine concentric architectural light rings grounding the gifts
  [1.38, 2.26, 2.68].forEach((rad, i) => {
    const rMat = new THREE.MeshBasicMaterial({
      color: theme.halo.clone(),
      transparent: true,
      opacity: i === 1 ? 0.22 : 0.12,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(rad - 0.012, rad + 0.012, 96), rMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.016;
    treeRoot.add(ring);
    floorRingMats.push(rMat);
  });

  const dustCount = 2200;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const r = Math.pow(rand(), 0.72) * 3.7;
    const a = rand() * Math.PI * 2;
    dustPos[i * 3] = Math.cos(a) * r;
    dustPos[i * 3 + 1] = 0.02 + rand() * 0.05;
    dustPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  floorDustMat = new THREE.PointsMaterial({
    size: 0.036,
    map: glowTex,
    color: theme.glint.clone(),
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  treeRoot.add(new THREE.Points(dustGeo, floorDustMat));

  // 2. Recessed Deep Forest Shadow Trunk Core + Lush Sculpted 3D Pine Foliage Fronds!
  coreConeMat = new THREE.MeshStandardMaterial({
    color: theme.core.clone(),
    emissive: theme.leafEmissive.clone(),
    emissiveIntensity: 0.25,
    roughness: 0.94,
    metalness: 0.02
  });
  const coreCone = new THREE.Mesh(new THREE.ConeGeometry(0.68, 4.32, 16), coreConeMat);
  coreCone.position.y = 2.68;
  treeRoot.add(coreCone);

  // Build 1,750+ Instanced Sculpted 3D Pine-Bough Fronds fanning outward in 22 lush scalloped whorls!
  const sprigGeo = new THREE.ConeGeometry(0.15, 0.72, 4, 1);
  sprigGeo.scale(1.45, 1.0, 0.36);
  sprigGeo.rotateX(Math.PI * 0.5);
  sprigGeo.translate(0, 0, 0.34);

  frondLeafMat = new THREE.MeshStandardMaterial({
    color: theme.leafBase.clone(),
    emissive: theme.leafEmissive.clone(),
    emissiveIntensity: 0.45,
    roughness: 0.58,
    metalness: 0.08,
    flatShading: true
  });

  const frondTransforms = [];
  const dummy = new THREE.Object3D();
  const FROND_TIERS = 22;
  for (let tier = 0; tier < FROND_TIERS; tier++) {
    const u = tier / (FROND_TIERS - 1);
    const yBase = 0.52 + u * 4.48;
    const maxR = THREE.MathUtils.lerp(2.14, 0.16, Math.pow(u, 0.87));
    const boughs = Math.round(THREE.MathUtils.lerp(26, 8, u));

    for (let b = 0; b < boughs; b++) {
      const baseAngle = (b / boughs) * Math.PI * 2 + tier * 0.44 + (rand() - 0.5) * 0.14;
      // Each bough has 3 splayed sub-fronds (center + left/right fan) so silhouette is richly feathered!
      const fanCount = u < 0.78 ? 3 : 2;
      for (let f = 0; f < fanCount; f++) {
        const fanOffset = fanCount === 3 ? (f - 1) * 0.24 : (f === 0 ? -0.14 : 0.14);
        const angle = baseAngle + fanOffset;
        const rStart = maxR * (f === 1 ? 0.42 : 0.52) * (0.85 + rand() * 0.22);
        const y = yBase - (f === 1 ? 0.04 : 0.11) * (1 - u * 0.55) + (rand() - 0.5) * 0.07;
        const sLen = THREE.MathUtils.lerp(1.48, 0.32, Math.pow(u, 0.80)) * (f === 1 ? 1.12 : 0.88) * (0.86 + rand() * 0.26);
        const sWid = THREE.MathUtils.lerp(1.08, 0.34, u) * (0.85 + rand() * 0.28);

        dummy.position.set(Math.cos(angle) * rStart, y, Math.sin(angle) * rStart);
        dummy.rotation.set(0, Math.atan2(Math.cos(angle), Math.sin(angle)), 0);
        // Classic snow-laden pine droop + slight organic twist
        dummy.rotateX(THREE.MathUtils.lerp(0.38, 0.14, u) + (rand() - 0.5) * 0.16);
        dummy.rotateZ((rand() - 0.5) * 0.34);
        dummy.scale.set(sWid, sWid * 0.78, sLen);
        dummy.updateMatrix();
        frondTransforms.push({ matrix: dummy.matrix.clone(), u, outer: f !== 1 });
      }
    }
  }

  frondMesh = new THREE.InstancedMesh(sprigGeo, frondLeafMat, frondTransforms.length);
  const instColor = new THREE.Color();
  frondTransforms.forEach((ft, i) => {
    frondMesh.setMatrixAt(i, ft.matrix);
    if (ft.u < 0.52) {
      instColor.copy(theme.bottom).lerp(theme.mid, ft.u / 0.52);
    } else {
      instColor.copy(theme.mid).lerp(theme.top, (ft.u - 0.52) / 0.48 * 0.65);
    }
    instColor.offsetHSL(0, 0.05, (ft.outer ? 0.04 : -0.04) + (rand() - 0.5) * 0.08);
    frondMesh.setColorAt(i, instColor);
  });
  frondMesh.instanceMatrix.needsUpdate = true;
  if (frondMesh.instanceColor) frondMesh.instanceColor.needsUpdate = true;
  frondMesh.userData.tiers = frondTransforms.map((f) => f.u);
  treeRoot.add(frondMesh);

  // 3. 80,000 Crisp Herringbone Pine Needles (20 Lush Layered Tiers) + Frost Crown Layer
  const NEEDLES = 80000;
  const nPos = new Float32Array(NEEDLES * 3);
  const nHeight = new Float32Array(NEEDLES);
  const nRadial = new Float32Array(NEEDLES);
  const nSize = new Float32Array(NEEDLES);
  const nPhase = new Float32Array(NEEDLES);
  const nTip = new Float32Array(NEEDLES);

  const TIERS = 20;
  const glintPositions = [];
  const glintHeights = [];
  const frostPositions = [];
  const frostHeights = [];
  const baubleAnchors = [];
  let ptr = 0;

  for (let tier = 0; tier < TIERS; tier++) {
    const tierU = tier / (TIERS - 1);
    const tierY = 0.50 + tierU * 4.54;
    const boughCount = Math.round(THREE.MathUtils.lerp(16, 7, tierU));
    const maxReach = THREE.MathUtils.lerp(2.30, 0.20, Math.pow(tierU, 0.87));
    const tierNeedles = Math.round((NEEDLES / TIERS) * THREE.MathUtils.lerp(1.56, 0.44, tierU));

    for (let b = 0; b < boughCount; b++) {
      const bAngle = (b / boughCount) * Math.PI * 2 + tier * 0.41 + (rand() - 0.5) * 0.12;
      const bLen = maxReach * (0.88 + rand() * 0.20);
      const droop = THREE.MathUtils.lerp(0.38, 0.06, tierU);
      const perBough = Math.max(30, Math.floor(tierNeedles / boughCount));

      // Outer starburst glint anchors
      if (rand() < 0.96) {
        const gt = 0.74 + rand() * 0.26;
        const gr = bLen * gt;
        const gy = tierY - droop * gt * gt + (rand() - 0.5) * 0.05;
        glintPositions.push(Math.cos(bAngle) * gr, gy, Math.sin(bAngle) * gr);
        glintHeights.push(THREE.MathUtils.clamp((gy - 0.36) / 4.78, 0, 1));
      }
      if (tier < 14 && rand() < 0.68) {
        const gt = 0.44 + rand() * 0.30;
        const gr = bLen * gt;
        const gy = tierY - droop * gt * gt + 0.05;
        const ga = bAngle + (rand() - 0.5) * 0.18;
        glintPositions.push(Math.cos(ga) * gr, gy, Math.sin(ga) * gr);
        glintHeights.push(THREE.MathUtils.clamp((gy - 0.36) / 4.78, 0, 1));
      }

      // Collect specular glass bauble hanging anchors on lush lower/mid tiers
      if (tier >= 1 && tier <= 15 && b % 3 === tier % 3 && baubleAnchors.length < 34) {
        const bt = 0.84 + rand() * 0.14;
        const br = bLen * bt;
        const by = tierY - droop * bt * bt - 0.085;
        baubleAnchors.push({ x: Math.cos(bAngle) * br, y: by, z: Math.sin(bAngle) * br, tierU });
      }

      const cosB = Math.cos(bAngle);
      const sinB = Math.sin(bAngle);
      const perpX = -sinB;
      const perpZ = cosB;

      // Upper-ridge frost crystal micro-layer along each drooping bough
      const frostSteps = Math.max(8, Math.round(THREE.MathUtils.lerp(32, 10, tierU)));
      for (let f = 0; f < frostSteps; f++) {
        const ft = 0.42 + rand() * 0.58;
        const fr = bLen * ft;
        const fy = tierY - droop * ft * ft + 0.032 + rand() * 0.04;
        const spread = (rand() - 0.5) * THREE.MathUtils.lerp(0.24, 0.06, tierU);
        frostPositions.push(cosB * fr + perpX * spread, fy, sinB * fr + perpZ * spread);
        frostHeights.push(THREE.MathUtils.clamp((fy - 0.36) / 4.78, 0, 1));
      }

      for (let k = 0; k < perBough && ptr < NEEDLES; k++) {
        const t = Math.pow(rand(), 0.64);
        const stemR = bLen * t;
        const stemY = tierY - droop * t * t;

        const side = (k % 2 === 0 ? 1 : -1);
        const shootMax = THREE.MathUtils.lerp(0.42, 0.08, tierU) * (1.0 - 0.55 * t) * (0.4 + 0.6 * t);
        const shootU = Math.pow(rand(), 0.75);
        const lat = side * shootMax * shootU;
        const fwd = shootMax * shootU * 0.58;
        const bristleY = (rand() - 0.45) * THREE.MathUtils.lerp(0.14, 0.05, tierU) * (0.4 + 0.6 * shootU);

        const x = cosB * (stemR + fwd) + perpX * lat;
        const z = sinB * (stemR + fwd) + perpZ * lat;
        const y = Math.max(0.36, stemY + bristleY);

        nPos[ptr * 3] = x;
        nPos[ptr * 3 + 1] = y;
        nPos[ptr * 3 + 2] = z;
        nHeight[ptr] = THREE.MathUtils.clamp((y - 0.36) / 4.78, 0, 1);
        nRadial[ptr] = THREE.MathUtils.clamp(t * 0.78 + shootU * 0.22, 0, 1);
        nSize[ptr] = 0.58 + rand() * 0.82;
        nPhase[ptr] = rand() * Math.PI * 2;
        nTip[ptr] = (t > 0.78 || shootU > 0.78) ? 1.0 : 0.0;
        ptr++;
      }
    }
  }

  while (ptr < NEEDLES) {
    const u = rand();
    const y = 0.50 + u * 4.56;
    const r = THREE.MathUtils.lerp(2.26, 0.18, Math.pow(u, 0.88)) * (0.94 + rand() * 0.09);
    const a = u * Math.PI * 2 * 6.5 + (ptr % 2) * Math.PI + (rand() - 0.5) * 0.14;
    nPos[ptr * 3] = Math.cos(a) * r;
    nPos[ptr * 3 + 1] = y;
    nPos[ptr * 3 + 2] = Math.sin(a) * r;
    nHeight[ptr] = u;
    nRadial[ptr] = 0.96;
    nSize[ptr] = 0.68 + rand() * 0.72;
    nPhase[ptr] = rand() * Math.PI * 2;
    nTip[ptr] = 1.0;
    ptr++;
  }

  const foliageGeo = new THREE.BufferGeometry();
  foliageGeo.setAttribute('position', new THREE.BufferAttribute(nPos, 3));
  foliageGeo.setAttribute('aHeight', new THREE.BufferAttribute(nHeight, 1));
  foliageGeo.setAttribute('aRadial', new THREE.BufferAttribute(nRadial, 1));
  foliageGeo.setAttribute('aSize', new THREE.BufferAttribute(nSize, 1));
  foliageGeo.setAttribute('aPhase', new THREE.BufferAttribute(nPhase, 1));
  foliageGeo.setAttribute('aTip', new THREE.BufferAttribute(nTip, 1));

  foliageUniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    uReveal: { value: prefersReducedMotion ? 1.0 : 0.0 },
    uPulse: { value: -1.0 },
    uColBottom: { value: theme.bottom.clone() },
    uColMid: { value: theme.mid.clone() },
    uColTop: { value: theme.top.clone() }
  };

  treeRoot.add(new THREE.Points(
    foliageGeo,
    new THREE.ShaderMaterial({
      vertexShader: foliageVert,
      fragmentShader: foliageFrag,
      uniforms: foliageUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending
    })
  ));

  // 3b. Frost-Snow Crown Micro-Crystals Layer
  const fCount = frostPositions.length / 3;
  const fSizes = new Float32Array(fCount);
  const fPhases = new Float32Array(fCount);
  for (let i = 0; i < fCount; i++) {
    fSizes[i] = 0.48 + rand() * 0.72;
    fPhases[i] = rand();
  }
  const frostGeo = new THREE.BufferGeometry();
  frostGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(frostPositions), 3));
  frostGeo.setAttribute('aHeight', new THREE.BufferAttribute(new Float32Array(frostHeights), 1));
  frostGeo.setAttribute('aSize', new THREE.BufferAttribute(fSizes, 1));
  frostGeo.setAttribute('aPhase', new THREE.BufferAttribute(fPhases, 1));

  frostUniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    uReveal: { value: prefersReducedMotion ? 1.0 : 0.0 },
    uPulse: { value: -1.0 },
    uColFrost: { value: theme.frost.clone() }
  };
  treeRoot.add(new THREE.Points(
    frostGeo,
    new THREE.ShaderMaterial({
      vertexShader: frostVert,
      fragmentShader: frostFrag,
      uniforms: frostUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  ));

  // 4. Razor-Sharp 4-Point Anamorphic Starburst Glints
  const gCount = glintPositions.length / 3;
  const gSize = new Float32Array(gCount);
  const gPhase = new Float32Array(gCount);
  for (let i = 0; i < gCount; i++) {
    gSize[i] = 0.68 + rand() * 1.32;
    gPhase[i] = rand();
  }
  const glintGeo = new THREE.BufferGeometry();
  glintGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(glintPositions), 3));
  glintGeo.setAttribute('aSize', new THREE.BufferAttribute(gSize, 1));
  glintGeo.setAttribute('aPhase', new THREE.BufferAttribute(gPhase, 1));
  glintGeo.setAttribute('aHeight', new THREE.BufferAttribute(new Float32Array(glintHeights), 1));

  glintUniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    uReveal: { value: prefersReducedMotion ? 1.0 : 0.0 },
    uPulse: { value: -1.0 },
    uColGlint: { value: theme.glint.clone() }
  };
  treeRoot.add(new THREE.Points(
    glintGeo,
    new THREE.ShaderMaterial({
      vertexShader: glintVert,
      fragmentShader: glintFrag,
      uniforms: glintUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  ));

  // 4b. 3D Luminous Flowing Spiral Garland Ribbon
  const ribPts = [];
  const ribSegments = 160;
  for (let i = 0; i <= ribSegments; i++) {
    const u = i / ribSegments;
    const y = 0.56 + u * 4.44;
    const r = THREE.MathUtils.lerp(2.32, 0.24, Math.pow(u, 0.88)) + Math.sin(u * Math.PI * 12) * 0.04;
    const a = u * Math.PI * 2 * 5.25;
    ribPts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
  }
  const ribCurve = new THREE.CatmullRomCurve3(ribPts);
  const ribGeo = new THREE.TubeGeometry(ribCurve, 240, 0.015, 8, false);
  ribbonUniforms = {
    uTime: { value: 0 },
    uReveal: { value: prefersReducedMotion ? 1.0 : 0.0 },
    uPulse: { value: -1.0 },
    uColRibbon: { value: theme.ribbon.clone() }
  };
  const ribbonMesh = new THREE.Mesh(
    ribGeo,
    new THREE.ShaderMaterial({
      vertexShader: ribbonVert,
      fragmentShader: ribbonFrag,
      uniforms: ribbonUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  treeRoot.add(ribbonMesh);

  // 4c. 32 Specular Glass & Metallic Baubles catching studio light
  const baubleMatA = new THREE.MeshStandardMaterial({
    color: theme.baubleA.clone(),
    emissive: theme.baubleA.clone(),
    emissiveIntensity: 0.26,
    metalness: 0.82,
    roughness: 0.14
  });
  const baubleMatB = new THREE.MeshStandardMaterial({
    color: theme.baubleB.clone(),
    emissive: theme.baubleB.clone(),
    emissiveIntensity: 0.22,
    metalness: 0.78,
    roughness: 0.16
  });
  baubleMats = [baubleMatA, baubleMatB];

  const baubleGeo = new THREE.SphereGeometry(0.068, 16, 16);
  const capGeo = new THREE.CylinderGeometry(0.018, 0.022, 0.03, 8);
  const capMat = new THREE.MeshStandardMaterial({ color: 0xf7e1a0, metalness: 0.9, roughness: 0.2 });

  baubleAnchors.forEach((anc, i) => {
    const scale = THREE.MathUtils.lerp(1.12, 0.72, anc.tierU);
    const orb = new THREE.Mesh(baubleGeo, i % 2 === 0 ? baubleMatA : baubleMatB);
    orb.position.set(anc.x, anc.y, anc.z);
    orb.scale.setScalar(scale);
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.y = 0.072;
    orb.add(cap);
    treeRoot.add(orb);
  });

  // 5. Hero Faceted Crystal Star Topper + Anamorphic Cross-Flare (Clickable!)
  topperGroup = new THREE.Group();
  topperGroup.position.set(0, 5.34, 0);

  // Faceted dual-octahedron crystal star core
  const crystalGeo = new THREE.OctahedronGeometry(0.22, 0);
  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0xfff8e6,
    emissive: theme.halo.clone(),
    emissiveIntensity: 0.95,
    metalness: 0.85,
    roughness: 0.08
  });
  topperCrystalMesh = new THREE.Mesh(crystalGeo, crystalMat);
  topperCrystalMesh.scale.set(0.82, 1.38, 0.82);
  topperGroup.add(topperCrystalMesh);

  // Second intersecting horizontal diamond star for 8-point silhouette
  const crossCrystal = new THREE.Mesh(crystalGeo, crystalMat);
  crossCrystal.scale.set(1.32, 0.56, 0.56);
  topperGroup.add(crossCrystal);

  const crossCrystalZ = new THREE.Mesh(crystalGeo, crystalMat);
  crossCrystalZ.scale.set(0.56, 0.56, 1.32);
  topperGroup.add(crossCrystalZ);

  // Crisp outer crystal wireframe prism
  topperWireMesh = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.32, 0)),
    new THREE.LineBasicMaterial({ color: theme.glint.clone(), transparent: true, opacity: 0.55 })
  );
  topperWireMesh.scale.set(1.0, 1.26, 1.0);
  topperGroup.add(topperWireMesh);

  // Anamorphic cinema cross-flare billboard quad
  starFlareUniforms = {
    uTime: { value: 0 },
    uColAccent: { value: theme.halo.clone() },
    uBoost: { value: 0.0 }
  };
  const flareQuad = new THREE.Mesh(
    new THREE.PlaneGeometry(2.35, 2.35),
    new THREE.ShaderMaterial({
      vertexShader: starFlareVert,
      fragmentShader: starFlareFrag,
      uniforms: starFlareUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  flareQuad.name = 'star-flare-billboard';
  topperGroup.add(flareQuad);

  // Invisible generous click target sphere for effortless star clicking
  const hitSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 10, 10),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  topperGroup.add(hitSphere);
  topperGroup.traverse((o) => { o.userData.isTopper = true; });
  treeRoot.add(topperGroup);

  // 6. Milestone Layer: 3 Snow
  const snowCount = 520;
  const sPos = new Float32Array(snowCount * 3);
  const sSpd = new Float32Array(snowCount);
  for (let i = 0; i < snowCount; i++) {
    sPos[i * 3] = (rand() - 0.5) * 10.5;
    sPos[i * 3 + 1] = rand() * 8.0;
    sPos[i * 3 + 2] = (rand() - 0.5) * 8.5;
    sSpd[i] = 0.22 + rand() * 0.40;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  snowGeo.userData.speeds = sSpd;
  snowPoints = new THREE.Points(
    snowGeo,
    new THREE.PointsMaterial({
      size: 0.056,
      map: glowTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0.74,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  scene.add(snowPoints);

  // 7. Milestone Layer: 5 Lights (4-AI-Partner glowing fairy lights)
  lightsGroup = new THREE.Group();
  const tools = treeData.stats?.tools?.length
    ? treeData.stats.tools
    : [{ name: 'AI', sessions: 100, color: '#E2BC6B' }];
  const bulbGeo = new THREE.SphereGeometry(0.030, 8, 8);
  for (let i = 0; i < 112; i++) {
    const u = i / 111;
    const y = 0.56 + u * 4.40;
    const r = THREE.MathUtils.lerp(2.26, 0.20, Math.pow(u, 0.89));
    const a = u * Math.PI * 2 * 6.4 + (rand() - 0.5) * 0.16;
    const col = tools[i % tools.length].color || '#E2BC6B';

    const bulb = new THREE.Mesh(bulbGeo, new THREE.MeshBasicMaterial({ color: col }));
    bulb.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    lightsGroup.add(bulb);

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: col,
        transparent: true,
        opacity: 0.48,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    halo.position.copy(bulb.position);
    halo.scale.set(0.22, 0.22, 1);
    lightsGroup.add(halo);
    fairyLights.push({ halo, phase: rand() * Math.PI * 2, speed: 1.4 + rand() * 1.6 });
  }
  treeRoot.add(lightsGroup);

  // 8. Milestone Layer: 7 Halo (Dual fine orbital stardust ribbons)
  haloGroup = new THREE.Group();
  for (let strand = 0; strand < 2; strand++) {
    const hPts = [];
    const N = 500;
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1);
      const y = 0.45 + u * 4.78;
      const r = THREE.MathUtils.lerp(2.60, 0.40, Math.pow(u, 0.88));
      const a = u * Math.PI * 2 * 3.5 + strand * Math.PI;
      hPts.push(
        Math.cos(a) * r + (rand() - 0.5) * 0.03,
        y + (rand() - 0.5) * 0.03,
        Math.sin(a) * r + (rand() - 0.5) * 0.03
      );
    }
    const hGeo = new THREE.BufferGeometry();
    hGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(hPts), 3));
    haloGroup.add(new THREE.Points(
      hGeo,
      new THREE.PointsMaterial({
        size: 0.044,
        map: glowTex,
        color: theme.halo.clone(),
        transparent: true,
        opacity: 0.68,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    ));
  }
  treeRoot.add(haloGroup);

  // 9. Icon-Faced Gift Cubes with Grounded Contact Shadows
  giftsGroup = new THREE.Group();
  const gifts = treeData.gifts || [];
  gifts.forEach((g, idx) => {
    const isLarge = g.size === 'large';
    const w = isLarge ? 0.52 : g.size === 'medium' ? 0.44 : 0.38;
    const h = w;

    const angle = (idx / Math.max(1, gifts.length)) * Math.PI * 2 + 0.32;
    const radius = isLarge ? 1.58 : 2.02;

    const grp = new THREE.Group();
    grp.position.set(Math.cos(angle) * radius, 0.04, Math.sin(angle) * radius);
    grp.rotation.y = Math.atan2(grp.position.x, grp.position.z);

    // Subtle dark contact shadow grounding the cube onto the ice floor
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(w * 1.75, w * 1.75),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.72, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -0.022;
    grp.add(shadow);

    const faceTex = createGiftFaceTexture(g);
    const faceMat = new THREE.MeshStandardMaterial({
      map: faceTex,
      roughness: 0.30,
      metalness: 0.16
    });
    const wrapMat = new THREE.MeshStandardMaterial({
      color: g.wrapColor || '#9b2c2c',
      roughness: 0.48,
      metalness: 0.12
    });
    const ribMat = new THREE.MeshStandardMaterial({
      color: g.ribbonColor || '#f4c553',
      roughness: 0.22,
      metalness: 0.68
    });

    const bodyH = h * 0.80;
    const bodyMats = [faceMat, faceMat, wrapMat, wrapMat, faceMat, faceMat];
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, bodyH, w), bodyMats);
    body.position.y = bodyH / 2;
    grp.add(body);

    const rimEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 0.03, h + 0.03, w + 0.03)),
      new THREE.LineBasicMaterial({ color: g.ribbonColor || '#f4c553', transparent: true, opacity: 0.28 })
    );
    rimEdges.position.y = h / 2;
    grp.add(rimEdges);

    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, bodyH, -w / 2);
    const lidH = h * 0.22;
    const lid = new THREE.Mesh(new THREE.BoxGeometry(w + 0.035, lidH, w + 0.035), wrapMat);
    lid.position.set(0, lidH / 2, w / 2);
    lidPivot.add(lid);

    const lr1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.045, lidH + 0.008, w * 0.17), ribMat);
    lr1.position.set(0, lidH / 2, w / 2);
    lidPivot.add(lr1);
    const lr2 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.17, lidH + 0.008, w + 0.045), ribMat);
    lr2.position.set(0, lidH / 2, w / 2);
    lidPivot.add(lr2);

    const bowS = w * 0.19;
    const loopGeo = new THREE.TorusGeometry(bowS, bowS * 0.26, 7, 14);
    const lL = new THREE.Mesh(loopGeo, ribMat);
    lL.position.set(-bowS * 0.82, lidH + bowS * 0.58, w / 2);
    lL.rotation.set(0.22, 0.35, 0.45);
    lidPivot.add(lL);
    const lR = new THREE.Mesh(loopGeo, ribMat);
    lR.position.set(bowS * 0.82, lidH + bowS * 0.58, w / 2);
    lR.rotation.set(0.22, -0.35, -0.45);
    lidPivot.add(lR);

    grp.add(lidPivot);

    grp.traverse((o) => { if (o.isMesh && o !== shadow) o.userData.giftIdx = idx; });
    giftsGroup.add(grp);
    giftEntries.push({
      idx,
      grp,
      lidPivot,
      rimMat: rimEdges.material,
      localAzimuth: Math.atan2(grp.position.x, grp.position.z),
      baseY: 0.04,
      cubeHeight: h,
      openP: 0,
      hoverP: 0,
      data: g
    });
  });
  treeRoot.add(giftsGroup);

  applyMilestoneVisibility();
}

// ---------- Trigger Topper Star Cascade Pulse Easter Egg ----------
function triggerStarPulse() {
  starPulse = 0.0;
  audio.playSparkleCascade();
  const t = THEMES[currentTheme];
  spawnFirework(new THREE.Vector3(0, 5.4, 0), [t.top, t.halo, new THREE.Color('#fff5d6')]);
  setTimeout(() => {
    spawnFirework(new THREE.Vector3(-1.3, 4.3, 0.4), [t.halo, t.glint]);
    spawnFirework(new THREE.Vector3(1.3, 4.1, -0.4), [t.top, t.ribbon]);
  }, 240);
  toast(I18N[lang].toastStarPulse);
}

// ---------- Live 3D-Projected Hover Tooltip ----------
const projVec = new THREE.Vector3();
function updateHoverTooltip() {
  if (!hoverTipEl) return;
  const effectiveHover = hoveredGift >= 0 ? hoveredGift : dockHoveredGift;
  if (effectiveHover < 0 || effectiveHover === activeGift || !giftEntries[effectiveHover]) {
    hoverTipEl.classList.remove('is-visible');
    hoverTipEl.setAttribute('aria-hidden', 'true');
    return;
  }

  const entry = giftEntries[effectiveHover];
  const g = entry.data;
  const cacheKey = `${effectiveHover}:${lang}`;

  if (hoverTipEl.dataset.key !== cacheKey) {
    hoverTipEl.dataset.key = cacheKey;
    const displayName = getGiftField(g, 'name');
    const displayTagline = getGiftField(g, 'tagline');
    const iconHtml = g.icon
      ? `<img class="ht-icon" src="${g.icon}" alt="" />`
      : `<span class="ht-mono">${(displayName || 'AI').slice(0, 2)}</span>`;
    hoverTipEl.innerHTML = `
      ${iconHtml}
      <div class="ht-body">
        <div class="ht-top">
          <strong>${displayName}</strong>
          <span>${g.date || ''}</span>
        </div>
        <div class="ht-sub">${displayTagline}</div>
      </div>
    `;
  }

  entry.grp.getWorldPosition(projVec);
  projVec.y += entry.cubeHeight + 0.38;
  projVec.project(camera);

  const stageW = hostEl.clientWidth || 460;
  const stageH = hostEl.clientHeight || 640;
  const sx = (projVec.x * 0.5 + 0.5) * stageW;
  const sy = (-projVec.y * 0.5 + 0.5) * stageH;

  const clampedX = Math.max(126, Math.min(stageW - 126, sx));
  const clampedY = Math.max(92, Math.min(stageH - 68, sy));

  hoverTipEl.style.left = `${clampedX}px`;
  hoverTipEl.style.top = `${clampedY}px`;
  hoverTipEl.classList.add('is-visible');
  hoverTipEl.setAttribute('aria-hidden', 'false');
}

// ---------- Fireworks Engine ----------
function spawnFirework(origin = null, customColors = null) {
  const theme = THEMES[currentTheme];
  const center = origin || new THREE.Vector3(
    (Math.random() - 0.5) * 4.4,
    3.7 + Math.random() * 2.1,
    -1.8 - Math.random() * 1.4
  );
  const cols = customColors || [theme.top, theme.halo, new THREE.Color('#ffdf96')];

  const N = 88;
  const pos = new Float32Array(N * 3);
  const col = new Float32Array(N * 3);
  const vel = [];
  for (let i = 0; i < N; i++) {
    pos[i * 3] = center.x;
    pos[i * 3 + 1] = center.y;
    pos[i * 3 + 2] = center.z;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const spd = 0.8 + Math.random() * 1.75;
    vel.push(new THREE.Vector3(
      Math.sin(phi) * Math.cos(theta) * spd,
      Math.cos(phi) * spd + 0.35,
      Math.sin(phi) * Math.sin(theta) * spd
    ));
    const c = cols[i % cols.length];
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({
    size: 0.076,
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const pts = new THREE.Points(geo, mat);
  scene.add(pts);
  fireworks.push({ pts, vel, life: 0, maxLife: 1.45 });
}

// ---------- Theme, Language & Milestone Switching ----------
function setTheme(themeKey, playAudio = true) {
  if (!THEMES[themeKey]) return;
  currentTheme = themeKey;
  document.body.dataset.theme = themeKey;
  updateDynamicFavicon(themeKey);

  document.querySelectorAll('.theme-pill').forEach((btn) => {
    const active = btn.dataset.theme === themeKey;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  const t = THEMES[themeKey];
  if (foliageUniforms) {
    foliageUniforms.uColBottom.value.copy(t.bottom);
    foliageUniforms.uColMid.value.copy(t.mid);
    foliageUniforms.uColTop.value.copy(t.top);
  }
  if (frostUniforms) frostUniforms.uColFrost.value.copy(t.frost);
  if (glintUniforms) glintUniforms.uColGlint.value.copy(t.glint);
  if (ribbonUniforms) ribbonUniforms.uColRibbon.value.copy(t.ribbon);
  if (starFlareUniforms) starFlareUniforms.uColAccent.value.copy(t.halo);
  if (topperCrystalMesh) topperCrystalMesh.material.emissive.copy(t.halo);
  if (topperWireMesh) topperWireMesh.material.color.copy(t.glint);
  if (baubleMats[0]) {
    baubleMats[0].color.copy(t.baubleA);
    baubleMats[0].emissive.copy(t.baubleA);
  }
  if (baubleMats[1]) {
    baubleMats[1].color.copy(t.baubleB);
    baubleMats[1].emissive.copy(t.baubleB);
  }
  if (bokehMat) bokehMat.color.copy(t.bokeh);
  if (floorPoolMat) floorPoolMat.color.copy(t.floor);
  if (floorDustMat) floorDustMat.color.copy(t.glint);
  floorRingMats.forEach((m) => m.color.copy(t.halo));
  if (coreConeMat) {
    coreConeMat.color.copy(t.core);
    if (coreConeMat.emissive) coreConeMat.emissive.copy(t.leafEmissive);
  }
  if (frondLeafMat) {
    frondLeafMat.color.copy(t.leafBase);
    frondLeafMat.emissive.copy(t.leafEmissive);
  }
  if (frondMesh && frondMesh.userData.tiers) {
    const tmpCol = new THREE.Color();
    frondMesh.userData.tiers.forEach((u, i) => {
      if (u < 0.52) tmpCol.copy(t.bottom).lerp(t.mid, u / 0.52);
      else tmpCol.copy(t.mid).lerp(t.top, ((u - 0.52) / 0.48) * 0.65);
      frondMesh.setColorAt(i, tmpCol);
    });
    if (frondMesh.instanceColor) frondMesh.instanceColor.needsUpdate = true;
  }
  if (haloGroup) {
    haloGroup.children.forEach((m) => { if (m.material) m.material.color.copy(t.halo); });
  }
  if (playAudio) audio.playChime();
}

function applyMilestoneVisibility() {
  if (snowPoints) snowPoints.visible = milestoneLevel >= 1;
  if (lightsGroup) lightsGroup.visible = milestoneLevel >= 2;
  if (haloGroup) haloGroup.visible = milestoneLevel >= 3;
}

function setMilestone(level, playAudio = true) {
  milestoneLevel = level;
  document.querySelectorAll('.ms-pill').forEach((b) => {
    const active = Number(b.dataset.level) === level;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-pressed', String(active));
  });
  applyMilestoneVisibility();
  if (playAudio) {
    if (level >= 4) {
      spawnFirework();
      audio.playSparkleCascade();
    } else {
      audio.playChime();
    }
  }
}

function setLanguage(nextLang) {
  if (nextLang !== 'zh' && nextLang !== 'en') return;
  lang = nextLang;
  document.body.dataset.lang = lang;
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  try {
    localStorage.setItem('ai-tree-lang', lang);
  } catch { /* ignore */ }

  document.querySelectorAll('.lang-btn').forEach((b) => {
    const active = b.dataset.lang === lang;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-pressed', String(active));
  });

  applyTranslations();
}

function applyTranslations() {
  const tr = I18N[lang];
  const isDemo = Boolean(data?.isDemo);

  document.getElementById('brand-sub').textContent = tr.brandSub;
  const soundBtn = document.getElementById('btn-sound');
  soundBtn.title = tr.soundTitle;
  document.getElementById('sound-label').textContent = audio.enabled ? tr.soundOn : tr.soundOff;

  document.getElementById('poster-label').textContent = tr.posterBtn;
  document.getElementById('po-34-title').textContent = tr.po34Title;
  document.getElementById('po-34-sub').textContent = tr.po34Sub;
  document.getElementById('po-916-title').textContent = tr.po916Title;
  document.getElementById('po-916-sub').textContent = tr.po916Sub;

  document.getElementById('stat-sessions-label').textContent = tr.statSessions;
  document.getElementById('stat-creations-label').textContent = tr.statCreations;
  document.getElementById('stat-commits-label').textContent = tr.statCommits;
  document.getElementById('spark-label').textContent = tr.sparkLabel(isDemo);

  document.querySelectorAll('[data-i18n-theme]').forEach((el) => {
    const key = el.getAttribute('data-i18n-theme');
    if (tr.themes[key]) el.textContent = tr.themes[key];
  });

  document.getElementById('dock-kbd-hint').textContent = tr.dockKbdHint;
  document.getElementById('make-yours-title').textContent = tr.makeYoursTitle;
  const previewOpen = document.getElementById('btn-preview-ai').getAttribute('aria-expanded') === 'true';
  document.getElementById('preview-toggle-label').textContent = previewOpen ? tr.previewClose : tr.previewOpen;
  document.getElementById('card-prompt-title').textContent = tr.cardPromptTitle;
  document.getElementById('card-prompt-sub').textContent = tr.cardPromptSub;
  document.getElementById('card-skill-title').textContent = tr.cardSkillTitle;
  document.getElementById('card-skill-sub').textContent = tr.cardSkillSub;
  document.getElementById('ap-copy-btn').textContent = tr.copyBtn;

  stageHintEl.textContent = tr.stageHint;
  document.getElementById('gc-prev-label').textContent = tr.prevLabel;
  document.getElementById('gc-next-label').textContent = tr.nextLabel;
  document.getElementById('ms-label').textContent = tr.msLabel;
  document.querySelectorAll('[data-i18n-ms]').forEach((el) => {
    const idx = Number(el.getAttribute('data-i18n-ms'));
    if (tr.msPills[idx]) el.textContent = tr.msPills[idx];
  });

  if (data) {
    const persona = derivePersona(data);
    const stats = data.stats || {};
    const gifts = data.gifts || [];
    const owner = data.owner || '2026';
    const year = data.year || 2026;

    const title = getTreeTitle(data, lang);
    document.title = title;

    document.getElementById('hero-kicker').textContent = tr.kicker(year, persona, isDemo);
    document.getElementById('hero-headline').innerHTML = tr.headlineHtml(owner, year, isDemo);
    document.getElementById('hero-desc').textContent = tr.heroDesc(
      stats.totalSessions || 0,
      (stats.tools || []).length,
      gifts.length,
      isDemo
    );
    document.getElementById('spark-peak').textContent = tr.sparkPeak(persona.peakMonth, persona.peakSessions);
    document.getElementById('dock-label').textContent = tr.dockLabel(gifts.length, isDemo);

    document.querySelectorAll('.dock-item').forEach((btn, idx) => {
      const g = gifts[idx];
      if (!g) return;
      const nm = getGiftField(g, 'name');
      btn.title = `${nm} — ${getGiftField(g, 'tagline')}`;
      btn.setAttribute('aria-label', nm);
    });
    if (activeGift >= 0) renderGiftCardContent(activeGift);
  }
}

// ---------- Micro-Optical Monthly Sparkline ----------
function renderMonthlySparkline(monthly) {
  const svg = document.getElementById('monthly-sparkline');
  if (!svg) return;
  if (!monthly || !monthly.length) {
    svg.innerHTML = '';
    return;
  }

  const W = 148;
  const H = 34;
  const padX = 4;
  const padY = 5;
  const maxVal = Math.max(1, ...monthly.map((m) => m.sessions || 0));

  const pts = monthly.map((m, i) => {
    const x = padX + (i / Math.max(1, monthly.length - 1)) * (W - padX * 2);
    const y = H - padY - ((m.sessions || 0) / maxVal) * (H - padY * 2);
    return { x, y, val: m.sessions || 0 };
  });

  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L${pts[pts.length - 1].x.toFixed(1)},${H} L${pts[0].x.toFixed(1)},${H} Z`;
  const peak = pts.reduce((a, b) => (b.val > a.val ? b : a), pts[0]);

  svg.innerHTML = `
    <defs>
      <linearGradient id="sparkArea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.32"/>
        <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.0"/>
      </linearGradient>
    </defs>
    <path d="${areaPath}" fill="url(#sparkArea)"/>
    <path d="${linePath}" fill="none" stroke="var(--accent)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="${peak.x.toFixed(1)}" cy="${peak.y.toFixed(1)}" r="3.2" fill="var(--accent-strong)"/>
    <circle cx="${peak.x.toFixed(1)}" cy="${peak.y.toFixed(1)}" r="6.5" fill="var(--accent)" fill-opacity="0.22"/>
  `;
}

// ---------- 10-Project Icon Gift Dock ----------
function renderGiftDock(gifts) {
  const dockEl = document.getElementById('gift-dock');
  if (!dockEl) return;
  dockEl.innerHTML = '';

  gifts.forEach((g, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dock-item';
    btn.dataset.idx = String(idx);
    btn.setAttribute('role', 'listitem');
    const nm = getGiftField(g, 'name');
    btn.title = `${nm} — ${getGiftField(g, 'tagline')}`;
    btn.setAttribute('aria-label', nm);

    if (g.icon) {
      const img = document.createElement('img');
      img.src = g.icon;
      img.alt = '';
      btn.appendChild(img);
    } else {
      const mono = document.createElement('span');
      mono.className = 'dock-mono';
      mono.textContent = (nm || 'AI').slice(0, 2).toUpperCase();
      btn.appendChild(mono);
    }

    btn.addEventListener('pointerenter', () => {
      dockHoveredGift = idx;
      syncDockState();
    });
    btn.addEventListener('pointerleave', () => {
      if (dockHoveredGift === idx) dockHoveredGift = -1;
      syncDockState();
    });
    btn.addEventListener('click', () => {
      openGift(idx, true);
    });

    dockEl.appendChild(btn);
  });
}

function syncDockState() {
  const effectiveHover = hoveredGift >= 0 ? hoveredGift : dockHoveredGift;
  document.querySelectorAll('.dock-item').forEach((btn) => {
    const idx = Number(btn.dataset.idx);
    btn.classList.toggle('is-active', idx === activeGift);
    btn.classList.toggle('is-hovered', idx === effectiveHover && idx !== activeGift);
    btn.setAttribute('aria-current', idx === activeGift ? 'true' : 'false');
  });
}

function rotateTreeToGift(idx) {
  const entry = giftEntries[idx];
  if (!entry || !treeRoot || !camera) return;
  const camAzimuth = Math.atan2(camera.position.x, camera.position.z);
  const desired = camAzimuth - entry.localAzimuth;
  const twoPi = Math.PI * 2;
  const delta = (((desired - treeRoot.rotation.y + Math.PI) % twoPi) + twoPi) % twoPi - Math.PI;
  targetTreeRotY = treeRoot.rotation.y + delta;
}

// ---------- Gift Unwrapping ----------
function renderGiftCardContent(idx) {
  const entry = giftEntries[idx];
  if (!entry) return;
  const g = entry.data;
  const tr = I18N[lang];
  const ribCol = g.ribbonColor || '#f4c553';
  const wrapCol = g.wrapColor || '#9b2c2c';

  document.getElementById('gc-ribbon').style.background = `linear-gradient(90deg, ${wrapCol}, ${ribCol})`;
  const auraEl = document.getElementById('gc-aura');
  if (auraEl) {
    auraEl.style.background = `radial-gradient(circle, ${ribCol}44 0%, transparent 72%)`;
  }
  const iconFrame = document.getElementById('gc-icon-frame');
  if (iconFrame) iconFrame.style.borderColor = `${ribCol}77`;

  document.getElementById('gc-index-pill').textContent =
    `${String(idx + 1).padStart(2, '0')} / ${String(giftEntries.length).padStart(2, '0')}`;

  const datePill = document.getElementById('gc-date-pill');
  datePill.textContent = g.date || '';
  datePill.hidden = !g.date;

  const commitsPill = document.getElementById('gc-commits-pill');
  if (g.commits) {
    commitsPill.textContent = tr.commitsSuffix(g.commits);
    commitsPill.hidden = false;
  } else {
    commitsPill.hidden = true;
  }

  const tierEl = document.getElementById('gc-tier');
  tierEl.textContent = tr.tiers[g.size] || tr.tiers.medium;

  const iconEl = document.getElementById('gc-icon');
  if (iconEl) {
    if (g.icon) {
      iconEl.src = g.icon;
      iconEl.style.display = 'block';
    } else {
      iconEl.style.display = 'none';
    }
  }

  document.getElementById('gc-name').textContent = getGiftField(g, 'name');
  document.getElementById('gc-tagline').textContent = getGiftField(g, 'tagline');
  document.getElementById('gc-story').textContent = getGiftField(g, 'story');

  const tagsEl = document.getElementById('gc-tags');
  tagsEl.innerHTML = '';
  (g.tags || []).slice(0, 4).forEach((t) => {
    const s = document.createElement('span');
    s.className = 'gc-tag';
    s.textContent = t;
    tagsEl.appendChild(s);
  });

  const linkEl = document.getElementById('gc-link');
  linkEl.style.display = g.url ? 'inline-flex' : 'none';
  if (g.url) linkEl.href = g.url;
}

function openGift(idx, faceCamera = false) {
  const entry = giftEntries[idx];
  if (!entry) return;
  activeGift = idx;
  const g = entry.data;

  if (faceCamera) rotateTreeToGift(idx);

  audio.playUnwrapChord();
  const wp = new THREE.Vector3();
  entry.grp.getWorldPosition(wp);
  spawnFirework(wp.add(new THREE.Vector3(0, 0.45, 0)), [
    new THREE.Color(g.ribbonColor || '#f4c553'),
    new THREE.Color(g.wrapColor || '#9b2c2c')
  ]);

  renderGiftCardContent(idx);
  syncDockState();

  stageHintEl.style.opacity = '0';
  if (hoverTipEl) {
    hoverTipEl.classList.remove('is-visible');
    hoverTipEl.setAttribute('aria-hidden', 'true');
  }
  giftCardEl.classList.add('is-open');
  giftCardEl.setAttribute('aria-hidden', 'false');
}

function closeGift() {
  activeGift = -1;
  targetTreeRotY = null;
  giftCardEl.classList.remove('is-open');
  giftCardEl.setAttribute('aria-hidden', 'true');
  stageHintEl.style.opacity = '1';
  syncDockState();
}

function hydrateData(treeData) {
  data = treeData;
  const stats = data.stats || {};
  const gifts = data.gifts || [];

  document.getElementById('stat-sessions').textContent = String(stats.totalSessions || 0);
  document.getElementById('stat-creations').textContent = String(gifts.length);
  document.getElementById('stat-commits').textContent = String(stats.totalCommits || 0);

  renderMonthlySparkline(stats.monthly || []);
  renderGiftDock(gifts);

  const pStrip = document.getElementById('partner-strip');
  pStrip.innerHTML = '';
  (stats.tools || []).forEach((t) => {
    const el = document.createElement('span');
    el.className = 'p-chip';
    el.innerHTML = `<span class="p-dot" style="background:${t.color};box-shadow:0 0 8px ${t.color}"></span>${t.name} ${t.sessions}`;
    pStrip.appendChild(el);
  });

  const autoLevel = gifts.length >= 10 ? 4 : gifts.length >= 7 ? 3 : gifts.length >= 5 ? 2 : gifts.length >= 3 ? 1 : 0;
  setMilestone(autoLevel, false);

  buildLivingPineTree(data);
  applyTranslations();
}

// ---------- Social-Ready Poster Export (3:4 & 9:16 with Real Project Icon Medals) ----------
function loadImageSafe(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function exportSocialPoster(ratio = '3:4') {
  if (!data) return;
  closePosterMenu();

  if (frondMesh) frondMesh.scale.set(1, 1, 1);
  if (foliageUniforms) foliageUniforms.uReveal.value = 1.0;
  if (frostUniforms) frostUniforms.uReveal.value = 1.0;
  if (glintUniforms) glintUniforms.uReveal.value = 1.0;
  if (ribbonUniforms) ribbonUniforms.uReveal.value = 1.0;
  if (topperGroup) topperGroup.scale.setScalar(1);
  renderer.render(scene, camera);
  const src = renderer.domElement;

  const isTall = ratio === '9:16';
  const W = isTall ? 1080 : 1200;
  const H = isTall ? 1920 : 1600;

  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const ctx = out.getContext('2d');

  const theme = THEMES[currentTheme];
  const tr = I18N[lang];
  const persona = derivePersona(data);
  const gifts = data.gifts || [];
  const owner = data.owner || '2026';
  const year = data.year || 2026;
  const isZh = lang === 'zh';
  const isDemo = Boolean(data.isDemo);

  const loadedIcons = await Promise.all(gifts.map((g) => loadImageSafe(g.icon)));

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, theme.posterBg[0]);
  bg.addColorStop(1, theme.posterBg[1]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W * 0.5, H * 0.42, 40, W * 0.5, H * 0.42, W * 0.65);
  glow.addColorStop(0, `${theme.accentHex}24`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = `${theme.accentHex}58`;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(36, 36, W - 72, H - 72);
  ctx.strokeStyle = `${theme.accentHex}20`;
  ctx.lineWidth = 1;
  ctx.strokeRect(46, 46, W - 92, H - 92);

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(247, 242, 234, 0.72)';
  ctx.font = '500 15px "JetBrains Mono", monospace';
  ctx.fillText(`—  MERRY CHRISTMAS · ${data.date || '2026-12-25'}  —`, W / 2, isTall ? 112 : 100);

  ctx.fillStyle = theme.accentStrongHex;
  ctx.font = isZh
    ? `600 ${isTall ? 44 : 46}px "Noto Serif SC", "Songti SC", serif`
    : `italic 600 ${isTall ? 52 : 54}px "Cormorant Garamond", Georgia, serif`;
  ctx.fillText(getTreeTitle(data, lang), W / 2, isTall ? 178 : 162);

  const fx = isTall ? 72 : 82;
  const fy = isTall ? 218 : 196;
  const fw = W - fx * 2;
  const fh = isTall ? 1140 : 920;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(fx, fy, fw, fh, 20);
  ctx.clip();
  ctx.fillStyle = '#050409';
  ctx.fillRect(fx, fy, fw, fh);

  const sa = src.width / src.height;
  const da = fw / fh;
  let sx = 0, sy = 0, sw = src.width, sh = src.height;
  if (sa > da) {
    sw = src.height * da;
    sx = (src.width - sw) / 2;
  } else {
    sh = src.width / da;
    sy = (src.height - sh) / 2;
  }
  ctx.drawImage(src, sx, sy, sw, sh, fx, fy, fw, fh);
  ctx.restore();

  ctx.strokeStyle = `${theme.accentHex}34`;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(fx, fy, fw, fh, 20);
  ctx.stroke();

  const statsY = fy + fh + (isTall ? 66 : 56);
  ctx.fillStyle = theme.accentHex;
  ctx.font = isZh
    ? '500 18px "PingFang SC", "Inter", sans-serif'
    : '500 16px "JetBrains Mono", monospace';
  ctx.fillText(
    tr.posterStats(data.stats?.totalSessions || 0, gifts.length, persona),
    W / 2,
    statsY
  );

  const cols = Math.min(5, Math.max(1, gifts.length));
  const iconSize = isTall ? 68 : 62;
  const gapX = isTall ? 102 : 114;
  const gapY = isTall ? 118 : 104;
  const startY = statsY + (isTall ? 54 : 42);

  gifts.forEach((g, i) => {
    const r = Math.floor(i / cols);
    const rowItems = Math.min(cols, gifts.length - r * cols);
    const c = i % cols;
    const rowWidth = (rowItems - 1) * (iconSize + gapX);
    const cx = W / 2 - rowWidth / 2 + c * (iconSize + gapX);
    const cy = startY + r * gapY;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(cx - iconSize / 2, cy, iconSize, iconSize, 15);
    ctx.fillStyle = 'rgba(14, 13, 22, 0.92)';
    ctx.fill();
    ctx.strokeStyle = `${g.ribbonColor || theme.accentHex}88`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.clip();

    const img = loadedIcons[i];
    if (img) {
      const pad = 4;
      const box = iconSize - pad * 2;
      const aspect = img.width / Math.max(1, img.height);
      let dw = box, dh = box;
      if (aspect > 1) dh = box / aspect;
      else dw = box * aspect;
      ctx.drawImage(img, cx - dw / 2, cy + pad + (box - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = theme.accentStrongHex;
      ctx.font = '700 22px "Cormorant Garamond", Georgia, serif';
      ctx.textBaseline = 'middle';
      ctx.fillText((g.name || 'AI').slice(0, 2).toUpperCase(), cx, cy + iconSize / 2 + 1);
      ctx.textBaseline = 'alphabetic';
    }
    ctx.restore();

    const rawName = getGiftField(g, 'name');
    const shortName = rawName.length > 14 ? `${rawName.slice(0, 13)}…` : rawName;
    ctx.fillStyle = 'rgba(247, 242, 234, 0.84)';
    ctx.font = isZh
      ? '500 13px "PingFang SC", "Inter", sans-serif'
      : '500 13px "Inter", sans-serif';
    ctx.fillText(shortName, cx, cy + iconSize + 21);
  });

  ctx.fillStyle = 'rgba(247, 242, 234, 0.38)';
  ctx.font = '400 13px "JetBrains Mono", "PingFang SC", monospace';
  ctx.fillText(
    tr.posterFooter(year, owner, (data.socialHandle || '').trim(), isDemo),
    W / 2,
    H - (isTall ? 78 : 68)
  );

  const a = document.createElement('a');
  const slug = isDemo ? 'yulelog' : `${owner.toLowerCase().replace(/[^a-z0-9_-]/g, '')}-yulelog`;
  const ratioSlug = ratio.replace(':', 'x');
  a.download = `${slug}-${year}-${ratioSlug}.png`;
  a.href = out.toDataURL('image/png');
  a.click();
  audio.playSparkleCascade();
  toast(tr.toastPosterSaved(ratio));
}

// ---------- UI Popovers & Clipboard ----------
function closePosterMenu() {
  const menu = document.getElementById('poster-menu');
  const btn = document.getElementById('btn-poster');
  if (!menu || !btn) return;
  menu.hidden = true;
  menu.setAttribute('aria-hidden', 'true');
  btn.setAttribute('aria-expanded', 'false');
}

function togglePosterMenu() {
  const menu = document.getElementById('poster-menu');
  const btn = document.getElementById('btn-poster');
  if (!menu || !btn) return;
  const willOpen = menu.hidden;
  menu.hidden = !willOpen;
  menu.setAttribute('aria-hidden', String(!willOpen));
  btn.setAttribute('aria-expanded', String(willOpen));
}

function setPreviewPopover(open) {
  const pop = document.getElementById('ai-preview-popover');
  const btn = document.getElementById('btn-preview-ai');
  const lbl = document.getElementById('preview-toggle-label');
  if (!pop || !btn) return;
  pop.hidden = !open;
  pop.setAttribute('aria-hidden', String(!open));
  btn.setAttribute('aria-expanded', String(open));
  lbl.textContent = open ? I18N[lang].previewClose : I18N[lang].previewOpen;
  if (open) renderPreviewCode();
}

function renderPreviewCode() {
  const el = document.getElementById('ai-preview-code');
  if (el) el.textContent = AI_SNIPPETS[previewMode];
  document.querySelectorAll('.ap-tab').forEach((t) => {
    const active = t.dataset.preview === previewMode;
    t.classList.toggle('is-active', active);
    t.setAttribute('aria-selected', String(active));
  });
}

async function copyAiSnippet(mode, cardEl = null) {
  const tr = I18N[lang];
  try {
    await navigator.clipboard.writeText(AI_SNIPPETS[mode]);
    audio.playChime();
    toast(mode === 'skill' ? tr.toastSkillCopied : tr.toastPromptCopied);
    if (cardEl) {
      const chip = cardEl.querySelector('.ac-chip');
      const prevText = chip ? chip.textContent : '';
      cardEl.classList.add('is-copied');
      if (chip) chip.textContent = `✓ ${tr.copiedShort}`;
      setTimeout(() => {
        cardEl.classList.remove('is-copied');
        if (chip) chip.textContent = prevText;
      }, 1700);
    }
  } catch {
    setPreviewPopover(true);
    previewMode = mode;
    renderPreviewCode();
    toast(tr.toastCopyFallback);
  }
}

// ---------- Events ----------
function resizeRenderer() {
  if (!renderer || !camera) return;
  const w = hostEl.clientWidth || 460;
  const h = hostEl.clientHeight || 640;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}

function updateSoundUi() {
  const btn = document.getElementById('btn-sound');
  const onIcon = document.getElementById('sound-icon-on');
  const offIcon = document.getElementById('sound-icon-off');
  const label = document.getElementById('sound-label');
  const tr = I18N[lang];
  btn.setAttribute('aria-pressed', String(audio.enabled));
  onIcon.hidden = !audio.enabled;
  offIcon.hidden = audio.enabled;
  label.textContent = audio.enabled ? tr.soundOn : tr.soundOff;
}

function bindEvents() {
  window.addEventListener('resize', resizeRenderer);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    } else if (!rafId) {
      clock.getDelta();
      animate();
    }
  });

  // Subtle spatial mouse parallax across the whole showcase
  window.addEventListener('pointermove', (e) => {
    mouseNorm.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    mouseNorm.y = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
  });

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      setLanguage(btn.dataset.lang);
      audio.playChime();
    });
  });

  document.querySelectorAll('.theme-pill').forEach((btn) => {
    btn.addEventListener('click', () => setTheme(btn.dataset.theme, true));
  });

  document.querySelectorAll('.ms-pill').forEach((btn) => {
    btn.addEventListener('click', () => setMilestone(Number(btn.dataset.level), true));
  });

  document.getElementById('btn-sound').addEventListener('click', () => {
    audio.enabled = !audio.enabled;
    updateSoundUi();
    if (audio.enabled) audio.playChime();
  });

  document.getElementById('btn-poster').addEventListener('click', (e) => {
    e.stopPropagation();
    togglePosterMenu();
  });
  document.querySelectorAll('.poster-opt').forEach((opt) => {
    opt.addEventListener('click', () => exportSocialPoster(opt.dataset.ratio));
  });

  document.querySelectorAll('.action-card').forEach((card) => {
    card.addEventListener('click', () => copyAiSnippet(card.dataset.copy, card));
  });

  document.getElementById('btn-preview-ai').addEventListener('click', (e) => {
    e.stopPropagation();
    const pop = document.getElementById('ai-preview-popover');
    setPreviewPopover(pop.hidden);
  });
  document.getElementById('ap-close-btn').addEventListener('click', () => setPreviewPopover(false));
  document.querySelectorAll('.ap-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      previewMode = tab.dataset.preview;
      renderPreviewCode();
    });
  });
  document.getElementById('ap-copy-btn').addEventListener('click', () => copyAiSnippet(previewMode));

  document.addEventListener('click', (e) => {
    const posterWrap = document.querySelector('.poster-menu-wrap');
    if (posterWrap && !posterWrap.contains(e.target)) closePosterMenu();

    const makeYours = document.querySelector('.make-yours');
    const pop = document.getElementById('ai-preview-popover');
    if (pop && !pop.hidden && makeYours && !makeYours.contains(e.target)) {
      setPreviewPopover(false);
    }
  });

  // 3D Icon Gift Cube & Clickable Hero Star Topper Raycasting
  renderer.domElement.addEventListener('pointermove', (e) => {
    const r = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    if (!giftsGroup) return;

    raycaster.setFromCamera(pointer, camera);

    // Check Gift Cubes first
    const hits = raycaster.intersectObjects(giftsGroup.children, true);
    const nextHover = hits.length && hits[0].object.userData.giftIdx !== undefined
      ? hits[0].object.userData.giftIdx
      : -1;

    // Check Topper Star if not hovering a cube
    let nextTopper = false;
    if (nextHover < 0 && topperGroup) {
      const tHits = raycaster.intersectObjects(topperGroup.children, true);
      nextTopper = tHits.length > 0;
    }

    if (nextHover !== hoveredGift) {
      if (nextHover >= 0) audio.playChime();
      hoveredGift = nextHover;
      syncDockState();
    }
    hoveredTopper = nextTopper;
    renderer.domElement.style.cursor = (hoveredGift >= 0 || hoveredTopper) ? 'pointer' : 'grab';
  });
  renderer.domElement.addEventListener('pointerleave', () => {
    hoveredTopper = false;
    if (hoveredGift !== -1) {
      hoveredGift = -1;
      syncDockState();
    }
  });
  renderer.domElement.addEventListener('pointerdown', (e) => {
    pointerDown = { x: e.clientX, y: e.clientY };
    targetTreeRotY = null;
  });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - pointerDown.x, e.clientY - pointerDown.y) > 6) return;
    if (hoveredGift >= 0) {
      openGift(hoveredGift, false);
    } else if (hoveredTopper) {
      triggerStarPulse();
    } else if (activeGift >= 0) {
      closeGift();
    }
  });

  document.getElementById('gc-close').addEventListener('click', closeGift);
  document.getElementById('gc-prev').addEventListener('click', () => {
    if (!giftEntries.length) return;
    openGift((activeGift - 1 + giftEntries.length) % giftEntries.length, true);
  });
  document.getElementById('gc-next').addEventListener('click', () => {
    if (!giftEntries.length) return;
    openGift((activeGift + 1) % giftEntries.length, true);
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closePosterMenu();
      setPreviewPopover(false);
      closeGift();
    } else if (activeGift >= 0 && giftEntries.length) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        openGift((activeGift - 1 + giftEntries.length) % giftEntries.length, true);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        openGift((activeGift + 1) % giftEntries.length, true);
      }
    }
  });
}

// ---------- Animation Loop ----------
function animate() {
  rafId = requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  if (igniteElapsed < IGNITE_DURATION) {
    igniteElapsed = document.hidden ? IGNITE_DURATION : Math.min(IGNITE_DURATION, igniteElapsed + dt);
  }
  const rawP = igniteElapsed / IGNITE_DURATION;
  const reveal = 1 - Math.pow(1 - rawP, 3);

  // Advance Star Topper Cascade Pulse wave
  if (starPulse >= 0) {
    starPulse += dt * 0.72;
    if (starPulse > 1.15) starPulse = -1;
  }

  if (frondMesh) {
    const frondScale = 0.001 + 0.999 * reveal;
    frondMesh.scale.set(frondScale, frondScale, frondScale);
  }
  if (foliageUniforms) {
    foliageUniforms.uTime.value = t;
    foliageUniforms.uReveal.value = reveal;
    foliageUniforms.uPulse.value = starPulse;
  }
  if (frostUniforms) {
    frostUniforms.uTime.value = t;
    frostUniforms.uReveal.value = reveal;
    frostUniforms.uPulse.value = starPulse;
  }
  if (glintUniforms) {
    glintUniforms.uTime.value = t;
    glintUniforms.uReveal.value = reveal;
    glintUniforms.uPulse.value = starPulse;
  }
  if (ribbonUniforms) {
    ribbonUniforms.uTime.value = t;
    ribbonUniforms.uReveal.value = reveal;
    ribbonUniforms.uPulse.value = starPulse;
  }
  if (starFlareUniforms) {
    starFlareUniforms.uTime.value = t;
    const boostTarget = (hoveredTopper ? 0.55 : 0) + (starPulse >= 0 && starPulse < 0.45 ? (1 - starPulse / 0.45) * 0.85 : 0);
    starFlareUniforms.uBoost.value += (boostTarget - starFlareUniforms.uBoost.value) * Math.min(1, dt * 8);
  }

  // Smooth spatial mouse parallax + tree rotation
  const effectiveHover = hoveredGift >= 0 ? hoveredGift : dockHoveredGift;
  if (treeRoot) {
    if (!prefersReducedMotion) {
      smoothParallax.x += (mouseNorm.x - smoothParallax.x) * Math.min(1, dt * 3.2);
      smoothParallax.y += (mouseNorm.y - smoothParallax.y) * Math.min(1, dt * 3.2);
      treeRoot.rotation.z = -smoothParallax.x * 0.022;
      treeRoot.rotation.x = smoothParallax.y * 0.018;
    }

    if (targetTreeRotY !== null) {
      const diff = targetTreeRotY - treeRoot.rotation.y;
      treeRoot.rotation.y += diff * Math.min(1, dt * 6.5);
      if (Math.abs(diff) < 0.004) {
        treeRoot.rotation.y = targetTreeRotY;
        targetTreeRotY = null;
      }
    } else if (!prefersReducedMotion && activeGift < 0 && effectiveHover < 0) {
      treeRoot.rotation.y += dt * 0.12;
    }
  }

  if (haloGroup && haloGroup.visible && !prefersReducedMotion) {
    haloGroup.rotation.y -= dt * 0.20;
  }

  if (topperGroup) {
    const starP = THREE.MathUtils.clamp((rawP - 0.65) / 0.35, 0, 1);
    const starScale = starP < 1 ? (1 - Math.pow(1 - starP, 3)) * (1 + Math.sin(starP * Math.PI) * 0.15) : 1;
    const hoverBoost = hoveredTopper ? 1.09 : 1.0;
    topperGroup.scale.setScalar(Math.max(0.001, starScale * hoverBoost));

    if (topperCrystalMesh && !prefersReducedMotion) {
      topperCrystalMesh.rotation.y = t * 0.55;
      topperWireMesh.rotation.y = -t * 0.35;
    }
    const flare = topperGroup.getObjectByName('star-flare-billboard');
    if (flare) flare.quaternion.copy(camera.quaternion);
  }

  if (bokehPoints && !prefersReducedMotion) {
    bokehPoints.position.x = -smoothParallax.x * 0.28;
    bokehPoints.position.y = Math.sin(t * 0.35) * 0.08 + smoothParallax.y * 0.16;
  }

  for (let i = 0; i < fairyLights.length; i++) {
    const fl = fairyLights[i];
    const w = 0.5 + 0.5 * Math.sin(t * fl.speed + fl.phase);
    fl.halo.material.opacity = (0.24 + w * 0.46) * reveal;
    const s = 0.18 + w * 0.11;
    fl.halo.scale.set(s, s, 1);
  }

  for (let i = 0; i < giftEntries.length; i++) {
    const ge = giftEntries[i];
    const settleP = THREE.MathUtils.clamp((rawP - 0.25 - i * 0.03) / 0.45, 0, 1);
    const settleEase = 1 - Math.pow(1 - settleP, 3);
    const targetOpen = ge.idx === activeGift ? 1 : 0;
    const targetHover = (ge.idx === effectiveHover && ge.idx !== activeGift) ? 1 : 0;
    ge.openP += (targetOpen - ge.openP) * Math.min(1, dt * 8);
    ge.hoverP += (targetHover - ge.hoverP) * Math.min(1, dt * 11);

    ge.lidPivot.rotation.x = -ge.openP * 0.98;
    ge.grp.position.y = ge.baseY - (1 - settleEase) * 0.16 + ge.hoverP * 0.22 + ge.openP * 0.10;
    const s = (0.85 + 0.15 * settleEase) * (1.0 + ge.hoverP * 0.18 + ge.openP * 0.10);
    ge.grp.scale.setScalar(s);
    ge.rimMat.opacity = 0.24 + ge.hoverP * 0.72 + ge.openP * 0.65;
  }

  updateHoverTooltip();

  if (snowPoints && snowPoints.visible && !prefersReducedMotion) {
    const pos = snowPoints.geometry.attributes.position;
    const spds = snowPoints.geometry.userData.speeds;
    for (let i = 0; i < pos.count; i++) {
      let y = pos.getY(i) - spds[i] * dt;
      let x = pos.getX(i) + Math.sin(t * 0.7 + i) * 0.002;
      if (y < 0.02) y = 7.8;
      pos.setY(i, y);
      pos.setX(i, x);
    }
    pos.needsUpdate = true;
  }

  if (milestoneLevel >= 4 && !prefersReducedMotion && rawP >= 0.95) {
    nextFireworkTimer -= dt;
    if (nextFireworkTimer <= 0) {
      spawnFirework();
      nextFireworkTimer = 1.9 + Math.random() * 1.4;
    }
  }
  for (let i = fireworks.length - 1; i >= 0; i--) {
    const fw = fireworks[i];
    fw.life += dt;
    const pos = fw.pts.geometry.attributes.position;
    for (let k = 0; k < fw.vel.length; k++) {
      fw.vel[k].y -= 1.25 * dt;
      fw.vel[k].multiplyScalar(0.985);
      pos.setXYZ(
        k,
        pos.getX(k) + fw.vel[k].x * dt,
        pos.getY(k) + fw.vel[k].y * dt,
        pos.getZ(k) + fw.vel[k].z * dt
      );
    }
    pos.needsUpdate = true;
    fw.pts.material.opacity = Math.max(0, 1 - fw.life / fw.maxLife);
    if (fw.life >= fw.maxLife) {
      scene.remove(fw.pts);
      fw.pts.geometry.dispose();
      fw.pts.material.dispose();
      fireworks.splice(i, 1);
    }
  }

  controls.update();
  renderer.render(scene, camera);
}

// ---------- Boot ----------
async function boot() {
  setLanguage(lang);
  setTheme(currentTheme, false);
  updateSoundUi();
  initScene();
  bindEvents();
  const loaded = await loadTreeData('./data/tree-data.json');
  hydrateData(loaded.data);
  animate();
}

boot();
