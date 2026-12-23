import { fitText, wrapText } from './cardText';
import { drawBoard, drawPiece, INK, loadCardArt, newCard, block, text, title, write } from './cardCanvas';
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
  drawBoard(ctx, last?.fenAfter ?? START, summary.playerColor, 38, 304, 748, last ? [last.from, last.to] : []);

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
    const y = 294 + i * 195;
    block(ctx, 816, y, 232, 183, 'slab');
    write(ctx, name, 842, y + 54, text(28), INK.mute);
    write(ctx, value, 842, y + 138, text(70, 700), INK.ivory);
    if (extra) {
      const width = ctx.measureText(value).width;
      const tint = extra.startsWith('+') ? INK.win : extra.startsWith('-') ? INK.danger : INK.mute;
      write(ctx, extra, 842 + width + 12, y + 138, text(30, 700), tint);
    }
  });
  // The last square is gold when there is something to be proud of
  const honour = trophies > 0 ? (trophies === 1 ? 'Tournament winner' : `${trophies} trophies won`) : isTouchMoveWin ? 'Touch-move win' : null;
  block(ctx, 816, 879, 232, 183, honour ? 'gold' : 'slab');
  if (honour) {
    ctx.font = title(38);
    ctx.fillStyle = INK.void;
    const words = wrapText(ctx, honour, 190, 3);
    words.forEach((word, i) => ctx.fillText(word, 842, 982 + (i - (words.length - 1) / 2) * 44));
  } else {
    const own = getOwnResult(summary);
    drawPiece(ctx, own === 'win' ? 'q' : own === 'loss' ? 'p' : 'n', 'w', 846, 884, 172);
  }

  // Who played
  const sides = [
    { name: playerDisplayName.trim() || 'You', accuracy: isWhite ? summary.whiteAccuracy : summary.blackAccuracy, white: isWhite },
    { name: summary.rivalName || summary.botName, accuracy: isWhite ? summary.blackAccuracy : summary.whiteAccuracy, white: !isWhite },
  ];
  sides.forEach(({ name, accuracy, white }, i) => {
    const x = 28 + i * 520;
    const ink = white ? INK.void : INK.ivory;
    block(ctx, x, 1090, 504, 228, white ? 'pearl' : 'lit');
    drawPiece(ctx, 'k', white ? 'w' : 'b', x + 322, 1140, 180);
    const label = fitText(ctx, name, 440, 40, 26, (size) => text(size, 700));
    ctx.fillStyle = ink;
    ctx.fillText(label, x + 34, 1148);
    write(ctx, `${accuracy}%`, x + 34, 1242, text(88, 700), ink);
    write(ctx, 'accuracy', x + 34, 1286, text(28), ink);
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
  await loadCardArt();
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
