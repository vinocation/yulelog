import type * as THREE from 'three';

export type Lang = 'zh' | 'en';
export type ThemeKey = 'rose-quartz' | 'ice-galaxy' | 'twin-gold' | 'emerald-fir';
export type EffectKey = 'snow' | 'lights' | 'halo' | 'fireworks';
export type GiftSize = 'large' | 'medium' | 'small';
export type PosterRatio = '3:4' | '9:16';
export type SnippetMode = 'prompt' | 'skill';

export type EffectsState = Record<EffectKey, boolean>;

export type PickResult =
  | { readonly kind: 'none' }
  | { readonly kind: 'topper' }
  | { readonly kind: 'gift'; readonly idx: number };

export interface ToolStat {
  readonly name: string;
  readonly sessions: number;
  readonly color: string;
}

export interface MonthlyStat {
  readonly month: string;
  readonly sessions: number;
}

export interface TreeStats {
  readonly totalSessions: number;
  readonly activeMonths: number;
  readonly lateNightSessions: number;
  readonly totalCommits: number;
  readonly peakWindow?: string;
  readonly tools: readonly ToolStat[];
  readonly monthly: readonly MonthlyStat[];
}

export interface GiftItem {
  readonly id: string;
  readonly name: string;
  readonly nameZh?: string;
  readonly nameEn?: string;
  readonly tagline: string;
  readonly taglineZh?: string;
  readonly taglineEn?: string;
  readonly story: string;
  readonly storyZh?: string;
  readonly storyEn?: string;
  readonly size: GiftSize;
  readonly date: string;
  readonly commits: number;
  readonly tags: readonly string[];
  readonly url: string;
  readonly wrapColor?: string;
  readonly ribbonColor?: string;
  readonly icon?: string;
}

export interface TreeData {
  readonly schemaVersion: string;
  readonly isDemo: boolean;
  readonly title: string;
  readonly titleZh?: string;
  readonly titleEn?: string;
  readonly owner: string;
  readonly socialHandle: string;
  readonly year: number;
  readonly date: string;
  readonly subtitle: string;
  readonly subtitleZh?: string;
  readonly stats: TreeStats;
  readonly gifts: readonly GiftItem[];
}

export interface PersonaSummary {
  readonly archetype: string;
  readonly archetypeZh: string;
  readonly roast: string;
  readonly roastZh: string;
  readonly peakMonth: string;
  readonly peakSessions: number;
  readonly peakShare: number;
  readonly topTool: ToolStat;
  readonly topToolPct: number;
  readonly badges: readonly string[];
}

export interface AudioStateSnapshot {
  readonly enabled: boolean;
  readonly isPlaying: boolean;
  readonly waitingGesture: boolean;
}

export interface ThemeGiftPalette {
  readonly wraps: readonly [string, ...string[]];
  readonly ribbons: readonly [string, ...string[]];
  readonly iconBg: string;
  readonly iconPrimary: string;
  readonly iconSecondary: string;
  readonly iconHighlight: string;
}

export interface ThemeFaviconPalette {
  readonly bg: string;
  readonly accent: string;
  readonly tip: string;
  readonly deep: string;
}

export interface ThemeConfig {
  readonly bottom: THREE.Color;
  readonly mid: THREE.Color;
  readonly top: THREE.Color;
  readonly leafBase: THREE.Color;
  readonly leafEmissive: THREE.Color;
  readonly glint: THREE.Color;
  readonly frost: THREE.Color;
  readonly ribbon: THREE.Color;
  readonly baubleA: THREE.Color;
  readonly baubleB: THREE.Color;
  readonly bokeh: THREE.Color;
  readonly floor: THREE.Color;
  readonly halo: THREE.Color;
  readonly core: THREE.Color;
  readonly posterBg: readonly [string, string];
  readonly accentHex: string;
  readonly accentStrongHex: string;
  readonly favicon: ThemeFaviconPalette;
  readonly giftPalette: ThemeGiftPalette;
}

export function isThemeKey(value: string | undefined): value is ThemeKey {
  return (
    value === 'rose-quartz' ||
    value === 'ice-galaxy' ||
    value === 'twin-gold' ||
    value === 'emerald-fir'
  );
}

export function isEffectKey(value: string | undefined): value is EffectKey {
  return value === 'snow' || value === 'lights' || value === 'halo' || value === 'fireworks';
}

export function isLang(value: string | undefined): value is Lang {
  return value === 'zh' || value === 'en';
}

export function isPosterRatio(value: string | undefined): value is PosterRatio {
  return value === '3:4' || value === '9:16';
}

export function isSnippetMode(value: string | undefined): value is SnippetMode {
  return value === 'prompt' || value === 'skill';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function asOptionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function parseGiftSize(value: unknown): GiftSize {
  if (value === 'large' || value === 'medium' || value === 'small') return value;
  return 'medium';
}

/**
 * Runtime boundary parser: validates untrusted JSON once at load time into typed `TreeData`.
 */
export function parseTreeData(raw: unknown): TreeData {
  if (!isRecord(raw)) {
    throw new Error('Invalid tree-data.json: expected a JSON object.');
  }

  const rawStats = isRecord(raw.stats) ? raw.stats : {};
  const rawTools = Array.isArray(rawStats.tools) ? rawStats.tools : [];
  const rawMonthly = Array.isArray(rawStats.monthly) ? rawStats.monthly : [];
  const rawGifts = Array.isArray(raw.gifts) ? raw.gifts : [];

  const tools: ToolStat[] = rawTools
    .filter(isRecord)
    .map((t) => ({
      name: asString(t.name, 'AI'),
      sessions: asNumber(t.sessions, 0),
      color: asString(t.color, '#E2BC6B'),
    }));

  const monthly: MonthlyStat[] = rawMonthly
    .filter(isRecord)
    .map((m) => ({
      month: asString(m.month, ''),
      sessions: asNumber(m.sessions, 0),
    }))
    .filter((m) => m.month.length > 0);

  const gifts: GiftItem[] = rawGifts
    .filter(isRecord)
    .map((g, index) => ({
      id: asString(g.id, `gift-${index + 1}`),
      name: asString(g.name, `Project ${index + 1}`),
      nameZh: asOptionalString(g.nameZh),
      nameEn: asOptionalString(g.nameEn),
      tagline: asString(g.tagline, ''),
      taglineZh: asOptionalString(g.taglineZh),
      taglineEn: asOptionalString(g.taglineEn),
      story: asString(g.story, asString(g.tagline, '')),
      storyZh: asOptionalString(g.storyZh),
      storyEn: asOptionalString(g.storyEn),
      size: parseGiftSize(g.size),
      date: asString(g.date, ''),
      commits: asNumber(g.commits, 0),
      tags: Array.isArray(g.tags) ? g.tags.filter((t): t is string => typeof t === 'string') : [],
      url: asString(g.url, ''),
      wrapColor: asOptionalString(g.wrapColor),
      ribbonColor: asOptionalString(g.ribbonColor),
      icon: asOptionalString(g.icon),
    }));

  const year = asNumber(raw.year, 2026);
  const owner = asString(raw.owner, '2026');

  return {
    schemaVersion: asString(raw.schemaVersion, '1.1'),
    isDemo: Boolean(raw.isDemo),
    title: asString(raw.title, `${owner}'s ${year} Yulelog`),
    titleZh: asOptionalString(raw.titleZh),
    titleEn: asOptionalString(raw.titleEn),
    owner,
    socialHandle: asString(raw.socialHandle, ''),
    year,
    date: asString(raw.date, `${year}-12-25`),
    subtitle: asString(raw.subtitle, ''),
    subtitleZh: asOptionalString(raw.subtitleZh),
    stats: {
      totalSessions: asNumber(rawStats.totalSessions, 0),
      activeMonths: asNumber(rawStats.activeMonths, monthly.length),
      lateNightSessions: asNumber(rawStats.lateNightSessions, 0),
      totalCommits: asNumber(rawStats.totalCommits, 0),
      peakWindow: asOptionalString(rawStats.peakWindow),
      tools,
      monthly,
    },
    gifts,
  };
}
