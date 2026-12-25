import type {
  EffectKey,
  GiftItem,
  GiftSize,
  Lang,
  PersonaSummary,
  PosterRatio,
  SnippetMode,
  ThemeKey,
  TreeData,
} from './types';

export const REPO_URL = 'https://github.com/vinocation/yulelog';

export const AI_SNIPPETS: Record<SnippetMode, string> = {
  prompt: `Clone ${REPO_URL} and follow skills/yulelog/SKILL.md:
1. Scan my local projects & 2026 AI histories (Claude Code, Codex, OpenCode, Cindy) via scripts/scan.py --extract-icons.
2. Extract each project's real icon into assets/icons/ (or draw clean minimal SVG emblems if missing).
3. Strip private IPs, emails & paths, show me the gift list to approve, then run npm install && npm run dev to launch my 3D Yulelog tree.`,
  skill: `# Install the built-in Agent Skill (Claude Code / Codex / OpenCode / Antigravity / Cindy)
git clone ${REPO_URL}.git
cp -r yulelog/skills/yulelog ~/.agents/skills/

# Then simply tell your AI:
"Build my 2026 Yulelog tree"`,
};

export interface I18nCopy {
  readonly brandSub: string;
  readonly soundOn: string;
  readonly soundWaiting: string;
  readonly soundOff: string;
  readonly soundTitle: string;
  readonly posterBtn: string;
  readonly po34Title: string;
  readonly po34Sub: string;
  readonly po916Title: string;
  readonly po916Sub: string;
  readonly kicker: (year: number, persona: PersonaSummary, isDemo: boolean) => string;
  readonly headlineHtml: (owner: string, year: number, isDemo: boolean) => string;
  readonly heroDesc: (sessions: number, partners: number, gifts: number, isDemo: boolean) => string;
  readonly statSessions: string;
  readonly statCreations: string;
  readonly statCommits: string;
  readonly sparkLabel: (isDemo: boolean) => string;
  readonly sparkPeak: (month: string, count: number) => string;
  readonly themes: Record<ThemeKey, string>;
  readonly dockLabel: (count: number, isDemo: boolean) => string;
  readonly dockKbdHint: string;
  readonly makeYoursTitle: string;
  readonly previewOpen: string;
  readonly previewClose: string;
  readonly cardPromptTitle: string;
  readonly cardPromptSub: string;
  readonly cardSkillTitle: string;
  readonly cardSkillSub: string;
  readonly copiedShort: string;
  readonly copyBtn: string;
  readonly stageMerry: string;
  readonly fx: Record<EffectKey, string>;
  readonly prevLabel: string;
  readonly nextLabel: string;
  readonly commitsSuffix: (count: number) => string;
  readonly tiers: Record<GiftSize, string>;
  readonly giftMeta: (idx: number, total: number, date: string) => string;
  readonly toastPromptCopied: string;
  readonly toastSkillCopied: string;
  readonly toastCopyFallback: string;
  readonly toastStarPulse: string;
  readonly toastPosterSaved: (ratio: PosterRatio) => string;
  readonly posterStats: (sessions: number, gifts: number, persona: PersonaSummary) => string;
  readonly posterFooter: (year: number, owner: string, handle: string, isDemo: boolean) => string;
}

export const I18N: Record<Lang, I18nCopy> = {
  zh: {
    brandSub: 'Yulelog · Your Log — 圣诞原木，也是你的年度日志',
    soundOn: '八音盒开',
    soundWaiting: '点击奏乐',
    soundOff: '静音',
    soundTitle: '切换圣诞八音盒背景音乐与交互音效',
    posterBtn: '保存海报',
    po34Title: '社媒竖版海报',
    po34Sub: '小红书 · Instagram · Threads · X (1200×1600)',
    po916Title: '全屏竖图封面',
    po916Sub: '抖音 · Stories · Reels (1080×1920)',
    kicker: (year, persona, isDemo) =>
      isDemo
        ? `${year} YULELOG · YOUR LOG · 开源 AGENT SKILL & PROMPT`
        : `${year} YULELOG · YOUR LOG · ${persona.archetypeZh}`,
    headlineHtml: (owner, year, isDemo) =>
      isDemo
        ? `把你这一年的 AI 造物，<br />点亮成<span class="accent-word">一棵光之圣诞树</span>`
        : `${owner} 的 ${year} AI 造物年，<br />点亮成<span class="accent-word">一棵光之圣诞树</span>`,
    heroDesc: (sessions, partners, gifts, isDemo) =>
      isDemo
        ? 'Yulelog 既是冬夜取暖的「圣诞原木」，也是「Your Log」你的年度日志——100% 本地扫描你这一年的 AI 对话与代码作品，3 分钟生成专属 3D 圣诞树与树下图标礼盒。'
        : `Yulelog · Your Log：${sessions} 次 AI 对话横跨 ${partners} 位伙伴，把你的年度日志点亮成树下 ${gifts} 件礼盒。悬停预览，点击即可拆箱。`,
    statSessions: 'AI 对话',
    statCreations: '年度作品',
    statCommits: '代码提交',
    sparkLabel: (isDemo) => (isDemo ? '示例脉动' : '月度脉动'),
    sparkPeak: (month, count) => `${Number(month.slice(5))}月峰值 · ${count}`,
    themes: {
      'rose-quartz': '玫瑰石英',
      'ice-galaxy': '冰川星河',
      'twin-gold': '流金岁寒',
      'emerald-fir': '祖母绿松',
    },
    dockLabel: (count, isDemo) =>
      isDemo ? `树下 ${count} 件示例礼盒 · 点击定位拆箱` : `树下 ${count} 件作品 · 点击定位拆箱`,
    dockKbdHint: '← / → 切换礼物',
    makeYoursTitle: '立即生成你的同款 · Make Yours',
    previewOpen: '预览内容',
    previewClose: '收起预览',
    cardPromptTitle: '复制 AI Prompt',
    cardPromptSub: '发给 Claude / Codex / Cindy',
    cardSkillTitle: '复制 Agent Skill',
    cardSkillSub: '安装一次，随时更新树',
    copiedShort: '已复制',
    copyBtn: '复制',
    stageMerry: 'MERRY CHRISTMAS',
    fx: { snow: '飘雪', lights: '彩灯', halo: '星环', fireworks: '烟花' },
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
    },
  },
  en: {
    brandSub: 'Yulelog · Your Log — Winter Hearth for Your Year in AI',
    soundOn: 'Music On',
    soundWaiting: 'Tap Music',
    soundOff: 'Muted',
    soundTitle: 'Toggle Christmas music-box BGM & chimes',
    posterBtn: 'Save Poster',
    po34Title: 'Social Portrait Poster',
    po34Sub: 'Xiaohongshu · Instagram · Threads · X (1200×1600)',
    po916Title: 'Full-Screen Vertical',
    po916Sub: 'Douyin · Stories · Reels (1080×1920)',
    kicker: (year, persona, isDemo) =>
      isDemo
        ? `${year} YULELOG · YOUR LOG · OPEN AGENT SKILL & PROMPT`
        : `${year} YULELOG · YOUR LOG · ${persona.archetype.toUpperCase()}`,
    headlineHtml: (owner, year, isDemo) =>
      isDemo
        ? `Turn your ${year} AI journey<br />into <span class="accent-word">one living tree</span>`
        : `${owner}'s ${year} AI journey,<br />lit into <span class="accent-word">one living tree</span>`,
    heroDesc: (sessions, partners, gifts, isDemo) =>
      isDemo
        ? 'Yulelog — both the winter hearth log and Your Log. Copy the Prompt or Agent Skill below to scan your local AI histories & builds privately into a 3D tree in 3 minutes.'
        : `Yulelog · Your Log: ${sessions} AI conversations across ${partners} partners, crystallized into ${gifts} icon gift cubes beneath the branches. Hover to preview, click to unwrap.`,
    statSessions: 'AI Sessions',
    statCreations: 'Creations',
    statCommits: 'Commits',
    sparkLabel: (isDemo) => (isDemo ? 'Sample Pulse' : 'Monthly Pulse'),
    sparkPeak: (month, count) => `Peak ${month.slice(5)} · ${count}`,
    themes: {
      'rose-quartz': 'Rose Quartz',
      'ice-galaxy': 'Ice Galaxy',
      'twin-gold': 'Twin Gold',
      'emerald-fir': 'Emerald Fir',
    },
    dockLabel: (count, isDemo) =>
      isDemo
        ? `${count} Sample Creations · Click to Inspect`
        : `${count} Creations Beneath the Tree · Click to Inspect`,
    dockKbdHint: '← / → Cycle Gifts',
    makeYoursTitle: 'Make Yours in 3 Minutes',
    previewOpen: 'Preview',
    previewClose: 'Hide',
    cardPromptTitle: 'Copy AI Prompt',
    cardPromptSub: 'Paste to Claude / Codex',
    cardSkillTitle: 'Copy Agent Skill',
    cardSkillSub: 'Install once, update tree',
    copiedShort: 'Done',
    copyBtn: 'Copy',
    stageMerry: 'MERRY CHRISTMAS',
    fx: { snow: 'Snow', lights: 'Lights', halo: 'Halo', fireworks: 'Fireworks' },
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
    },
  },
};

export function getTreeTitle(treeData: TreeData | null, language: Lang): string {
  if (!treeData) return 'Yulelog';
  if (language === 'zh') {
    return treeData.titleZh ?? `${treeData.owner} 的 ${treeData.year} Yulelog`;
  }
  return treeData.titleEn ?? treeData.title;
}

export type LocalizedGiftField = 'name' | 'tagline' | 'story';

export function getGiftField(
  gift: GiftItem | undefined,
  field: LocalizedGiftField,
  language: Lang,
): string {
  if (!gift) return '';
  switch (field) {
    case 'name':
      return language === 'zh'
        ? (gift.nameZh ?? gift.name ?? gift.nameEn ?? '')
        : (gift.nameEn ?? gift.name ?? gift.nameZh ?? '');
    case 'tagline':
      return language === 'zh'
        ? (gift.taglineZh ?? gift.tagline ?? gift.taglineEn ?? '')
        : (gift.taglineEn ?? gift.tagline ?? gift.taglineZh ?? '');
    case 'story':
      return language === 'zh'
        ? (gift.storyZh ?? gift.story ?? gift.storyEn ?? '')
        : (gift.storyEn ?? gift.story ?? gift.storyZh ?? '');
    default: {
      const _exhaustive: never = field;
      return _exhaustive;
    }
  }
}
