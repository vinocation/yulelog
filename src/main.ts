import './flagship.css';
import { MusicBoxAudio } from './audio';
import { AI_SNIPPETS, getGiftField, getTreeTitle, I18N } from './i18n';
import { derivePersona, loadTreeData } from './persona';
import type { YulelogScene } from './scene';
import { getGiftThemeColors, getThemedIconSrc, updateDynamicFavicon } from './themes';
import {
  isEffectKey,
  isLang,
  isPosterRatio,
  isSnippetMode,
  isThemeKey,
  type EffectKey,
  type EffectsState,
  type GiftItem,
  type Lang,
  type MonthlyStat,
  type PosterRatio,
  type SnippetMode,
  type ThemeKey,
  type TreeData,
} from './types';

function detectInitialLang(): Lang {
  try {
    const saved = localStorage.getItem('ai-tree-lang');
    if (saved === 'zh' || saved === 'en') return saved;
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return (navigator.language || '').toLowerCase().startsWith('zh') ? 'zh' : 'en';
}

function setText(id: string, value: string): void {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const audio = new MusicBoxAudio();
let lastFrameMs = 0;
let elapsedSec = 0;

let lang: Lang = detectInitialLang();
let data: TreeData | null = null;
let currentTheme: ThemeKey = 'twin-gold';
const effects: EffectsState = { snow: true, lights: true, halo: true, fireworks: true };
let activeGift = -1;
let hoveredGift = -1;
let dockHoveredGift = -1;
let hoveredTopper = false;
let pointerDown = { x: 0, y: 0 };
let previewMode: SnippetMode = 'prompt';
const mouseNorm = { x: 0, y: 0 };
let rafId = 0;

const hostEl = document.getElementById('canvas-host');
const heroRightEl = document.getElementById('hero-right');
const toastEl = document.getElementById('toast');
const giftModalEl = document.getElementById('gift-modal');
const giftCardEl = document.getElementById('gift-card');
const hoverTipEl = document.getElementById('hover-tip');

const copyTimers = new WeakMap<HTMLElement, number>();
let toastTimer: number | undefined;
let sceneCtrl: YulelogScene | null = null;

function toast(msg: string): void {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove('show'), 2400);
}

function updateSoundUi(): void {
  const btn = document.getElementById('btn-sound');
  const eq = document.getElementById('sound-eq');
  const offIcon = document.getElementById('sound-icon-off');
  const label = document.getElementById('sound-label');
  if (!btn || !label) return;
  const tr = I18N[lang];

  let state: 'playing' | 'waiting' | 'muted' = 'muted';
  if (audio.enabled) {
    state = audio.isPlaying ? 'playing' : 'waiting';
  }
  btn.dataset.audioState = state;
  btn.setAttribute('aria-pressed', String(audio.enabled));
  if (eq) eq.hidden = !audio.enabled;
  if (offIcon) offIcon.hidden = audio.enabled;
  label.textContent =
    state === 'playing' ? tr.soundOn : state === 'waiting' ? tr.soundWaiting : tr.soundOff;
}

function syncDockState(): void {
  const effectiveHover = hoveredGift >= 0 ? hoveredGift : dockHoveredGift;
  document.querySelectorAll<HTMLButtonElement>('.dock-item').forEach((btn) => {
    const idx = Number(btn.dataset.idx);
    btn.classList.toggle('is-active', idx === activeGift);
    btn.classList.toggle('is-hovered', idx === effectiveHover && idx !== activeGift);
    btn.setAttribute('aria-current', idx === activeGift ? 'true' : 'false');
  });
}

function renderGiftCardContent(idx: number): void {
  const g = data?.gifts[idx] ?? sceneCtrl?.getGiftData(idx);
  if (!g || !giftCardEl) return;
  const tr = I18N[lang];
  const { wrap: wrapCol, ribbon: ribCol } = getGiftThemeColors(idx, currentTheme);

  giftCardEl.style.setProperty('--gift-ribbon', ribCol);
  const ribbonEl = document.getElementById('gc-ribbon');
  if (ribbonEl) ribbonEl.style.background = `linear-gradient(90deg, ${wrapCol}, ${ribCol})`;

  const auraEl = document.getElementById('gc-aura');
  if (auraEl) {
    auraEl.style.background = `radial-gradient(circle, ${ribCol}44 0%, transparent 72%)`;
  }
  const iconFrame = document.getElementById('gc-icon-frame');
  if (iconFrame) iconFrame.style.borderColor = `${ribCol}77`;

  const total = data?.gifts.length ?? sceneCtrl?.giftCount ?? 0;
  setText(
    'gc-index-pill',
    `${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`,
  );

  const datePill = document.getElementById('gc-date-pill');
  if (datePill) {
    datePill.textContent = g.date;
    datePill.hidden = !g.date;
  }

  const commitsPill = document.getElementById('gc-commits-pill');
  if (commitsPill) {
    if (g.commits > 0) {
      commitsPill.textContent = tr.commitsSuffix(g.commits);
      commitsPill.hidden = false;
    } else {
      commitsPill.hidden = true;
    }
  }

  setText('gc-tier', tr.tiers[g.size]);

  const iconEl = document.getElementById('gc-icon');
  if (iconEl instanceof HTMLImageElement) {
    const iconSrc = getThemedIconSrc(g, currentTheme);
    if (iconSrc) {
      iconEl.src = iconSrc;
      iconEl.style.display = 'block';
    } else {
      iconEl.style.display = 'none';
    }
  }

  setText('gc-name', getGiftField(g, 'name', lang));
  setText('gc-tagline', getGiftField(g, 'tagline', lang));
  setText('gc-story', getGiftField(g, 'story', lang));

  const tagsEl = document.getElementById('gc-tags');
  if (tagsEl) {
    tagsEl.innerHTML = '';
    for (const tag of g.tags.slice(0, 4)) {
      const span = document.createElement('span');
      span.className = 'gc-tag';
      span.textContent = tag;
      tagsEl.appendChild(span);
    }
  }

  const linkEl = document.getElementById('gc-link');
  if (linkEl instanceof HTMLAnchorElement) {
    linkEl.style.display = g.url ? 'inline-flex' : 'none';
    if (g.url) linkEl.href = g.url;
  }
}

function openGift(idx: number, faceCamera = false): void {
  const g = data?.gifts[idx] ?? sceneCtrl?.getGiftData(idx);
  if (!g || !giftModalEl || !giftCardEl) return;
  const wasOpen = giftModalEl.classList.contains('is-open');
  activeGift = idx;

  if (faceCamera) sceneCtrl?.rotateToGift(idx);

  audio.playUnwrapChord();
  sceneCtrl?.spawnGiftBurst(idx, currentTheme);
  renderGiftCardContent(idx);
  syncDockState();

  if (hoverTipEl) {
    hoverTipEl.classList.remove('is-visible');
    hoverTipEl.setAttribute('aria-hidden', 'true');
  }

  if (wasOpen) {
    giftCardEl.classList.remove('is-switching');
    void giftCardEl.offsetWidth;
    giftCardEl.classList.add('is-switching');
    return;
  }

  const { dx, dy } = sceneCtrl?.getGiftScreenOrigin(idx) ?? { dx: 0, dy: 140 };
  giftCardEl.style.setProperty('--origin-x', `${dx}px`);
  giftCardEl.style.setProperty('--origin-y', `${dy}px`);
  void giftCardEl.offsetWidth;
  giftModalEl.setAttribute('aria-hidden', 'false');
  giftModalEl.classList.add('is-open');
}

function closeGift(): void {
  if (!giftModalEl || !giftCardEl) return;
  if (activeGift >= 0 && sceneCtrl) {
    const { dx, dy } = sceneCtrl.getGiftScreenOrigin(activeGift);
    giftCardEl.style.setProperty('--origin-x', `${dx}px`);
    giftCardEl.style.setProperty('--origin-y', `${dy}px`);
  }
  activeGift = -1;
  sceneCtrl?.clearTargetRotation();
  giftModalEl.classList.remove('is-open');
  giftModalEl.setAttribute('aria-hidden', 'true');
  syncDockState();
}

function applyEffectsUi(): void {
  sceneCtrl?.applyEffects(effects);
  document.querySelectorAll<HTMLButtonElement>('.fx-pill').forEach((btn) => {
    const key = btn.dataset.effect;
    if (!isEffectKey(key)) return;
    const on = effects[key];
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
  });
}

function toggleEffect(key: EffectKey, playAudio = true): void {
  effects[key] = !effects[key];
  applyEffectsUi();
  if (playAudio) {
    if (key === 'fireworks' && effects.fireworks) {
      sceneCtrl?.spawnFirework();
      audio.playSparkleCascade();
    } else {
      audio.playChime();
    }
  }
}

function setTheme(themeKey: ThemeKey, playAudio = true): void {
  currentTheme = themeKey;
  document.body.dataset.theme = themeKey;
  updateDynamicFavicon(themeKey);

  document.querySelectorAll<HTMLButtonElement>('.theme-pill').forEach((btn) => {
    const active = btn.dataset.theme === themeKey;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  sceneCtrl?.applyTheme(themeKey);

  if (data) {
    const gifts = data.gifts;
    document.querySelectorAll<HTMLButtonElement>('.dock-item').forEach((btn, idx) => {
      const g = gifts[idx];
      const img = btn.querySelector('img');
      if (g && img) img.src = getThemedIconSrc(g, themeKey);
    });
  }

  if (activeGift >= 0) renderGiftCardContent(activeGift);
  if (playAudio) audio.playChime();
}

function applyTranslations(): void {
  const tr = I18N[lang];
  const isDemo = Boolean(data?.isDemo);

  setText('brand-sub', tr.brandSub);
  const soundBtn = document.getElementById('btn-sound');
  if (soundBtn) soundBtn.title = tr.soundTitle;
  updateSoundUi();

  setText('poster-label', tr.posterBtn);
  setText('po-34-title', tr.po34Title);
  setText('po-34-sub', tr.po34Sub);
  setText('po-916-title', tr.po916Title);
  setText('po-916-sub', tr.po916Sub);

  setText('stat-sessions-label', tr.statSessions);
  setText('stat-creations-label', tr.statCreations);
  setText('stat-commits-label', tr.statCommits);
  setText('spark-label', tr.sparkLabel(isDemo));

  document.querySelectorAll<HTMLElement>('[data-i18n-theme]').forEach((el) => {
    const key = el.dataset.i18nTheme;
    if (isThemeKey(key)) el.textContent = tr.themes[key];
  });

  setText('dock-kbd-hint', tr.dockKbdHint);
  setText('make-yours-title', tr.makeYoursTitle);
  const previewBtn = document.getElementById('btn-preview-ai');
  const previewOpen = previewBtn?.getAttribute('aria-expanded') === 'true';
  setText('preview-toggle-label', previewOpen ? tr.previewClose : tr.previewOpen);
  setText('card-prompt-title', tr.cardPromptTitle);
  setText('card-prompt-sub', tr.cardPromptSub);
  setText('card-skill-title', tr.cardSkillTitle);
  setText('card-skill-sub', tr.cardSkillSub);
  setText('ap-copy-btn', tr.copyBtn);

  setText('gc-prev-label', tr.prevLabel);
  setText('gc-next-label', tr.nextLabel);
  document.querySelectorAll<HTMLElement>('[data-i18n-fx]').forEach((el) => {
    const key = el.dataset.i18nFx;
    if (isEffectKey(key)) el.textContent = tr.fx[key];
  });

  if (data) {
    const persona = derivePersona(data);
    const { stats, gifts, owner, year } = data;
    document.title = getTreeTitle(data, lang);

    setText('hero-kicker', tr.kicker(year, persona, isDemo));
    const headlineEl = document.getElementById('hero-headline');
    if (headlineEl) headlineEl.innerHTML = tr.headlineHtml(owner, year, isDemo);
    setText('hero-desc', tr.heroDesc(stats.totalSessions, stats.tools.length, gifts.length, isDemo));
    setText('spark-peak', tr.sparkPeak(persona.peakMonth, persona.peakSessions));
    setText('dock-label', tr.dockLabel(gifts.length, isDemo));

    document.querySelectorAll<HTMLButtonElement>('.dock-item').forEach((btn, idx) => {
      const g = gifts[idx];
      if (!g) return;
      const nm = getGiftField(g, 'name', lang);
      btn.title = `${nm} — ${getGiftField(g, 'tagline', lang)}`;
      btn.setAttribute('aria-label', nm);
    });
    if (activeGift >= 0) renderGiftCardContent(activeGift);
  }
}

function setLanguage(nextLang: Lang): void {
  lang = nextLang;
  document.body.dataset.lang = lang;
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  try {
    localStorage.setItem('ai-tree-lang', lang);
  } catch {
    // Ignore storage errors
  }

  document.querySelectorAll<HTMLButtonElement>('.lang-btn').forEach((b) => {
    const active = b.dataset.lang === lang;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-pressed', String(active));
  });

  applyTranslations();
}

function renderMonthlySparkline(monthly: readonly MonthlyStat[]): void {
  const svg = document.getElementById('monthly-sparkline');
  if (!svg) return;
  if (monthly.length === 0) {
    svg.innerHTML = '';
    return;
  }

  const W = 148;
  const H = 34;
  const padX = 4;
  const padY = 5;
  const maxVal = Math.max(1, ...monthly.map((m) => m.sessions));

  const pts = monthly.map((m, i) => {
    const x = padX + (i / Math.max(1, monthly.length - 1)) * (W - padX * 2);
    const y = H - padY - (m.sessions / maxVal) * (H - padY * 2);
    return { x, y, val: m.sessions };
  });

  const first = pts[0];
  const last = pts[pts.length - 1];
  if (!first || !last) return;

  const linePath = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L${last.x.toFixed(1)},${H} L${first.x.toFixed(1)},${H} Z`;
  const peak = pts.reduce((a, b) => (b.val > a.val ? b : a), first);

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

function renderGiftDock(gifts: readonly GiftItem[]): void {
  const dockEl = document.getElementById('gift-dock');
  if (!dockEl) return;
  dockEl.innerHTML = '';

  gifts.forEach((g, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dock-item';
    btn.dataset.idx = String(idx);
    btn.setAttribute('role', 'listitem');
    const nm = getGiftField(g, 'name', lang);
    btn.title = `${nm} — ${getGiftField(g, 'tagline', lang)}`;
    btn.setAttribute('aria-label', nm);

    const iconSrc = getThemedIconSrc(g, currentTheme);
    if (iconSrc) {
      const img = document.createElement('img');
      img.src = iconSrc;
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

function updateHoverTooltip(): void {
  if (!hoverTipEl || !sceneCtrl) return;
  const effectiveHover = hoveredGift >= 0 ? hoveredGift : dockHoveredGift;
  const g = effectiveHover >= 0 ? sceneCtrl.getGiftData(effectiveHover) : undefined;
  if (!g || effectiveHover === activeGift) {
    hoverTipEl.classList.remove('is-visible');
    hoverTipEl.setAttribute('aria-hidden', 'true');
    return;
  }

  const cacheKey = `${effectiveHover}:${lang}:${currentTheme}`;
  if (hoverTipEl.dataset.key !== cacheKey) {
    hoverTipEl.dataset.key = cacheKey;
    const displayName = getGiftField(g, 'name', lang);
    const displayTagline = getGiftField(g, 'tagline', lang);
    const iconSrc = getThemedIconSrc(g, currentTheme);

    hoverTipEl.innerHTML = '';
    if (iconSrc) {
      const img = document.createElement('img');
      img.className = 'ht-icon';
      img.src = iconSrc;
      img.alt = '';
      hoverTipEl.appendChild(img);
    } else {
      const mono = document.createElement('span');
      mono.className = 'ht-mono';
      mono.textContent = (displayName || 'AI').slice(0, 2);
      hoverTipEl.appendChild(mono);
    }

    const body = document.createElement('div');
    body.className = 'ht-body';
    const top = document.createElement('div');
    top.className = 'ht-top';
    const strong = document.createElement('strong');
    strong.textContent = displayName;
    const dateSpan = document.createElement('span');
    dateSpan.textContent = g.date;
    top.append(strong, dateSpan);

    const sub = document.createElement('div');
    sub.className = 'ht-sub';
    sub.textContent = displayTagline;

    body.append(top, sub);
    hoverTipEl.appendChild(body);
  }

  const pos = sceneCtrl.getGiftTooltipPos(effectiveHover);
  if (!pos) return;
  hoverTipEl.style.left = `${pos.x}px`;
  hoverTipEl.style.top = `${pos.y}px`;
  hoverTipEl.classList.add('is-visible');
  hoverTipEl.setAttribute('aria-hidden', 'false');
}

function closePosterMenu(): void {
  const menu = document.getElementById('poster-menu');
  const btn = document.getElementById('btn-poster');
  if (!menu || !btn) return;
  menu.hidden = true;
  menu.setAttribute('aria-hidden', 'true');
  btn.setAttribute('aria-expanded', 'false');
}

function togglePosterMenu(): void {
  const menu = document.getElementById('poster-menu');
  const btn = document.getElementById('btn-poster');
  if (!menu || !btn) return;
  const willOpen = menu.hidden;
  menu.hidden = !willOpen;
  menu.setAttribute('aria-hidden', String(!willOpen));
  btn.setAttribute('aria-expanded', String(willOpen));
}

function renderPreviewCode(): void {
  const el = document.getElementById('ai-preview-code');
  if (el) el.textContent = AI_SNIPPETS[previewMode];
  document.querySelectorAll<HTMLButtonElement>('.ap-tab').forEach((t) => {
    const active = t.dataset.preview === previewMode;
    t.classList.toggle('is-active', active);
    t.setAttribute('aria-selected', String(active));
  });
}

function setPreviewPopover(open: boolean): void {
  const modal = document.getElementById('ai-preview-modal');
  const btn = document.getElementById('btn-preview-ai');
  const lbl = document.getElementById('preview-toggle-label');
  if (!modal || !btn || !lbl) return;
  modal.hidden = !open;
  modal.setAttribute('aria-hidden', String(!open));
  btn.setAttribute('aria-expanded', String(open));
  lbl.textContent = open ? I18N[lang].previewClose : I18N[lang].previewOpen;
  if (open) renderPreviewCode();
}

async function copyAiSnippet(mode: SnippetMode, cardEl: HTMLElement | null = null): Promise<void> {
  const tr = I18N[lang];
  try {
    await navigator.clipboard.writeText(AI_SNIPPETS[mode]);
    audio.playChime();
    toast(mode === 'skill' ? tr.toastSkillCopied : tr.toastPromptCopied);
    if (cardEl) {
      const chip = cardEl.querySelector<HTMLElement>('.ac-chip');
      if (chip && !chip.dataset.defaultText) chip.dataset.defaultText = chip.textContent ?? '';
      window.clearTimeout(copyTimers.get(cardEl));
      cardEl.classList.add('is-copied');
      if (chip) chip.textContent = `✓ ${tr.copiedShort}`;
      const timerId = window.setTimeout(() => {
        cardEl.classList.remove('is-copied');
        if (chip && chip.dataset.defaultText) chip.textContent = chip.dataset.defaultText;
      }, 1700);
      copyTimers.set(cardEl, timerId);
    }
  } catch {
    setPreviewPopover(true);
    previewMode = mode;
    renderPreviewCode();
    toast(tr.toastCopyFallback);
  }
}

async function handleExportPoster(ratio: PosterRatio): Promise<void> {
  if (!data || !sceneCtrl) return;
  closePosterMenu();
  const { exportSocialPoster } = await import('./poster');
  const canvas = sceneCtrl.captureReadyCanvas();
  await exportSocialPoster({
    data,
    sourceCanvas: canvas,
    ratio,
    themeKey: currentTheme,
    lang,
  });
  audio.playSparkleCascade();
  toast(I18N[lang].toastPosterSaved(ratio));
}

function triggerStarPulse(): void {
  sceneCtrl?.triggerStarPulse();
  audio.playSparkleCascade();
  toast(I18N[lang].toastStarPulse);
}

function hydrateData(treeData: TreeData): void {
  data = treeData;
  const { stats, gifts } = data;

  setText('stat-sessions', String(stats.totalSessions));
  setText('stat-creations', String(gifts.length));
  setText('stat-commits', String(stats.totalCommits));

  renderMonthlySparkline(stats.monthly);
  renderGiftDock(gifts);

  const pStrip = document.getElementById('partner-strip');
  if (pStrip) {
    pStrip.innerHTML = '';
    for (const t of stats.tools) {
      const chip = document.createElement('span');
      chip.className = 'p-chip';
      const dot = document.createElement('span');
      dot.className = 'p-dot';
      dot.style.background = t.color;
      dot.style.boxShadow = `0 0 8px ${t.color}`;
      chip.append(dot, document.createTextNode(`${t.name} ${t.sessions}`));
      pStrip.appendChild(chip);
    }
  }

  sceneCtrl?.buildLivingPineTree(data, effects);
  applyEffectsUi();
  applyTranslations();
}

function animate(now = performance.now()): void {
  rafId = window.requestAnimationFrame(animate);
  const dt = lastFrameMs > 0 ? Math.min((now - lastFrameMs) / 1000, 0.05) : 0.016;
  lastFrameMs = now;
  elapsedSec += dt;
  const effectiveHover = hoveredGift >= 0 ? hoveredGift : dockHoveredGift;

  sceneCtrl?.step({
    dt,
    elapsed: elapsedSec,
    hidden: document.hidden,
    activeGift,
    effectiveHover,
    hoveredTopper,
    mouseNorm,
    effects,
  });

  updateHoverTooltip();
}

function bindDomEvents(): void {
  window.addEventListener('resize', () => sceneCtrl?.applyCameraFraming());

  document.addEventListener('visibilitychange', () => {
    audio.handleVisibilityChange(document.hidden);
    if (document.hidden) {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    } else if (!rafId && sceneCtrl) {
      lastFrameMs = performance.now();
      animate(lastFrameMs);
    }
  });

  window.addEventListener('pointermove', (e) => {
    mouseNorm.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    mouseNorm.y = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
  });

  document.querySelectorAll<HTMLButtonElement>('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (isLang(btn.dataset.lang)) {
        setLanguage(btn.dataset.lang);
        audio.playChime();
      }
    });
  });

  document.querySelectorAll<HTMLButtonElement>('.theme-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (isThemeKey(btn.dataset.theme)) setTheme(btn.dataset.theme, true);
    });
  });

  document.querySelectorAll<HTMLButtonElement>('.fx-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (isEffectKey(btn.dataset.effect)) toggleEffect(btn.dataset.effect, true);
    });
  });

  document.getElementById('btn-sound')?.addEventListener('click', () => {
    audio.toggle();
    updateSoundUi();
  });

  document.getElementById('btn-poster')?.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePosterMenu();
  });
  document.querySelectorAll<HTMLButtonElement>('.poster-opt').forEach((opt) => {
    opt.addEventListener('click', () => {
      if (isPosterRatio(opt.dataset.ratio)) {
        void handleExportPoster(opt.dataset.ratio);
      }
    });
  });

  document.querySelectorAll<HTMLButtonElement>('.action-card').forEach((card) => {
    card.addEventListener('click', () => {
      if (isSnippetMode(card.dataset.copy)) {
        void copyAiSnippet(card.dataset.copy, card);
      }
    });
  });

  document.getElementById('btn-preview-ai')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const modal = document.getElementById('ai-preview-modal');
    if (modal) setPreviewPopover(modal.hidden);
  });
  document.getElementById('ap-close-btn')?.addEventListener('click', () => setPreviewPopover(false));
  document
    .getElementById('ai-preview-backdrop')
    ?.addEventListener('click', () => setPreviewPopover(false));
  document.getElementById('gift-modal-backdrop')?.addEventListener('click', closeGift);

  document.querySelectorAll<HTMLButtonElement>('.ap-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      if (isSnippetMode(tab.dataset.preview)) {
        previewMode = tab.dataset.preview;
        renderPreviewCode();
      }
    });
  });
  document
    .getElementById('ap-copy-btn')
    ?.addEventListener('click', () => void copyAiSnippet(previewMode));

  document.addEventListener('click', (e) => {
    const posterWrap = document.querySelector('.poster-menu-wrap');
    if (posterWrap && e.target instanceof Node && !posterWrap.contains(e.target)) {
      closePosterMenu();
    }
  });

  // Private Poster Export Toggle (hidden by default; unlock via ?poster=1 or Shift+P)
  const posterWrapEl = document.getElementById('poster-menu-wrap');
  const params = new URLSearchParams(window.location.search);
  if (posterWrapEl && params.get('poster') === '1') {
    posterWrapEl.hidden = false;
  }

  document.getElementById('gc-close')?.addEventListener('click', closeGift);
  document.getElementById('gc-prev')?.addEventListener('click', () => {
    const count = data?.gifts.length ?? sceneCtrl?.giftCount ?? 0;
    if (!count) return;
    openGift((activeGift - 1 + count) % count, true);
  });
  document.getElementById('gc-next')?.addEventListener('click', () => {
    const count = data?.gifts.length ?? sceneCtrl?.giftCount ?? 0;
    if (!count) return;
    openGift((activeGift + 1) % count, true);
  });

  window.addEventListener('keydown', (e) => {
    if (
      e.shiftKey &&
      (e.key === 'P' || e.key === 'p') &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.altKey
    ) {
      if (posterWrapEl) {
        posterWrapEl.hidden = !posterWrapEl.hidden;
        if (!posterWrapEl.hidden) togglePosterMenu();
      }
      return;
    }
    const count = data?.gifts.length ?? sceneCtrl?.giftCount ?? 0;
    if (e.key === 'Escape') {
      closePosterMenu();
      setPreviewPopover(false);
      closeGift();
    } else if (activeGift >= 0 && count > 0) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        openGift((activeGift - 1 + count) % count, true);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        openGift((activeGift + 1) % count, true);
      }
    }
  });
}

function bindSceneEvents(scene: YulelogScene): void {
  scene.domElement.addEventListener('pointermove', (e) => {
    const hit = scene.pickAtPointer(e.clientX, e.clientY);
    const nextHover = hit.kind === 'gift' ? hit.idx : -1;
    const nextTopper = hit.kind === 'topper';

    if (nextHover !== hoveredGift) {
      if (nextHover >= 0) audio.playChime();
      hoveredGift = nextHover;
      syncDockState();
    }
    hoveredTopper = nextTopper;
    scene.domElement.style.cursor = hoveredGift >= 0 || hoveredTopper ? 'pointer' : 'grab';
  });

  scene.domElement.addEventListener('pointerleave', () => {
    hoveredTopper = false;
    if (hoveredGift !== -1) {
      hoveredGift = -1;
      syncDockState();
    }
  });

  scene.domElement.addEventListener('pointerdown', (e) => {
    pointerDown = { x: e.clientX, y: e.clientY };
    scene.clearTargetRotation();
  });

  scene.domElement.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - pointerDown.x, e.clientY - pointerDown.y) > 10) return;
    const hit = scene.pickAtPointer(e.clientX, e.clientY);
    switch (hit.kind) {
      case 'gift':
        openGift(hit.idx, false);
        break;
      case 'topper':
        triggerStarPulse();
        break;
      case 'none':
        if (activeGift >= 0) closeGift();
        break;
      default: {
        const _exhaustive: never = hit;
        return _exhaustive;
      }
    }
  });
}

async function boot(): Promise<void> {
  if (!hostEl) return;

  // Start fetching tree data & 3D WebGL bundle in parallel immediately
  const preloadHref = document.getElementById('preload-tree-data')?.getAttribute('href');
  const dataPromise = loadTreeData(preloadHref || './data/tree-data.json');
  const sceneModPromise = import('./scene');

  audio.onStateChange = updateSoundUi;
  setLanguage(lang);
  setTheme(currentTheme, false);
  audio.startBgm();
  updateSoundUi();
  bindDomEvents();

  // Hydrate UI as soon as lightweight JSON arrives (no waiting on Three.js)
  const loaded = await dataPromise;
  hydrateData(loaded.data);

  // Mount & ignite 3D tree once Three.js + scene chunk finishes streaming
  const { YulelogScene } = await sceneModPromise;
  sceneCtrl = new YulelogScene({
    hostEl,
    heroRightEl,
    prefersReducedMotion,
  });
  sceneCtrl.applyTheme(currentTheme);
  bindSceneEvents(sceneCtrl);
  sceneCtrl.buildLivingPineTree(loaded.data, effects);
  applyEffectsUi();

  lastFrameMs = performance.now();
  animate(lastFrameMs);
}

void boot();
