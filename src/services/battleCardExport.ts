import { shouldAwardIronmanLaurel } from '../chess/competitiveRules';
import type { MatchSummary } from '../chess/types';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawLaurelWreath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale = 1,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const grad = ctx.createLinearGradient(-22, -18, 22, 18);
  grad.addColorStop(0, '#F5DC87');
  grad.addColorStop(0.55, '#D4AF37');
  grad.addColorStop(1, '#9A7C32');

  ctx.fillStyle = grad;
  ctx.strokeStyle = '#F5DC87';
  ctx.lineWidth = 1.6;

  // Left & Right laurel branches with stylized leaves
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(dir * 3, 16);
    ctx.quadraticCurveTo(dir * 20, 8, dir * 16, -14);
    ctx.stroke();

    const leafPositions = [
      { x: 11, y: 11, a: 0.45 },
      { x: 16, y: 3, a: 0.15 },
      { x: 17, y: -5, a: -0.2 },
      { x: 13, y: -12, a: -0.55 },
    ];
    for (const leaf of leafPositions) {
      ctx.save();
      ctx.translate(dir * leaf.x, leaf.y);
      ctx.rotate(dir * leaf.a);
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.2, 2.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Center iron-gold shield pip
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(7, -5);
  ctx.lineTo(6, 5);
  ctx.lineTo(0, 10);
  ctx.lineTo(-6, 5);
  ctx.lineTo(-7, -5);
  ctx.closePath();
  ctx.fillStyle = '#2B3142';
  ctx.fill();
  ctx.strokeStyle = '#E6C65C';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.restore();
}

/**
 * Renders a shareable Obsidian & Burnished Gold WhatsApp Battle Card (1080x1350 PNG),
 * awarding the Golden-Iron "IRONMAN" Laurel Badge when won with Touch-Move Ironman enabled.
 */
export function renderWhatsAppBattleCardCanvas(
  summary: MatchSummary,
  playerDisplayName: string,
): HTMLCanvasElement {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const isIronmanWin = shouldAwardIronmanLaurel(summary.result, summary.ironmanTouchMove);
  const playerAcc = summary.playerColor === 'w' ? summary.whiteAccuracy : summary.blackAccuracy;
  const oppAcc = summary.playerColor === 'w' ? summary.blackAccuracy : summary.whiteAccuracy;
  const moveCount = Math.max(1, Math.ceil(summary.totalPlies / 2));

  // Background deep obsidian gradient
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0B0D14');
  bg.addColorStop(0.5, '#111626');
  bg.addColorStop(1, '#090B11');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle gold radial glow behind hero
  const glow = ctx.createRadialGradient(W / 2, 310, 30, W / 2, 310, 480);
  glow.addColorStop(
    0,
    summary.result === 'win'
      ? 'rgba(212, 175, 55, 0.24)'
      : summary.result === 'draw'
        ? 'rgba(154, 163, 181, 0.16)'
        : 'rgba(202, 52, 49, 0.16)',
  );
  glow.addColorStop(1, 'rgba(11, 13, 20, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Outer hairline frame
  drawRoundedRect(ctx, 44, 44, W - 88, H - 88, 36);
  ctx.strokeStyle = isIronmanWin ? 'rgba(212, 175, 55, 0.55)' : 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Brand header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#D4AF37';
  ctx.font = '700 26px "Cinzel", Georgia, serif';
  ctx.fillText('ARCANE GAMBIT  ·  BATTLE CARD', W / 2, 126);

  // Result Headline
  const headline =
    summary.result === 'win'
      ? 'VICTORY'
      : summary.result === 'draw'
        ? 'DRAWN DUEL'
        : 'DEFEAT';
  ctx.fillStyle =
    summary.result === 'win' ? '#F4EFE6' : summary.result === 'draw' ? '#D6DBE6' : '#FCA5A5';
  ctx.font = '700 84px "Cinzel", Georgia, serif';
  ctx.fillText(headline, W / 2, 232);

  // Result Reason subtitle
  ctx.fillStyle = '#9AA3B5';
  ctx.font = '600 30px "Inter", system-ui, sans-serif';
  ctx.fillText(summary.resultReason || 'Completed Match', W / 2, 286);

  // Ironman Laurel Badge (when won with Touch-Move Ironman enabled)
  let nextY = 340;
  if (isIronmanWin) {
    const badgeW = 540;
    const badgeH = 92;
    const bx = (W - badgeW) / 2;
    const by = 322;

    drawRoundedRect(ctx, bx, by, badgeW, badgeH, 24);
    const pillGrad = ctx.createLinearGradient(bx, by, bx + badgeW, by + badgeH);
    pillGrad.addColorStop(0, 'rgba(212, 175, 55, 0.24)');
    pillGrad.addColorStop(0.5, 'rgba(43, 49, 66, 0.92)');
    pillGrad.addColorStop(1, 'rgba(212, 175, 55, 0.20)');
    ctx.fillStyle = pillGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(230, 198, 92, 0.72)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    drawLaurelWreath(ctx, bx + 58, by + badgeH / 2, 1.35);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#F5DC87';
    ctx.font = '700 28px "Cinzel", Georgia, serif';
    ctx.fillText('IRONMAN LAUREL', bx + 110, by + 42);

    ctx.fillStyle = '#CBD3E1';
    ctx.font = '500 21px "Inter", system-ui, sans-serif';
    ctx.fillText('Won under strict Touch-Move rules', bx + 110, by + 72);

    nextY = by + badgeH + 42;
  } else {
    nextY = 352;
  }

  // Matchup Card
  const cardX = 88;
  const cardW = W - 176;
  drawRoundedRect(ctx, cardX, nextY, cardW, 200, 28);
  ctx.fillStyle = '#141824';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
  ctx.lineWidth = 2;
  ctx.stroke();

  const playerLabel = playerDisplayName.trim() || 'You';
  const opponentLabel = summary.rivalName || summary.botName;

  ctx.textAlign = 'left';
  ctx.fillStyle = '#9AA3B5';
  ctx.font = '600 22px "Inter", system-ui, sans-serif';
  ctx.fillText(summary.playerColor === 'w' ? 'WHITE' : 'BLACK', cardX + 42, nextY + 56);
  ctx.fillStyle = '#F4EFE6';
  ctx.font = '700 38px "Inter", system-ui, sans-serif';
  ctx.fillText(playerLabel.slice(0, 16), cardX + 42, nextY + 108);
  ctx.fillStyle = '#D4AF37';
  ctx.font = '600 24px "Inter", system-ui, sans-serif';
  ctx.fillText(`${playerAcc}% Accuracy`, cardX + 42, nextY + 154);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#D4AF37';
  ctx.font = '700 32px "Cinzel", Georgia, serif';
  ctx.fillText('VS', W / 2, nextY + 108);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#9AA3B5';
  ctx.font = '600 22px "Inter", system-ui, sans-serif';
  ctx.fillText(summary.playerColor === 'w' ? 'BLACK' : 'WHITE', cardX + cardW - 42, nextY + 56);
  ctx.fillStyle = '#F4EFE6';
  ctx.font = '700 38px "Inter", system-ui, sans-serif';
  ctx.fillText(opponentLabel.slice(0, 16), cardX + cardW - 42, nextY + 108);
  ctx.fillStyle = '#9AA3B5';
  ctx.font = '600 24px "Inter", system-ui, sans-serif';
  ctx.fillText(`${oppAcc}% Accuracy`, cardX + cardW - 42, nextY + 154);

  // 3-Column Metrics Row
  const statsY = nextY + 236;
  const colGap = 24;
  const colW = (cardW - colGap * 2) / 3;
  const eloDeltaStr = `${summary.eloDelta >= 0 ? '+' : ''}${summary.eloDelta}`;
  const statItems = [
    { label: 'RATING', value: `${summary.eloAfter}`, sub: `${eloDeltaStr} ELO` },
    { label: 'MOVES', value: `${moveCount}`, sub: `${summary.totalPlies} plies` },
    {
      label: 'MODE',
      value: summary.towerFloor ? `Floor ${summary.towerFloor}` : summary.mode === 'whatsapp_rivalry' ? 'Rivalry' : 'Duel',
      sub: isIronmanWin ? 'Ironman' : 'Standard',
    },
  ];

  statItems.forEach((item, idx) => {
    const sx = cardX + idx * (colW + colGap);
    drawRoundedRect(ctx, sx, statsY, colW, 196, 24);
    ctx.fillStyle = '#141824';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#9AA3B5';
    ctx.font = '600 20px "Inter", system-ui, sans-serif';
    ctx.fillText(item.label, sx + colW / 2, statsY + 52);

    ctx.fillStyle = '#F4EFE6';
    ctx.font = '700 48px "Inter", system-ui, sans-serif';
    ctx.fillText(item.value, sx + colW / 2, statsY + 118);

    ctx.fillStyle = idx === 0 && summary.eloDelta > 0 ? '#34D399' : '#D4AF37';
    ctx.font = '600 22px "Inter", system-ui, sans-serif';
    ctx.fillText(item.sub, sx + colW / 2, statsY + 162);
  });

  // Opening Card
  const openY = statsY + 232;
  drawRoundedRect(ctx, cardX, openY, cardW, 132, 24);
  ctx.fillStyle = '#141824';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#9AA3B5';
  ctx.font = '600 20px "Inter", system-ui, sans-serif';
  ctx.fillText('OPENING PLAYED', W / 2, openY + 48);
  ctx.fillStyle = '#F4EFE6';
  ctx.font = '600 32px "Inter", system-ui, sans-serif';
  ctx.fillText((summary.openingName || 'Classical Opening').slice(0, 40), W / 2, openY + 98);

  // Footer
  ctx.textAlign = 'center';
  ctx.fillStyle = '#6E788E';
  ctx.font = '600 22px "Inter", system-ui, sans-serif';
  ctx.fillText('ARCANE GAMBIT  ·  3D WIZARD\'S CHESS', W / 2, H - 92);

  return canvas;
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), 'image/png', 1.0);
    } catch {
      resolve(null);
    }
  });
}

/**
 * Exports the WhatsApp Battle Card PNG via native Web Share API (WhatsApp / mobile share sheet)
 * with automatic offline PNG download fallback.
 */
export async function shareOrDownloadBattleCard(
  summary: MatchSummary,
  playerDisplayName: string,
): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const canvas = renderWhatsAppBattleCardCanvas(summary, playerDisplayName);
  const blob = await canvasToPngBlob(canvas);
  const isIronmanWin = shouldAwardIronmanLaurel(summary.result, summary.ironmanTouchMove);
  const filename = isIronmanWin
    ? 'arcane-gambit-ironman-battle-card.png'
    : 'arcane-gambit-battle-card.png';

  const playerAcc = summary.playerColor === 'w' ? summary.whiteAccuracy : summary.blackAccuracy;
  const opp = summary.rivalName || summary.botName;
  const ironmanLine = isIronmanWin ? ' [Ironman Touch-Move Laurel]' : '';
  const shareText = `Arcane Gambit Battle Card: ${summary.result.toUpperCase()} vs ${opp} (${playerAcc}% accuracy)${ironmanLine}${summary.shareHashUrl ? `\n${summary.shareHashUrl}` : ''}`;

  if (blob && typeof File !== 'undefined' && typeof navigator !== 'undefined' && navigator.share) {
    try {
      const file = new File([blob], filename, { type: 'image/png' });
      const canShareFiles =
        typeof navigator.canShare === 'function' ? navigator.canShare({ files: [file] }) : false;

      if (canShareFiles) {
        await navigator.share({
          title: isIronmanWin ? 'Arcane Gambit · Ironman Victory' : 'Arcane Gambit · Battle Card',
          text: shareText,
          files: [file],
        });
        return 'shared';
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'cancelled';
      }
    }
  }

  const url = blob ? URL.createObjectURL(blob) : canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  if (blob) {
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
  return 'downloaded';
}
