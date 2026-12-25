/**
 * Shared engine for Yulelog:
 * - Local tree-data.json loader
 * - Bilingual AI Archetype / Persona analyzer
 * - Pure Web Audio crystalline music-box synthesizer (zero external audio files)
 */

export async function loadTreeData(path = './data/tree-data.json') {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return { data: await res.json(), source: 'local' };
}

// ---------- AI Persona / Archetype Engine ----------
export function derivePersona(data) {
  const stats = data.stats || {};
  const totalSessions = stats.totalSessions || 0;
  const totalCommits = stats.totalCommits || 0;
  const lateNights = stats.lateNightSessions || 0;
  const tools = stats.tools || [];
  const monthly = stats.monthly || [];
  const gifts = data.gifts || [];

  const peakMonth = monthly.reduce(
    (best, cur) => ((cur.sessions || 0) > (best.sessions || 0) ? cur : best),
    { month: `${data.year || 2026}-12`, sessions: 0 }
  );
  const peakShare = totalSessions > 0
    ? Math.round(((peakMonth.sessions || 0) / totalSessions) * 100)
    : 0;
  const isDecSprint = (peakMonth.month || '').endsWith('-12') && peakShare >= 30;
  const topTool = tools[0] || { name: 'AI', sessions: totalSessions, color: '#E2BC6B' };
  const topToolPct = totalSessions > 0 ? Math.round((topTool.sessions / totalSessions) * 100) : 100;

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
    peakMonth: peakMonth.month || `${data.year || 2026}-12`,
    peakSessions: peakMonth.sessions || 0,
    peakShare,
    topTool,
    topToolPct,
    badges: [
      `${tools.length} AI Partners`,
      `${peakShare}% Peak in ${(peakMonth.month || '').slice(5)}月`,
      `${totalCommits} Commits`,
      `${lateNights} Midnight Sparks`
    ]
  };
}

// ---------- Web Audio Crystalline Music-Box Synth ----------
export class MusicBoxAudio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.melodyIndex = 0;
    this.melody = [
      587.33, 783.99, 783.99, 880.00, 783.99, 739.99, 659.25, 659.25,
      659.25, 880.00, 880.00, 987.77, 880.00, 783.99, 739.99, 587.33,
      587.33, 987.77, 987.77, 1046.50, 987.77, 880.00, 783.99, 659.25
    ];
  }

  ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  playTone(freq, delay = 0, duration = 1.25, volume = 0.08) {
    if (!this.enabled) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    const overtone = this.ctx.createOscillator();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2.0, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const overGain = this.ctx.createGain();
    overGain.gain.setValueAtTime(0.0001, now);
    overGain.gain.exponentialRampToValueAtTime(volume * 0.25, now + 0.008);
    overGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.45);

    osc.connect(gain);
    overtone.connect(overGain);
    gain.connect(this.ctx.destination);
    overGain.connect(this.ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.05);
    overtone.stop(now + duration * 0.5 + 0.05);
  }

  playChime() {
    const f = this.melody[this.melodyIndex % this.melody.length];
    this.melodyIndex += 1;
    this.playTone(f, 0, 1.35, 0.075);
    this.playTone(f * 1.5, 0.06, 0.9, 0.025);
  }

  playUnwrapChord() {
    const chord = [587.33, 739.99, 880.00, 1174.66];
    chord.forEach((f, i) => this.playTone(f, i * 0.065, 1.5, 0.055));
  }

  playSparkleCascade() {
    const notes = [1174.66, 987.77, 880.00, 783.99, 1046.50, 1318.51];
    notes.forEach((f, i) => this.playTone(f, i * 0.075, 1.15, 0.048));
  }
}

export function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
