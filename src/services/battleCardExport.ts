import { fitText, wrapText } from './cardText';
import { drawBoard, drawPiece, INK, loadCardFonts, newCard, square, text, title, write } from './cardCanvas';
import { say } from '../i18n/language';
import { shouldAwardIronmanLaurel } from '../chess/competitiveRules';
import type { MatchSummary } from '../chess/types';
import { getOwnResult, getResultTitle } from '../chess/review';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

/** The picture of a finished game (1080x1350): the last position, who played, and how well. */
export function renderWhatsAppBattleCardCanvas(summary: MatchSummary, playerDisplayName: string, grandPrixTrophies = 0): HTMLCanvasElement {
  const { canvas, ctx } = newCard();
  const trophies = Math.max(summary.grandPrixTrophiesTotal ?? 0, grandPrixTrophies, summary.grandPrixWonTournament ? 1 : 0);
  const isTouchMoveWin = shouldAwardIronmanLaurel(summary.result, summary.ironmanTouchMove);
  const last = summary.moves[summary.moves.length - 1];
  const isWhite = summary.playerColor === 'w';

  // What happened
  square(ctx, 0, 0, 1080, 290, INK.edge);
  write(ctx, 'Arcane Gambit', 48, 74, title(34), INK.gold);
  write(ctx, 'Free chess, online and offline', 1032, 74, text(26), INK.mute, 'right');
  const headline = summary.result === 'draw' ? 'Draw' : getResultTitle(summary);
  const fitted = fitText(ctx, headline, 984, 104, 56, title);
  ctx.fillStyle = INK.ivory;
  ctx.textAlign = 'left';
  ctx.fillText(fitted, 48, 188);
  const reason = [summary.resultReason, summary.openingName].filter((part) => part && part !== headline).join('. ');
  const line = fitText(ctx, reason || 'Game over', 984, 34, 26, text);
  ctx.fillStyle = INK.soft;
  ctx.fillText(line, 48, 246);

  // Where it ended
  drawBoard(ctx, last?.fenAfter ?? START, summary.playerColor, 0, 290, 800, last ? [last.from, last.to] : []);

  // The numbers, on the squares beside the board
  const facts: [string, string, string?][] = [
    summary.unrated || summary.eloDelta === 0
      ? ['Rating', `${summary.eloAfter}`]
      : ['Rating', `${summary.eloAfter}`, `${summary.eloDelta > 0 ? '+' : ''}${summary.eloDelta}`],
    ['Moves', `${Math.max(1, Math.ceil(summary.totalPlies / 2))}`],
    summary.grandPrixRound
      ? ['Tournament', `${summary.grandPrixRound}/5`, 'round']
      : summary.towerFloor
        ? ['Tower', `${summary.towerFloor}/6`, 'floor']
        : summary.moves.some((m) => m.color === summary.playerColor && m.classification === 'brilliant')
          ? ['Brilliant', `${summary.moves.filter((m) => m.color === summary.playerColor && m.classification === 'brilliant').length}`]
          : ['Best moves', `${summary.moves.filter((m) => m.color === summary.playerColor && m.classification === 'best').length}`],
  ];
  facts.forEach(([name, value, extra], i) => {
    const y = 290 + i * 200;
    square(ctx, 800, y, 280, 200, i % 2 ? INK.tile2 : INK.tile);
    write(ctx, name, 832, y + 56, text(28), INK.mute);
    write(ctx, value, 832, y + 138, text(76, 700), INK.ivory);
    if (extra) {
      const width = ctx.measureText(value).width;
      const tint = extra.startsWith('+') ? INK.win : extra.startsWith('-') ? INK.danger : INK.mute;
      write(ctx, extra, 832 + width + 14, y + 138, text(30, 700), tint);
    }
  });
  // The last square is gold when there is something to be proud of
  const honour = trophies > 0 ? (trophies === 1 ? 'Tournament winner' : `${trophies} trophies won`) : isTouchMoveWin ? 'Touch-move win' : null;
  square(ctx, 800, 890, 280, 200, honour ? INK.gold : INK.tile2);
  if (honour) {
    ctx.font = title(40);
    ctx.fillStyle = INK.void;
    const words = wrapText(ctx, honour, 230, 3);
    words.forEach((word, i) => ctx.fillText(word, 832, 1004 + (i - (words.length - 1) / 2) * 44));
  } else {
    const own = getOwnResult(summary);
    drawPiece(ctx, own === 'win' ? 'q' : own === 'loss' ? 'p' : 'n', 'w', 856, 906, 168, INK.ivory, INK.void);
  }

  // Who played
  const sides = [
    { name: playerDisplayName.trim() || 'You', accuracy: isWhite ? summary.whiteAccuracy : summary.blackAccuracy, white: isWhite },
    { name: summary.rivalName || summary.botName, accuracy: isWhite ? summary.blackAccuracy : summary.whiteAccuracy, white: !isWhite },
  ];
  sides.forEach(({ name, accuracy, white }, i) => {
    const x = i * 540;
    const ink = white ? INK.void : INK.ivory;
    square(ctx, x, 1090, 540, 260, white ? INK.sand : INK.slate);
    const label = fitText(ctx, name, 444, 44, 28, (size) => text(size, 700));
    ctx.fillStyle = ink;
    ctx.fillText(label, x + 48, 1158);
    write(ctx, `${accuracy}%`, x + 48, 1264, text(96, 700), ink);
    write(ctx, 'accuracy', x + 48, 1310, text(30), ink);
  });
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
  grandPrixTrophies = 0,
): Promise<'shared' | 'downloaded' | 'cancelled'> {
  await loadCardFonts();
  const canvas = renderWhatsAppBattleCardCanvas(summary, playerDisplayName, grandPrixTrophies);
  const blob = await canvasToPngBlob(canvas);
  const isIronmanWin = shouldAwardIronmanLaurel(summary.result, summary.ironmanTouchMove);
  const totalTrophies = Math.max(summary.grandPrixTrophiesTotal ?? 0, grandPrixTrophies);
  const isChampion = Boolean(summary.grandPrixWonTournament || totalTrophies > 0);
  const filename = isChampion
    ? 'arcane-gambit-tournament.png'
    : isIronmanWin
      ? 'arcane-gambit-touch-move.png'
      : 'arcane-gambit-game.png';

  const playerAcc = summary.playerColor === 'w' ? summary.whiteAccuracy : summary.blackAccuracy;
  const opp = summary.rivalName || summary.botName;
  const line =
    getOwnResult(summary) === 'win'
      ? say('I won against {0} on Arcane Gambit, with {1}% accuracy.', opp, playerAcc)
      : summary.result === 'draw'
        ? say('I drew with {0} on Arcane Gambit, with {1}% accuracy.', opp, playerAcc)
        : say('I lost to {0} on Arcane Gambit, with {1}% accuracy.', opp, playerAcc);
  const shareText = `${line}${summary.shareHashUrl ? `\n${summary.shareHashUrl}` : ''}`;

  if (blob && typeof File !== 'undefined' && typeof navigator !== 'undefined' && navigator.share) {
    try {
      const file = new File([blob], filename, { type: 'image/png' });
      const canShareFiles =
        typeof navigator.canShare === 'function' ? navigator.canShare({ files: [file] }) : false;

      if (canShareFiles) {
        await navigator.share({
          title: 'Arcane Gambit',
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
