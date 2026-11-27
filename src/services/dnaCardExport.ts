import type { WizardDnaReport } from '../chess/dna';
import { ARCHMAGE_PROFILE_BORDER_ID, CAMPAIGN_COMPLETION_BADGE_ID } from '../chess/tower';
import type { PlayerProfile } from '../chess/types';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 2,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length + 2) {
    const last = lines[maxLines - 1];
    lines[maxLines - 1] = last.length > 3 ? `${last.slice(0, -1)}…` : `${last}…`;
  }
  return lines;
}

/**
 * Renders a crisp 1080x1350 (4:5 portrait) WhatsApp-ready Obsidian & Brushed Gold
 * Wizard's Chess DNA share card completely offline using HTML5 2D Canvas.
 */
export function renderWizardDnaCardCanvas(
  report: WizardDnaReport,
  profile: PlayerProfile,
): HTMLCanvasElement {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const hasArchmage = profile.profileBorder === ARCHMAGE_PROFILE_BORDER_ID;
  const hasCampaignBadge = profile.unlockedBadges.includes(CAMPAIGN_COMPLETION_BADGE_ID);
  const accent = report.archetype.accentHex || '#D4AF37';

  // 1. Deep Obsidian Cathedral background with subtle warm radial bloom
  ctx.fillStyle = '#0B0D14';
  ctx.fillRect(0, 0, W, H);

  const radial = ctx.createRadialGradient(W * 0.5, H * 0.42, 40, W * 0.5, H * 0.42, 680);
  radial.addColorStop(0, hasArchmage ? 'rgba(212, 175, 55, 0.16)' : 'rgba(212, 175, 55, 0.11)');
  radial.addColorStop(0.52, 'rgba(23, 29, 46, 0.45)');
  radial.addColorStop(1, 'rgba(11, 13, 20, 0)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, W, H);

  // Subtle corner filigree border frame
  drawRoundedRect(ctx, 36, 36, W - 72, H - 72, 34);
  ctx.strokeStyle = hasArchmage ? 'rgba(246, 211, 101, 0.65)' : 'rgba(212, 175, 55, 0.34)';
  ctx.lineWidth = hasArchmage ? 3 : 2;
  ctx.stroke();

  if (hasArchmage) {
    drawRoundedRect(ctx, 50, 50, W - 100, H - 100, 26);
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // 2. Top Brand & Player Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#D4AF37';
  ctx.font = '700 22px "Cinzel", Georgia, serif';
  ctx.fillText('ARCANE GAMBIT  ·  WIZARD’S CHESS DNA', W / 2, 114);

  const playerDisplay = (profile.displayName || 'Wizard').trim().slice(0, 22);
  ctx.fillStyle = '#F3EFE6';
  ctx.font = '700 46px "Cinzel", Georgia, serif';
  ctx.fillText(playerDisplay, W / 2, 174);

  // Unboxed metadata line
  const metaParts = [
    `${profile.elo} ELO`,
    `${profile.wins}W · ${profile.draws}D · ${profile.losses}L`,
    `${report.matchesAnalyzed} ${report.matchesAnalyzed === 1 ? 'Match' : 'Matches'} Analyzed`,
  ];
  if (hasArchmage || hasCampaignBadge) {
    metaParts.unshift('ARCHMAGE');
  }
  ctx.fillStyle = '#A9B1C2';
  ctx.font = '600 22px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText(metaParts.join('   ·   '), W / 2, 218);

  // Hairline divider
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(120, 252);
  ctx.lineTo(W - 120, 252);
  ctx.stroke();

  // 3. Playstyle Archetype Banner
  ctx.fillStyle = accent;
  ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    report.isProvisional ? 'PROVISIONAL ARCHETYPE' : 'DOMINANT PLAYSTYLE ARCHETYPE',
    W / 2,
    298,
  );

  ctx.fillStyle = '#F3EFE6';
  ctx.font = '700 52px "Cinzel", Georgia, serif';
  ctx.fillText(report.archetype.title, W / 2, 358);

  ctx.fillStyle = '#B8C0D0';
  ctx.font = '500 23px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(report.archetype.subtitle, W / 2, 398);

  // 4. High-DPI 5-Axis Tactical Radar Chart
  const cx = W / 2;
  const cy = 695;
  const radius = 225;
  const axes = report.axes;
  const count = axes.length;

  const angleFor = (idx: number) => -Math.PI / 2 + (idx * Math.PI * 2) / count;
  const pointFor = (idx: number, ratio: number) => {
    const a = angleFor(idx);
    return {
      x: cx + Math.cos(a) * radius * ratio,
      y: cy + Math.sin(a) * radius * ratio,
    };
  };

  // Concentric pentagon web rings (20%, 40%, 60%, 80%, 100%)
  for (let ring = 1; ring <= 5; ring++) {
    const ratio = ring / 5;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const p = pointFor(i, ratio);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
    ctx.strokeStyle = ring === 5 ? 'rgba(212, 175, 55, 0.34)' : 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = ring === 5 ? 2 : 1.25;
    ctx.stroke();
  }

  // Radial spokes
  for (let i = 0; i < count; i++) {
    const outer = pointFor(i, 1);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(outer.x, outer.y);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1.25;
    ctx.stroke();
  }

  // Filled Radar Polygon
  const polyGrad = ctx.createRadialGradient(cx, cy, 12, cx, cy, radius);
  polyGrad.addColorStop(0, 'rgba(232, 201, 103, 0.38)');
  polyGrad.addColorStop(1, 'rgba(27, 173, 166, 0.18)');

  ctx.beginPath();
  for (let i = 0; i < count; i++) {
    const ratio = Math.max(0.08, axes[i].score / 100);
    const p = pointFor(i, ratio);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  ctx.closePath();
  ctx.fillStyle = polyGrad;
  ctx.fill();
  ctx.strokeStyle = '#E8C967';
  ctx.lineWidth = 4;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Vertex Nodes & Axis Labels + Numeric Scores
  for (let i = 0; i < count; i++) {
    const axis = axes[i];
    const ratio = Math.max(0.08, axis.score / 100);
    const pt = pointFor(i, ratio);
    const isStrongest = report.hasData && axis.id === report.strongestAxis;
    const isWeakest = report.hasData && axis.id === report.weakestAxis;

    // Glow halo
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, isStrongest ? 13 : 9, 0, Math.PI * 2);
    ctx.fillStyle = isStrongest
      ? 'rgba(232, 201, 103, 0.35)'
      : isWeakest
        ? 'rgba(229, 143, 42, 0.32)'
        : 'rgba(232, 201, 103, 0.22)';
    ctx.fill();

    // Solid dot
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, isStrongest ? 7 : 5.5, 0, Math.PI * 2);
    ctx.fillStyle = isWeakest ? '#E58F2A' : '#F6D365';
    ctx.fill();

    // Axis label positioned cleanly outside the pentagon
    const labelPos = pointFor(i, 1.24);
    let lx = labelPos.x;
    let ly = labelPos.y;
    if (i === 0) {
      ly -= 10;
    } else if (i === 1) {
      lx += 24;
      ly -= 4;
    } else if (i === 4) {
      lx -= 24;
      ly -= 4;
    } else if (i === 2) {
      lx += 14;
      ly += 16;
    } else if (i === 3) {
      lx -= 14;
      ly += 16;
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#F3EFE6';
    ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(axis.shortLabel.toUpperCase(), lx, ly);

    ctx.fillStyle = isWeakest ? '#F0C15C' : '#E8C967';
    ctx.font = '700 26px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText(String(axis.score), lx, ly + 31);
  }

  // 5. Compact Stat Strip
  const stripY = 1018;
  drawRoundedRect(ctx, 84, stripY, W - 168, 92, 18);
  ctx.fillStyle = 'rgba(20, 24, 36, 0.92)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const stats = [
    { label: 'AVG ACCURACY', value: report.hasData ? `${report.overallAccuracy}%` : '—' },
    { label: 'BRILLIANT (!!)', value: String(report.brilliantCount) },
    { label: 'MOVES PROFILED', value: String(report.playerMovesAnalyzed) },
  ];
  const colW = (W - 168) / stats.length;
  stats.forEach((st, idx) => {
    const sx = 84 + colW * idx + colW / 2;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#E8C967';
    ctx.font = '700 30px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText(st.value, sx, stripY + 46);
    ctx.fillStyle = '#8B95AA';
    ctx.font = '600 16px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(st.label, sx, stripY + 74);
  });

  // 6. #1 Weakness Focus Box
  const focusY = 1134;
  drawRoundedRect(ctx, 84, focusY, W - 168, 114, 18);
  ctx.fillStyle = 'rgba(24, 29, 43, 0.9)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#F0C15C';
  ctx.font = '700 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `#1 TRAINING FOCUS · ${report.prescription.weakestLabel.toUpperCase()}`,
    114,
    focusY + 38,
  );

  ctx.fillStyle = '#D6DBE6';
  ctx.font = '500 21px "Plus Jakarta Sans", system-ui, sans-serif';
  const wrapped = wrapText(ctx, report.prescription.diagnosis, W - 228, 2);
  wrapped.forEach((line, idx) => {
    ctx.fillText(line, 114, focusY + 70 + idx * 28);
  });

  // Footer
  ctx.textAlign = 'center';
  ctx.fillStyle = '#6E788E';
  ctx.font = '600 19px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText('COMPARE YOUR CHESS DNA  ·  ARCANE GAMBIT OFFLINE 3D CHESS', W / 2, H - 56);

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
  const canvas = renderWizardDnaCardCanvas(report, profile);
  const blob = await canvasToPngBlob(canvas);
  const filename = 'arcane-gambit-chess-dna.png';

  const shareText = `My Arcane Gambit Chess DNA: ${report.archetype.title} (${profile.elo} Elo) — Opening ${report.axes[0].score} · Tactics ${report.axes[1].score} · Endgame ${report.axes[2].score} · Fortress ${report.axes[3].score} · Aggression ${report.axes[4].score}. Compare yours!`;

  if (blob && typeof File !== 'undefined' && typeof navigator !== 'undefined' && navigator.share) {
    try {
      const file = new File([blob], filename, { type: 'image/png' });
      const canShareFiles =
        typeof navigator.canShare === 'function' ? navigator.canShare({ files: [file] }) : false;

      if (canShareFiles) {
        await navigator.share({
          title: `Arcane Gambit · ${report.archetype.title}`,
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
