import { parseTreeData, type PersonaSummary, type ToolStat, type TreeData } from './types';

export async function loadTreeData(
  path = './data/tree-data.json',
): Promise<{ readonly data: TreeData; readonly source: 'local' }> {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Failed to load ${path}: HTTP ${res.status}`);
  const raw: unknown = await res.json();
  return { data: parseTreeData(raw), source: 'local' };
}

export function derivePersona(data: TreeData): PersonaSummary {
  const { stats, gifts } = data;
  const totalSessions = stats.totalSessions;
  const totalCommits = stats.totalCommits;
  const lateNights = stats.lateNightSessions;
  const tools = stats.tools;
  const monthly = stats.monthly;

  const peakMonth = monthly.reduce(
    (best, cur) => (cur.sessions > best.sessions ? cur : best),
    { month: `${data.year}-12`, sessions: 0 },
  );
  const peakShare =
    totalSessions > 0 ? Math.round((peakMonth.sessions / totalSessions) * 100) : 0;
  const isDecSprint = peakMonth.month.endsWith('-12') && peakShare >= 30;
  const topTool: ToolStat = tools[0] ?? {
    name: 'AI',
    sessions: totalSessions,
    color: '#E2BC6B',
  };
  const topToolPct =
    totalSessions > 0 ? Math.round((topTool.sessions / totalSessions) * 100) : 100;

  let archetype = 'The Quiet Builder';
  let archetypeZh = '静默造物主';
  let roast = `Turned ${totalSessions} AI conversations into ${gifts.length} real creations — no vaporware, all craft.`;
  let roastZh = `用 ${totalSessions} 次 AI 对话打磨出 ${gifts.length} 件真实作品——不画大饼，只出实货。`;

  if (isDecSprint && gifts.length >= 8) {
    archetype = 'The December Shipper';
    archetypeZh = '十二月造物狂魔';
    roast = `Most devs end the year with 42 half-baked ideas and 5 unused domains. You shipped ${gifts.length} real creations — and ${peakShare}% of your AI energy erupted in December alone.`;
    roastZh = `大多数人年底留下一堆烂尾想法，而你落地了 ${gifts.length} 件真实作品——其中 ${peakShare}% 的 AI 创造力在十二月集中爆发。`;
  } else if (lateNights >= 20) {
    archetype = 'The Midnight Alchemist';
    archetypeZh = '午夜代码炼金师';
    roast = `${lateNights} sessions past midnight. While the city slept, you and ${topTool.name} turned caffeine into ${gifts.length} shipped artifacts.`;
    roastZh = `${lateNights} 次深夜对话。城市沉睡时，你与 ${topTool.name} 一起把灵感炼成了 ${gifts.length} 件作品。`;
  } else if (tools.length >= 4) {
    archetype = 'The Multi-Agent Conductor';
    archetypeZh = '多模型交响指挥家';
    roast = `Orchestrated ${tools.length} distinct AI partners across ${totalSessions} sessions to deliver ${gifts.length} tangible builds.`;
    roastZh = `统筹 ${tools.length} 位 AI 伙伴完成 ${totalSessions} 次对话，交付了 ${gifts.length} 件扎实产物。`;
  }

  return {
    archetype,
    archetypeZh,
    roast,
    roastZh,
    peakMonth: peakMonth.month || `${data.year}-12`,
    peakSessions: peakMonth.sessions,
    peakShare,
    topTool,
    topToolPct,
    badges: [
      `${tools.length} AI Partners`,
      `${peakShare}% Peak in ${peakMonth.month.slice(5)}月`,
      `${totalCommits} Commits`,
      `${lateNights} Midnight Sparks`,
    ],
  };
}

export function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
