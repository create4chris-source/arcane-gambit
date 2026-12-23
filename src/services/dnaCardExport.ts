import { fitText, wrapText } from './cardText';
import { block, INK, loadCardArt, newCard, text, title, write } from './cardCanvas';
import { say } from '../i18n/language';
import type { WizardDnaReport } from '../chess/dna';
import { ARCHMAGE_PROFILE_BORDER_ID, CAMPAIGN_COMPLETION_BADGE_ID } from '../chess/tower';
import type { PlayerProfile } from '../chess/types';

/** The picture of a player's strengths (1080x1350): the style, the five sides of it, and what to work on. */
export function renderWizardDnaCardCanvas(report: WizardDnaReport, profile: PlayerProfile): HTMLCanvasElement {
  const { canvas, ctx } = newCard();
  const hasTower = profile.profileBorder === ARCHMAGE_PROFILE_BORDER_ID || profile.unlockedBadges.includes(CAMPAIGN_COMPLETION_BADGE_ID);

  // Who, and what kind of player
  write(ctx, 'Arcane Gambit', 48, 74, title(34), INK.gold);
  write(ctx, 'Free chess, online and offline', 1032, 74, text(26), INK.mute, 'right');
  const name = fitText(ctx, `${(profile.displayName || 'Player').trim()}, ${profile.elo}`, 984, 40, 26, (size) => text(size, 700));
  ctx.fillStyle = INK.soft;
  ctx.textAlign = 'left';
  ctx.fillText(name, 48, 150);
  const style = fitText(ctx, report.archetype.title, 984, 104, 56, title);
  ctx.fillStyle = INK.ivory;
  ctx.fillText(style, 48, 254);
  ctx.font = text(32, 500);
  ctx.fillStyle = INK.soft;
  wrapText(ctx, report.archetype.subtitle, 984, 2).forEach((line, i) => ctx.fillText(line, 48, 308 + i * 38));

  // The five sides
  const cx = 540;
  const cy = 684;
  const radius = 205;
  const { axes } = report;
  const at = (i: number, ratio: number) => {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / axes.length;
    return { x: cx + Math.cos(a) * radius * ratio, y: cy + Math.sin(a) * radius * ratio };
  };
  const outline = (ratio: (i: number) => number) => {
    ctx.beginPath();
    axes.forEach((_, i) => {
      const p = at(i, ratio(i));
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
  };
  ctx.strokeStyle = INK.slate;
  ctx.lineWidth = 2;
  for (let ring = 1; ring <= 5; ring++) {
    outline(() => ring / 5);
    ctx.stroke();
  }
  axes.forEach((_, i) => {
    const p = at(i, 1);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  });
  const share = (i: number) => Math.max(0.08, axes[i].score / 100);
  outline(share);
  ctx.fillStyle = 'rgba(227, 179, 65, 0.28)';
  ctx.fill();
  ctx.strokeStyle = INK.gold;
  ctx.lineWidth = 5;
  ctx.stroke();
  axes.forEach((axis, i) => {
    const p = at(i, share(i));
    const isWeakest = report.hasData && axis.id === report.weakestAxis;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 12, 0, Math.PI * 2);
    ctx.fillStyle = isWeakest ? '#FF8A5C' : INK.ivory;
    ctx.fill();
    const spot = at(i, 1.12);
    const align: CanvasTextAlign = i === 0 ? 'center' : i < 3 ? 'left' : 'right';
    const y = i === 0 ? spot.y - 44 : i === 1 || i === 4 ? spot.y : spot.y + 24;
    write(ctx, axis.shortLabel, spot.x, y, text(32), INK.soft, align);
    write(ctx, String(axis.score), spot.x, y + 44, text(46, 700), INK.ivory, align);
  });

  // The numbers
  const facts: [string, string][] = [
    ['Accuracy', report.hasData ? `${report.overallAccuracy}%` : '–'],
    ['Games won', String(profile.wins)],
    ['Brilliant', String(report.brilliantCount)],
    hasTower ? ['Tower', '6/6'] : ['Moves', String(report.playerMovesAnalyzed)],
  ];
  facts.forEach(([label, value], i) => {
    const light = i % 2 === 0;
    block(ctx, 28 + i * 259, 950, 247, 168, light ? 'pearl' : 'lit');
    write(ctx, value, 54 + i * 259, 1036, text(62, 700), light ? INK.void : INK.ivory);
    write(ctx, label, 54 + i * 259, 1084, text(28), light ? INK.void : INK.ivory);
  });

  // What to work on
  block(ctx, 28, 1134, 1024, 190, 'slab');
  write(ctx, `Working on: ${report.prescription.weakestLabel}`, 62, 1190, title(36), INK.ivory);
  ctx.font = text(30, 500);
  ctx.fillStyle = INK.soft;
  wrapText(ctx, report.prescription.diagnosis, 950, 3).forEach((line, i) => ctx.fillText(line, 62, 1232 + i * 36));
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
 * Exports the player's Wizard's DNA PNG card via native Web Share API (WhatsApp / iOS / Android)
 * when file sharing is supported, falling back cleanly to a PNG file download.
 */
export async function shareOrDownloadDnaCard(
  report: WizardDnaReport,
  profile: PlayerProfile,
): Promise<'shared' | 'downloaded' | 'cancelled'> {
  await loadCardArt();
  const canvas = renderWizardDnaCardCanvas(report, profile);
  const blob = await canvasToPngBlob(canvas);
  const filename = 'arcane-gambit-chess-dna.png';

  const shareText = say('My chess style on Arcane Gambit is {0}, at a training rating of {1}. What is yours?', say(report.archetype.title), profile.elo);

  if (blob && typeof File !== 'undefined' && typeof navigator !== 'undefined' && navigator.share) {
    try {
      const file = new File([blob], filename, { type: 'image/png' });
      const canShareFiles =
        typeof navigator.canShare === 'function' ? navigator.canShare({ files: [file] }) : false;

      if (canShareFiles) {
        await navigator.share({
          title: `Arcane Gambit: ${report.archetype.title}`,
          text: shareText,
          files: [file],
        });
        return 'shared';
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'cancelled';
      }
      // Otherwise fall through cleanly to direct PNG download
    }
  }

  // Guaranteed offline PNG download fallback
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
