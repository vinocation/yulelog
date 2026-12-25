import { getGiftField, getTreeTitle, I18N } from './i18n';
import { derivePersona } from './persona';
import { getGiftThemeColors, getThemedIconSrc, THEMES } from './themes';
import type { Lang, PosterRatio, ThemeKey, TreeData } from './types';

function loadImageSafe(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function exportSocialPoster(options: {
  readonly data: TreeData;
  readonly sourceCanvas: HTMLCanvasElement;
  readonly ratio: PosterRatio;
  readonly themeKey: ThemeKey;
  readonly lang: Lang;
}): Promise<void> {
  const { data, sourceCanvas: src, ratio, themeKey, lang } = options;

  const isTall = ratio === '9:16';
  const W = isTall ? 1080 : 1200;
  const H = isTall ? 1920 : 1600;

  const out = document.createElement('canvas');
  out.width = W;
  out.height = H;
  const ctx = out.getContext('2d');
  if (!ctx) return;

  const theme = THEMES[themeKey];
  const tr = I18N[lang];
  const persona = derivePersona(data);
  const gifts = data.gifts;
  const owner = data.owner || '2026';
  const year = data.year || 2026;
  const isZh = lang === 'zh';
  const isDemo = data.isDemo;

  const loadedIcons = await Promise.all(
    gifts.map((g) => loadImageSafe(getThemedIconSrc(g, themeKey))),
  );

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

  const sa = src.width / Math.max(1, src.height);
  const da = fw / fh;
  let sx = 0;
  let sy = 0;
  let sw = src.width;
  let sh = src.height;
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
  ctx.fillText(tr.posterStats(data.stats.totalSessions, gifts.length, persona), W / 2, statsY);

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
    ctx.strokeStyle = `${getGiftThemeColors(i, themeKey).ribbon}88`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.clip();

    const img = loadedIcons[i];
    if (img) {
      const pad = 4;
      const box = iconSize - pad * 2;
      const aspect = img.width / Math.max(1, img.height);
      let dw = box;
      let dh = box;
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

    const rawName = getGiftField(g, 'name', lang);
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
    tr.posterFooter(year, owner, data.socialHandle.trim(), isDemo),
    W / 2,
    H - (isTall ? 78 : 68),
  );

  const a = document.createElement('a');
  const slug = isDemo
    ? 'yulelog'
    : `${owner.toLowerCase().replace(/[^a-z0-9_-]/g, '')}-yulelog`;
  const ratioSlug = ratio.replace(':', 'x');
  a.download = `${slug}-${year}-${ratioSlug}.png`;
  a.href = out.toDataURL('image/png');
  a.click();
}
