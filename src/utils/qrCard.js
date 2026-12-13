import QRCode from 'qrcode';
import { getOccasionById } from '../data/occasions.js';

export const MAX_QR_URL_LENGTH = 179;

const QR_OCCASION_CODES = {
  birthday: 'b',
  girlfriend: 'g',
  bestfriend: 'f',
  anniversary: 'a',
  proposal: 'p',
  apology: 's',
  puzzle: 'z',
};

const QR_CODE_OCCASIONS = Object.fromEntries(
  Object.entries(QR_OCCASION_CODES).map(([occasion, code]) => [code, occasion])
);
const QR_THEME_CODES = { royal: 'r', blush: 'b', midnight: 'm' };
const QR_CODE_THEMES = Object.fromEntries(
  Object.entries(QR_THEME_CODES).map(([theme, code]) => [code, theme])
);

export const QR_CARD_STYLES = [
  {
    id: 'heart-frame',
    label: 'Heart Frame',
    accent: '#dc2626',
    occasions: ['girlfriend', 'proposal'],
  },
  {
    id: 'love-note',
    label: 'Love Note',
    accent: '#b91c1c',
    occasions: ['anniversary'],
  },
  {
    id: 'peach-secret',
    label: 'Peach Secret',
    accent: '#ea580c',
    occasions: ['apology'],
  },
  {
    id: 'gift-box',
    label: 'Gift Box',
    accent: '#d97706',
    occasions: ['birthday'],
  },
  {
    id: 'cute-buddy',
    label: 'Cute Buddy',
    accent: '#2563eb',
    occasions: ['bestfriend'],
  },
  {
    id: 'ocean-gold',
    label: 'Ocean Gold',
    accent: '#1e3a8a',
    occasions: ['puzzle'],
  },
];

export function getDefaultQrStyleForOccasion(occasionId) {
  const match = QR_CARD_STYLES.find((style) =>
    style.occasions.includes(occasionId)
  );
  return match ? match.id : 'heart-frame';
}

function encodeQrText(value) {
  return encodeURIComponent(String(value || '').replace(/~/g, ' ').replace(/\s+/g, ' ').trim());
}

function buildCompactQrUrl(gift, origin, theirName, yourName, message, pin) {
  const occasionCode = QR_OCCASION_CODES[gift.occasion] || QR_OCCASION_CODES.birthday;
  const themeCode = QR_THEME_CODES[gift.themeId] || QR_THEME_CODES.royal;
  const payload = `2.${occasionCode}${themeCode}~${encodeQrText(theirName)}~${encodeQrText(yourName)}~${encodeQrText(pin)}~${encodeQrText(message)}`;
  return `${origin}/open#g=${payload}`;
}

/**
 * QR links keep only compact text and appearance fields so the code stays easy
 * to scan; the full share link retains media and other custom gift details.
 */
export function getQrSafeUrl(gift, shareUrls, originOverride) {
  if (!gift) return '';
  const origin =
    typeof originOverride === 'string'
      ? originOverride
      : typeof window !== 'undefined'
        ? window.location.origin
        : '';

  const qrGift = { ...gift, themeId: gift.themeId || shareUrls?.themeId };
  const names = [
    String(qrGift.theirName || 'Someone Special').trim(),
    String(qrGift.yourName || 'Someone Who Loves You').trim(),
  ];
  let message = String(qrGift.message || '').replace(/\s+/g, ' ').trim();
  let pin = String(qrGift.pin || '').replace(/\D/g, '').slice(0, 6);
  const buildUrl = () => buildCompactQrUrl(qrGift, origin, names[0], names[1], message, pin);

  while (buildUrl().length > MAX_QR_URL_LENGTH && message.length > 0) {
    message = Array.from(message).slice(0, -1).join('');
  }
  while (buildUrl().length > MAX_QR_URL_LENGTH && (names[0].length > 1 || names[1].length > 1)) {
    const index = names[0].length >= names[1].length ? 0 : 1;
    names[index] = Array.from(names[index]).slice(0, -1).join('');
  }
  while (buildUrl().length > MAX_QR_URL_LENGTH && pin.length > 0) {
    pin = pin.slice(0, -1);
  }

  const url = buildUrl();
  if (url.length > MAX_QR_URL_LENGTH) return '';
  try {
    QRCode.create(url, { errorCorrectionLevel: 'M' });
    return url;
  } catch {
    return '';
  }
}

/**
 * Pure standard ISO/IEC 18004 QR code:
 * - Foreground: #000000 ONLY
 * - Background: #ffffff ONLY
 * - Margin (quiet zone): 4 modules
 * - Error correction: 'M'
 * - ZERO center overlay or rounded dots
 */
export async function generateQrDataUrl(targetUrl, width = 220) {
  if (!targetUrl) return '';
  return QRCode.toDataURL(targetUrl, {
    width,
    margin: 4,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#000000',
      light: '#ffffff',
    },
  });
}

function drawRoundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function traceHeartPath(ctx, cx, cy, width, height) {
  const topDipY = cy - height * 0.24;
  const bottomTipY = cy + height * 0.5;
  ctx.beginPath();
  ctx.moveTo(cx, bottomTipY);
  ctx.bezierCurveTo(
    cx - width * 0.52,
    cy + height * 0.14,
    cx - width * 0.56,
    cy - height * 0.42,
    cx - width * 0.24,
    cy - height * 0.46
  );
  ctx.bezierCurveTo(
    cx - width * 0.08,
    cy - height * 0.49,
    cx,
    cy - height * 0.34,
    cx,
    topDipY
  );
  ctx.bezierCurveTo(
    cx,
    cy - height * 0.34,
    cx + width * 0.08,
    cy - height * 0.49,
    cx + width * 0.24,
    cy - height * 0.46
  );
  ctx.bezierCurveTo(
    cx + width * 0.56,
    cy - height * 0.42,
    cx + width * 0.52,
    cy + height * 0.14,
    cx,
    bottomTipY
  );
  ctx.closePath();
}

function drawVectorHeart(ctx, cx, cy, size, fill = '#e11d48', stroke = null) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 24;
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, 8.5);
  ctx.bezierCurveTo(-11, 1.5, -14, -7.5, -6.8, -11.2);
  ctx.bezierCurveTo(-2.2, -13.5, 0, -8.5, 0, -6);
  ctx.bezierCurveTo(0, -8.5, 2.2, -13.5, 6.8, -11.2);
  ctx.bezierCurveTo(14, -7.5, 11, 1.5, 0, 8.5);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  ctx.restore();
}

function drawVectorGiftBox(ctx, cx, cy, size) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 28;
  ctx.scale(s, s);

  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.ellipse(-4.2, -8.5, 3.8, 2.5, -0.35, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(4.2, -8.5, 3.8, 2.5, 0.35, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#9f1239';
  drawRoundedRect(ctx, -9.5, -2.5, 19, 13, 2.5);
  ctx.fill();

  ctx.fillStyle = '#be123c';
  drawRoundedRect(ctx, -11, -6.5, 22, 5.2, 2);
  ctx.fill();

  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(-2, -6.5, 4, 17);
  ctx.fillRect(-9.5, 2, 19, 2.8);

  ctx.restore();
}

function drawVectorPuzzlePiece(ctx, cx, cy, size, fill = '#facc15', stroke = '#1e3a8a') {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 24;
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-7, -7);
  ctx.lineTo(-2, -7);
  ctx.arc(0, -8.2, 2.4, Math.PI * 0.85, Math.PI * 0.15, false);
  ctx.lineTo(7, -7);
  ctx.lineTo(7, -2);
  ctx.arc(8.2, 0, 2.4, Math.PI * 1.35, Math.PI * 0.65, false);
  ctx.lineTo(7, 7);
  ctx.lineTo(-7, 7);
  ctx.lineTo(-7, 2);
  ctx.arc(-5.6, 0, 2.2, Math.PI * 0.65, Math.PI * 1.35, true);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}

function drawSparkleStar(ctx, cx, cy, r, fill = '#facc15') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.quadraticCurveTo(0, 0, 0, r);
  ctx.quadraticCurveTo(0, 0, -r, 0);
  ctx.quadraticCurveTo(0, 0, 0, -r);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

function drawCuteBuddyCharacter(ctx, cardWidth, plaqueX, plaqueY, plaqueSize) {
  const cx = cardWidth / 2;
  const headCy = plaqueY - 46;

  ctx.fillStyle = '#fdba74';
  ctx.beginPath();
  ctx.arc(cx - 56, headCy + 2, 14, 0, Math.PI * 2);
  ctx.arc(cx + 56, headCy + 2, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1d4ed8';
  ctx.beginPath();
  ctx.arc(cx, headCy - 8, 60, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#facc15';
  drawRoundedRect(ctx, cx - 44, headCy - 20, 88, 14, 7);
  ctx.fill();

  const faceGrad = ctx.createRadialGradient(cx - 16, headCy - 12, 8, cx, headCy + 4, 62);
  faceGrad.addColorStop(0, '#ffedd5');
  faceGrad.addColorStop(0.65, '#fed7aa');
  faceGrad.addColorStop(1, '#fb923c');
  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.18)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  ctx.beginPath();
  ctx.arc(cx, headCy + 4, 56, 0, Math.PI * 2);
  ctx.fillStyle = faceGrad;
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = 'rgba(251, 113, 133, 0.45)';
  ctx.beginPath();
  ctx.ellipse(cx - 30, headCy + 14, 10, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 30, headCy + 14, 10, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx - 20, headCy + 2, 7.5, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + 20, headCy + 2, 7.5, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, headCy + 10, 15, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  const handY = plaqueY + plaqueSize * 0.48;
  const drawHand = (hx, flip) => {
    const hGrad = ctx.createRadialGradient(hx - 4 * flip, handY - 4, 4, hx, handY, 26);
    hGrad.addColorStop(0, '#ffedd5');
    hGrad.addColorStop(1, '#fb923c');
    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.22)';
    ctx.shadowBlur = 10;
    ctx.fillStyle = hGrad;
    ctx.beginPath();
    ctx.ellipse(hx, handY, 20, 26, flip * -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();
  };
  drawHand(plaqueX - 6, -1);
  drawHand(plaqueX + plaqueSize + 6, 1);
}

/**
 * Draw a pure standard #000000 on #ffffff QR canvas (margin: 4, errorCorrectionLevel: 'M')
 * with imageSmoothingEnabled = false so modules never blur.
 */
async function drawStandardQrBox(ctx, qrTargetUrl, x, y, drawSize) {
  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, qrTargetUrl, {
    width: drawSize * 2,
    margin: 4,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#000000',
      light: '#ffffff',
    },
  });

  const prevSmoothing = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(qrCanvas, x, y, drawSize, drawSize);
  ctx.imageSmoothingEnabled = prevSmoothing;
}

/**
 * Draw the selected outer aesthetic keepsake card frame surrounding a pure white,
 * unobstructed standard black-and-white QR code.
 */
async function renderStyledCardOnCanvas(canvas, { gift, qrTargetUrl, styleId }) {
  const pixelRatio = 2;
  const W = 640;
  const H = 840;
  canvas.width = W * pixelRatio;
  canvas.height = H * pixelRatio;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.scale(pixelRatio, pixelRatio);

  const resolvedStyle = styleId || getDefaultQrStyleForOccasion(gift?.occasion);
  const occasion = getOccasionById(gift?.occasion);
  const theirName = gift?.theirName || 'Someone Special';
  const yourName = gift?.yourName || 'Someone Who Loves You';

  const drawWatermark = (color, yPos = 796) => {
    ctx.textAlign = 'center';
    ctx.fillStyle = color;
    ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('DilSeLink · 100% Free Keepsake', W / 2, yPos);
  };

  if (resolvedStyle === 'heart-frame') {
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#fff1f2');
    bg.addColorStop(1, '#ffe4e6');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#9f1239';
    ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${occasion.label.toUpperCase()} SURPRISE`, W / 2, 54);

    ctx.fillStyle = '#881337';
    ctx.font = '600 40px "Playfair Display", Georgia, serif';
    ctx.fillText(`For ${theirName}`, W / 2, 102);

    const hCx = W / 2;
    const hCy = 418;
    const hW = 554;
    const hH = 548;

    ctx.save();
    ctx.shadowColor = 'rgba(220, 38, 38, 0.28)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 14;
    traceHeartPath(ctx, hCx, hCy, hW, hH);
    const hGrad = ctx.createRadialGradient(hCx - 50, hCy - 90, 30, hCx, hCy, 340);
    hGrad.addColorStop(0, '#ef4444');
    hGrad.addColorStop(0.55, '#dc2626');
    hGrad.addColorStop(1, '#991b1b');
    ctx.fillStyle = hGrad;
    ctx.fill();
    ctx.restore();

    ctx.save();
    traceHeartPath(ctx, hCx, hCy, hW, hH);
    ctx.clip();
    for (let py = 150; py < 690; py += 36) {
      for (let px = 40; px < 600; px += 42) {
        const offsetX = (Math.floor(py / 36) % 2) * 20;
        drawVectorHeart(ctx, px + offsetX, py, 11, 'rgba(255, 228, 230, 0.16)');
      }
    }
    ctx.restore();

    const whiteBox = 326;
    const wx = (W - whiteBox) / 2;
    const wy = 224;
    ctx.save();
    ctx.shadowColor = 'rgba(127, 29, 29, 0.28)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    drawRoundedRect(ctx, wx, wy, whiteBox, whiteBox, 22);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();

    await drawStandardQrBox(ctx, qrTargetUrl, wx + 13, wy + 13, 300);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#881337';
    ctx.font = '600 32px "Caveat", cursive';
    ctx.fillText(`with love, ${yourName}`, W / 2, 742);
    drawWatermark('#be123c', 782);
    return;
  }

  if (resolvedStyle === 'love-note') {
    ctx.fillStyle = '#fdf6ec';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(180, 140, 100, 0.055)';
    ctx.lineWidth = 1;
    for (let i = 0; i < W; i += 14) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, H);
      ctx.stroke();
    }
    for (let j = 0; j < H; j += 14) {
      ctx.beginPath();
      ctx.moveTo(0, j);
      ctx.lineTo(W, j);
      ctx.stroke();
    }

    ctx.save();
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 8]);
    drawRoundedRect(ctx, 28, 28, W - 56, H - 56, 30);
    ctx.stroke();
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#b91c1c';
    ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${occasion.label.toUpperCase()} LOVE NOTE`, W / 2, 82);

    ctx.fillStyle = '#450a0a';
    ctx.font = '600 40px "Playfair Display", Georgia, serif';
    ctx.fillText(`For ${theirName}`, W / 2, 134);

    drawVectorHeart(ctx, 92, 168, 22, '#fca5a5', '#dc2626');
    drawVectorHeart(ctx, 548, 174, 20, '#fecdd3', '#dc2626');
    drawVectorHeart(ctx, 88, 616, 18, '#fecdd3', '#dc2626');
    drawVectorHeart(ctx, 546, 612, 22, '#fca5a5', '#dc2626');

    ctx.save();
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(64, 232);
    ctx.quadraticCurveTo(88, 204, 128, 226);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(118, 215);
    ctx.lineTo(130, 227);
    ctx.lineTo(115, 232);
    ctx.stroke();
    ctx.restore();

    const whiteBox = 380;
    const wx = (W - whiteBox) / 2;
    const wy = 196;
    ctx.save();
    ctx.shadowColor = 'rgba(127, 29, 29, 0.1)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetY = 8;
    drawRoundedRect(ctx, wx, wy, whiteBox, whiteBox, 22);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = '#fecaca';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, wx, wy, whiteBox, whiteBox, 22);
    ctx.stroke();

    await drawStandardQrBox(ctx, qrTargetUrl, wx + 16, wy + 16, 348);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#b91c1c';
    ctx.font = '600 34px "Caveat", cursive';
    ctx.fillText('No matter where you are, scan this ✨', W / 2, 654);

    ctx.fillStyle = '#7f1d1d';
    ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Always yours, ${yourName}`, W / 2, 700);
    drawWatermark('#dc2626', 762);
    return;
  }

  if (resolvedStyle === 'peach-secret') {
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#fed7aa');
    bg.addColorStop(0.5, '#f9c5a2');
    bg.addColorStop(1, '#fdba74');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(124, 45, 18, 0.16)';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, 28, 28, W - 56, H - 56, 32);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#431407';
    ctx.font = '600 44px "Playfair Display", Georgia, serif';
    const title = 'For you';
    const m = ctx.measureText(title);
    ctx.fillText(title, W / 2 - 18, 108);
    drawVectorHeart(ctx, W / 2 - 18 + m.width / 2 + 24, 95, 24, '#ffffff', '#9a3412');

    ctx.fillStyle = '#7c2d12';
    ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`Dearest ${theirName}`, W / 2, 148);

    const frameSize = 392;
    const fx = (W - frameSize) / 2;
    const fy = 194;
    ctx.save();
    ctx.shadowColor = 'rgba(124, 45, 18, 0.16)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    drawRoundedRect(ctx, fx, fy, frameSize, frameSize, 26);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();

    await drawStandardQrBox(ctx, qrTargetUrl, fx + 18, fy + 18, 356);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#431407';
    ctx.font = 'italic 600 30px "Playfair Display", Georgia, serif';
    ctx.fillText("Scan when you're alone", W / 2, 668);

    ctx.fillStyle = '#7c2d12';
    ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`With all my heart, ${yourName}`, W / 2, 712);
    drawWatermark('#9a3412', 768);
    return;
  }

  if (resolvedStyle === 'gift-box') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, 26, 26, W - 52, H - 52, 32);
    ctx.stroke();

    const confetti = [
      { x: 76, y: 74, c: '#dc2626', r: 7, type: 'dot' },
      { x: 132, y: 54, c: '#f59e0b', r: 8, type: 'star' },
      { x: 520, y: 62, c: '#dc2626', r: 8, type: 'star' },
      { x: 568, y: 102, c: '#fbbf24', r: 6, type: 'dot' },
      { x: 68, y: 148, c: '#fbbf24', r: 7, type: 'rect' },
      { x: 572, y: 162, c: '#ef4444', r: 7, type: 'rect' },
      { x: 74, y: 658, c: '#dc2626', r: 7, type: 'rect' },
      { x: 118, y: 722, c: '#f59e0b', r: 8, type: 'star' },
      { x: 534, y: 716, c: '#dc2626', r: 7, type: 'dot' },
      { x: 568, y: 654, c: '#fbbf24', r: 8, type: 'star' },
    ];
    for (const item of confetti) {
      if (item.type === 'star') {
        drawSparkleStar(ctx, item.x, item.y, item.r, item.c);
      } else if (item.type === 'rect') {
        ctx.save();
        ctx.translate(item.x, item.y);
        ctx.rotate(0.45);
        ctx.fillStyle = item.c;
        ctx.fillRect(-item.r, -3, item.r * 2, 6);
        ctx.restore();
      } else {
        ctx.fillStyle = item.c;
        ctx.beginPath();
        ctx.arc(item.x, item.y, item.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    drawVectorGiftBox(ctx, W / 2, 62, 34);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#d97706';
    ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${occasion.label.toUpperCase()} GIFT`, W / 2, 102);

    ctx.fillStyle = '#991b1b';
    ctx.font = '600 38px "Playfair Display", Georgia, serif';
    ctx.fillText(`For ${theirName}`, W / 2, 146);

    ctx.fillStyle = '#78350f';
    ctx.font = '600 26px "Caveat", cursive';
    ctx.fillText(`wrapped with love by ${yourName}`, W / 2, 182);

    const qrBox = 380;
    const qx = (W - qrBox) / 2;
    const qy = 208;
    ctx.save();
    ctx.shadowColor = 'rgba(185, 28, 28, 0.12)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    drawRoundedRect(ctx, qx, qy, qrBox, qrBox, 22);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, qx, qy, qrBox, qrBox, 22);
    ctx.stroke();

    await drawStandardQrBox(ctx, qrTargetUrl, qx + 16, qy + 16, 348);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#b91c1c';
    ctx.font = '600 32px "Caveat", cursive';
    ctx.fillText('Tap camera & unwrap your gift 🎁', W / 2, 658);
    drawWatermark('#d97706', 754);
    return;
  }

  if (resolvedStyle === 'cute-buddy') {
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#2563eb');
    bg.addColorStop(0.55, '#0284c7');
    bg.addColorStop(1, '#38bdf8');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    drawSparkleStar(ctx, 84, 96, 12, '#facc15');
    drawSparkleStar(ctx, 554, 110, 14, '#fde047');
    drawSparkleStar(ctx, 92, 696, 11, '#fde047');
    drawSparkleStar(ctx, 548, 684, 13, '#facc15');

    ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, 26, 26, W - 52, H - 52, 34);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 38px "Playfair Display", Georgia, serif';
    ctx.fillText(`For ${theirName} ✨`, W / 2, 92);

    const plaqueSize = 368;
    const px = (W - plaqueSize) / 2;
    const py = 256;

    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.25)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 12;
    drawRoundedRect(ctx, px, py, plaqueSize, plaqueSize, 24);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, px, py, plaqueSize, plaqueSize, 24);
    ctx.stroke();

    await drawStandardQrBox(ctx, qrTargetUrl, px + 14, py + 14, 340);

    drawCuteBuddyCharacter(ctx, W, px, py, plaqueSize);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fef08a';
    ctx.font = '600 34px "Caveat", cursive';
    ctx.fillText(`Scan this, bestie! — ${yourName}`, W / 2, 704);
    drawWatermark('#e0f2fe', 762);
    return;
  }

  // 6. Ocean Gold (Photo Puzzle)
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#bfdbfe');
  bg.addColorStop(0.55, '#ddd6fe');
  bg.addColorStop(1, '#ede9fe');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(30, 58, 138, 0.28)';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, 28, 28, W - 56, H - 56, 32);
  ctx.stroke();

  drawVectorPuzzlePiece(ctx, 84, 86, 22, '#facc15', '#1e3a8a');
  drawVectorPuzzlePiece(ctx, 556, 86, 22, '#facc15', '#1e3a8a');
  drawSparkleStar(ctx, 82, 690, 11, '#facc15');
  drawSparkleStar(ctx, 558, 690, 11, '#facc15');

  ctx.textAlign = 'center';
  ctx.fillStyle = '#3730a3';
  ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('PHOTO PUZZLE KEEPSAKE', W / 2, 82);

  ctx.fillStyle = '#1e3a8a';
  ctx.font = '600 40px "Playfair Display", Georgia, serif';
  ctx.fillText(`For ${theirName}`, W / 2, 134);

  const box = 380;
  const bx = (W - box) / 2;
  const by = 196;
  ctx.save();
  ctx.shadowColor = 'rgba(30, 58, 138, 0.18)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  drawRoundedRect(ctx, bx, by, box, box, 24);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, bx, by, box, box, 24);
  ctx.stroke();

  await drawStandardQrBox(ctx, qrTargetUrl, bx + 16, by + 16, 348);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#1e3a8a';
  ctx.font = '600 32px "Caveat", cursive';
  ctx.fillText('Solve the secret puzzle 🧩', W / 2, 654);

  ctx.fillStyle = '#3730a3';
  ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Sent with love by ${yourName}`, W / 2, 698);
  drawWatermark('#1e3a8a', 762);
}

export async function downloadGiftQrCard({ gift, qrTargetUrl, styleId }) {
  if (!gift || !qrTargetUrl) return;

  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const resolvedStyle = styleId || getDefaultQrStyleForOccasion(gift.occasion);
  const canvas = document.createElement('canvas');
  await renderStyledCardOnCanvas(canvas, {
    gift,
    qrTargetUrl,
    styleId: resolvedStyle,
  });

  const safeSlug = (gift.theirName || 'gift')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `dilselink-${safeSlug || 'gift'}-${resolvedStyle}-qr.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
