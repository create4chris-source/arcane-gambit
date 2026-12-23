import { Chess, type Move, type PieceSymbol, type Square } from 'chess.js';

export type VoiceParseResult =
  | {
      status: 'matched';
      move: Move;
      spokenLabel: string;
    }
  | {
      status: 'promotion_choice';
      promotion: PieceSymbol;
      spokenLabel: string;
    }
  | {
      status: 'ambiguous';
      candidates: Move[];
      candidateSquares: Square[];
      prompt: string;
    }
  | {
      status: 'illegal';
      reason: string;
    }
  | {
      status: 'unrecognized';
      raw: string;
    };

export interface ParseVoiceOptions {
  /** If Touch-Move Ironman has locked a square, restrict legal moves to that piece. */
  touchMoveLockedSquare?: Square | null;
  /** If the Promotion chooser modal is open, allow standalone "Promote to Queen" replies. */
  hasPendingPromotion?: boolean;
}

const PIECE_DISPLAY_NAME: Record<PieceSymbol, string> = {
  p: 'Pawn',
  n: 'Knight',
  b: 'Bishop',
  r: 'Rook',
  q: 'Queen',
  k: 'King',
};

const PIECE_SYNONYMS: Record<string, PieceSymbol> = {
  // Knight
  knight: 'n',
  knights: 'n',
  night: 'n',
  nights: 'n',
  nite: 'n',
  nites: 'n',
  horse: 'n',
  horsey: 'n',
  horsie: 'n',
  jumper: 'n',
  // Queen
  queen: 'q',
  queens: 'q',
  kween: 'q',
  quinn: 'q',
  // King
  king: 'k',
  kings: 'k',
  // Bishop
  bishop: 'b',
  bishops: 'b',
  bish: 'b',
  // Rook
  rook: 'r',
  rooks: 'r',
  rock: 'r',
  rocks: 'r',
  brook: 'r',
  crook: 'r',
  ruck: 'r',
  tower: 'r',
  // Pawn
  pawn: 'p',
  pawns: 'p',
  pond: 'p',
  prawn: 'p',
  porn: 'p',
  born: 'p',
};

const FILE_SYNONYMS: Record<string, string> = {
  a: 'a',
  ay: 'a',
  eh: 'a',
  hey: 'a',
  aye: 'a',
  alpha: 'a',
  able: 'a',

  b: 'b',
  be: 'b',
  bee: 'b',
  bravo: 'b',

  c: 'c',
  see: 'c',
  sea: 'c',
  si: 'c',
  charlie: 'c',

  d: 'd',
  dee: 'd',
  de: 'd',
  delta: 'd',

  e: 'e',
  ee: 'e',
  eat: 'e',
  each: 'e',
  east: 'e',
  echo: 'e',
  eve: 'e',
  he: 'e',

  f: 'f',
  ef: 'f',
  eff: 'f',
  foxtrot: 'f',
  fox: 'f',

  g: 'g',
  gee: 'g',
  ji: 'g',
  golf: 'g',

  h: 'h',
  aitch: 'h',
  ache: 'h',
  age: 'h',
  hotel: 'h',
};

const RANK_SYNONYMS: Record<string, string> = {
  '1': '1',
  one: '1',
  won: '1',
  first: '1',

  '2': '2',
  two: '2',
  too: '2',
  second: '2',

  '3': '3',
  three: '3',
  tree: '3',
  free: '3',
  third: '3',

  '4': '4',
  four: '4',
  for: '4',
  fore: '4',
  fourth: '4',

  '5': '5',
  five: '5',
  fifth: '5',

  '6': '6',
  six: '6',
  sicks: '6',
  sixth: '6',

  '7': '7',
  seven: '7',
  seventh: '7',

  '8': '8',
  eight: '8',
  ate: '8',
  eighth: '8',
};

const CAPTURE_WORDS = new Set([
  'takes',
  'take',
  'captures',
  'capture',
  'captured',
  'kills',
  'kill',
  'eats',
  'x',
  'by',
]);

const CONNECTOR_WORDS = new Set([
  'to',
  'on',
  'at',
  'into',
  'onto',
  'from',
  'the',
  'my',
  'move',
  'play',
  'goes',
  'go',
  'put',
  'file',
  'rank',
  'square',
  'equals',
  'equal',
  'as',
  'with',
  'check',
  'checkmate',
  'mate',
]);

const PROMOTION_TRIGGER_WORDS = new Set([
  'promote',
  'promotes',
  'promoted',
  'promotion',
  'make',
  'become',
  'becomes',
  'equals',
]);

const PROMOTABLE_PIECES = new Set<PieceSymbol>(['q', 'r', 'b', 'n']);

/**
 * Clean raw Web Speech transcript and normalize common multi-word phonetic quirks
 * before token parsing.
 */
export function normalizeVoiceTranscript(raw: string): string {
  let text = raw
    .toLowerCase()
    .replace(/[.,!?;:'"()[\]{}]/g, ' ')
    .replace(/[-–—/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!text) return '';

  // Normalize common multi-word speech-to-text quirks
  const phraseReplacements: [RegExp, string][] = [
    [/\bking\s*side\b/g, 'kingside'],
    [/\bqueen\s*side\b/g, 'queenside'],
    [/\bshort\s+castle\b/g, 'castle kingside'],
    [/\blong\s+castle\b/g, 'castle queenside'],
    [/\bkingside\s+castle\b/g, 'castle kingside'],
    [/\bqueenside\s+castle\b/g, 'castle queenside'],
    [/\bcastles?\s+short\b/g, 'castle kingside'],
    [/\bcastles?\s+long\b/g, 'castle queenside'],
    [/\bcastles?\s+kingside\b/g, 'castle kingside'],
    [/\bcastles?\s+queenside\b/g, 'castle queenside'],
    [/\b(?:o|oh|zero)\s+(?:o|oh|zero)\s+(?:o|oh|zero)\b/g, 'castle queenside'],
    [/\b(?:o|oh|zero)\s+(?:o|oh|zero)\b/g, 'castle kingside'],
    // Compound phonetic squares (e.g., "before" -> "b4", "seafood" -> "c4")
    [/\bbefore\b/g, 'b4'],
    [/\bseafood\b/g, 'c4'],
    [/\bsee\s+for\b/g, 'c4'],
    [/\bsea\s+for\b/g, 'c4'],
    [/\beat\s+for\b/g, 'e4'],
    [/\bpush\s+up\b/g, 'bishop'],
    [/\bk\s+night\b/g, 'knight'],
    // Clean split algebraic tokens like "n f 3" or "q x d 7" stay tokenizable naturally
  ];

  for (const [pattern, replacement] of phraseReplacements) {
    text = text.replace(pattern, replacement);
  }

  return text.replace(/\s+/g, ' ').trim();
}

function isSquareToken(token: string): token is Square {
  return /^[a-h][1-8]$/.test(token);
}

interface ParsedIntent {
  castle?: 'kingside' | 'queenside' | 'any';
  piece?: PieceSymbol;
  isCapture: boolean;
  squares: Square[];
  fromFile?: string;
  fromRank?: string;
  promotion?: PieceSymbol;
  /** The only piece named came after the squares, as in "e8 knight". */
  pieceIsLast?: boolean;
  hasPromotionKeyword: boolean;
  sanCandidate?: string;
}

/**
 * Extract structured chess move intent from a normalized speech string.
 */
function extractMoveIntent(normalized: string): ParsedIntent {
  const intent: ParsedIntent = {
    isCapture: false,
    squares: [],
    hasPromotionKeyword: false,
  };

  if (!normalized) return intent;

  // Castling detection
  if (/\bcastle\s+queenside\b/.test(normalized) || /\bqueenside\b/.test(normalized)) {
    intent.castle = 'queenside';
    return intent;
  }
  if (/\bcastle\s+kingside\b/.test(normalized) || /\bkingside\b/.test(normalized)) {
    intent.castle = 'kingside';
    return intent;
  }
  if (/^\s*castles?\s*$/.test(normalized)) {
    intent.castle = 'any';
    return intent;
  }

  const rawTokens = normalized.split(' ').filter(Boolean);

  // Expand compact UCI / SAN-like tokens (e.g. "e2e4", "nf3", "qxd7", "ngf3", "bxc4")
  const tokens: string[] = [];
  for (const tok of rawTokens) {
    if (/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(tok)) {
      tokens.push(tok.slice(0, 2), tok.slice(2, 4));
      if (tok.length === 5) {
        tokens.push('promote', tok[4]);
      }
      continue;
    }
    const sanMatch = tok.match(/^([nbrqk])([a-h])?([1-8])?(x)?([a-h][1-8])(?:=?([qrbn]))?$/);
    if (sanMatch) {
      const pieceMap: Record<string, string> = {
        n: 'knight',
        b: 'bishop',
        r: 'rook',
        q: 'queen',
        k: 'king',
      };
      tokens.push(pieceMap[sanMatch[1]]);
      if (sanMatch[2]) tokens.push(sanMatch[2]);
      if (sanMatch[3]) tokens.push(sanMatch[3]);
      if (sanMatch[4]) tokens.push('takes');
      tokens.push(sanMatch[5]);
      if (sanMatch[6]) tokens.push('promote', sanMatch[6]);
      intent.sanCandidate = tok;
      continue;
    }
    const pawnCapMatch = tok.match(/^([a-h])x([a-h][1-8])(?:=?([qrbn]))?$/);
    if (pawnCapMatch) {
      tokens.push(pawnCapMatch[1], 'takes', pawnCapMatch[2]);
      if (pawnCapMatch[3]) tokens.push('promote', pawnCapMatch[3]);
      continue;
    }
    tokens.push(tok);
  }

  // Track lone file/rank hints for disambiguation (e.g. "G Knight to F3", "Knight G to F3", "Rank 1 Rook to E2")
  const strayFiles: string[] = [];
  const strayRanks: string[] = [];
  let inPromotionZone = false;

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    const next = tokens[i + 1];

    // Promotion keyword triggers promotion piece parsing for subsequent piece words
    if (PROMOTION_TRIGGER_WORDS.has(tok)) {
      intent.hasPromotionKeyword = true;
      inPromotionZone = true;
      continue;
    }

    // Direct 2-char square like "f3", "e4", "d7"
    if (isSquareToken(tok)) {
      intent.squares.push(tok);
      continue;
    }

    // Capture word ("takes", "captures", "x")
    if (CAPTURE_WORDS.has(tok)) {
      intent.isCapture = true;
      continue;
    }

    // Check piece synonym FIRST when it's unambiguous (note: "b" is a file, not bishop; "n" is not a file)
    if (tok in PIECE_SYNONYMS) {
      const pieceSym = PIECE_SYNONYMS[tok];
      if (inPromotionZone && PROMOTABLE_PIECES.has(pieceSym)) {
        intent.promotion = pieceSym;
        inPromotionZone = false;
      } else if (!intent.piece) {
        intent.piece = pieceSym;
        intent.pieceIsLast = intent.squares.length > 0;
      } else if (intent.squares.length > 0 && PROMOTABLE_PIECES.has(pieceSym)) {
        // e.g. "pawn to e8 queen" without explicit "promote"
        intent.promotion = pieceSym;
      }
      continue;
    }

    // Single-letter promotion code after promote keyword ("promote q")
    if (inPromotionZone && PROMOTABLE_PIECES.has(tok as PieceSymbol)) {
      intent.promotion = tok as PieceSymbol;
      inPromotionZone = false;
      continue;
    }

    // Try combining current token (file) + next token (rank) into a square, e.g. "see 4" -> "c4", "eat 4" -> "e4", "bee 5" -> "b5", "e to" -> "e2"
    const fileLetter = FILE_SYNONYMS[tok] ?? (tok === 'the' && next && next in RANK_SYNONYMS ? 'd' : undefined);
    if (fileLetter && next) {
      // Handle "to" as rank '2' ONLY when it's not a connector before another square/file (e.g. "e to" -> "e2", whereas "g to f3" -> file g then f3)
      let rankDigit = RANK_SYNONYMS[next];
      if (!rankDigit && next === 'to') {
        const afterNext = tokens[i + 2];
        const nextIsConnector =
          afterNext !== undefined &&
          (isSquareToken(afterNext) ||
            afterNext in FILE_SYNONYMS ||
            afterNext in PIECE_SYNONYMS ||
            PROMOTION_TRIGGER_WORDS.has(afterNext));
        if (!nextIsConnector) {
          rankDigit = '2';
        }
      }
      if (rankDigit) {
        intent.squares.push((fileLetter + rankDigit) as Square);
        i++; // consumed rank token
        continue;
      }
    }

    // Ignore pure connector words
    if (CONNECTOR_WORDS.has(tok)) {
      continue;
    }

    // Standalone file letter/phonetic (e.g. "G Knight to F3", "D takes E5", "Knight G to F3")
    if (tok in FILE_SYNONYMS) {
      strayFiles.push(FILE_SYNONYMS[tok]);
      continue;
    }

    // Standalone rank digit/word (e.g. "Rook 1 to E2", "Rank 3 Knight to E4")
    if (tok in RANK_SYNONYMS) {
      strayRanks.push(RANK_SYNONYMS[tok]);
      continue;
    }
  }

  // Assign disambiguator file/rank when a destination square exists
  if (intent.squares.length === 1) {
    if (strayFiles.length > 0) {
      intent.fromFile = strayFiles[0];
    }
    if (strayRanks.length > 0) {
      intent.fromRank = strayRanks[0];
    }
  }

  return intent;
}

function formatMoveSpokenLabel(mv: Move): string {
  if (mv.flags.includes('k')) return 'Castle Kingside';
  if (mv.flags.includes('q')) return 'Castle Queenside';
  const pieceName = PIECE_DISPLAY_NAME[mv.piece];
  const verb = mv.captured || mv.flags.includes('e') ? 'takes' : 'to';
  const promo = mv.promotion ? ` = ${PIECE_DISPLAY_NAME[mv.promotion]}` : '';
  return `${pieceName} ${verb} ${mv.to}${promo}`;
}

function buildDisambiguationPrompt(candidates: Move[]): string {
  if (candidates.length === 0) return 'Multiple moves match. Specify the starting square.';
  const first = candidates[0];
  const pieceName = PIECE_DISPLAY_NAME[first.piece];
  const destUpper = first.to.toUpperCase();

  // Check if all candidates share the same piece type
  const samePiece = candidates.every((c) => c.piece === first.piece);
  if (samePiece) {
    const uniqueFiles = new Set(candidates.map((c) => c.from[0]));
    if (uniqueFiles.size === candidates.length) {
      const exampleFile = first.from[0].toUpperCase();
      return `Which ${pieceName}? Say '${exampleFile} ${pieceName} to ${destUpper}'`;
    }
    const uniqueRanks = new Set(candidates.map((c) => c.from[1]));
    if (uniqueRanks.size === candidates.length) {
      const exampleRank = first.from[1];
      return `Which ${pieceName}? Say '${pieceName} ${exampleRank} to ${destUpper}'`;
    }
  }

  // Fallback: specify origin square cleanly
  return `Which piece? Say '${first.from.toUpperCase()} to ${destUpper}'`;
}

/**
 * Parse a spoken chess command against the current FEN position and resolve
 * it to an exact legal chess.js Move, a promotion choice, an ambiguity prompt,
 * an illegal feedback message, or unrecognized noise.
 */
export function parseVoiceCommand(
  fen: string,
  transcript: string,
  options: ParseVoiceOptions = {},
): VoiceParseResult {
  const normalized = normalizeVoiceTranscript(transcript);
  if (!normalized) {
    return { status: 'unrecognized', raw: transcript };
  }

  const chess = new Chess(fen);
  let legalMoves = chess.moves({ verbose: true });

  // Respect Touch-Move Ironman lock if active
  if (options.touchMoveLockedSquare) {
    const lockedMoves = legalMoves.filter((m) => m.from === options.touchMoveLockedSquare);
    if (lockedMoves.length > 0) {
      legalMoves = lockedMoves;
    }
  }

  const intent = extractMoveIntent(normalized);
  const { piece, squares } = intent;

  if (piece && PROMOTABLE_PIECES.has(piece) && !intent.promotion) {
    if (options.hasPendingPromotion && squares.length === 0) {
      // The question "which piece?" is on the screen, so its name is a full answer
      intent.promotion = piece;
      intent.hasPromotionKeyword = true;
    } else if (
      intent.pieceIsLast &&
      legalMoves.some((m) => m.promotion && m.to === squares[squares.length - 1] && (squares.length === 1 || m.from === squares[0]))
    ) {
      // "e7 to e8 knight" names what the pawn becomes, not what moves
      intent.promotion = piece;
      intent.piece = 'p';
    }
  }

  // 1. Standalone promotion reply (e.g., "Promote to Queen" while promotion dialog is open OR only 1 pawn can promote)
  if (intent.hasPromotionKeyword && intent.promotion && intent.squares.length === 0) {
    if (options.hasPendingPromotion) {
      return {
        status: 'promotion_choice',
        promotion: intent.promotion,
        spokenLabel: `Promote to ${PIECE_DISPLAY_NAME[intent.promotion]}`,
      };
    }
    const promoMoves = legalMoves.filter((m) => m.promotion === intent.promotion);
    if (promoMoves.length === 1) {
      return {
        status: 'matched',
        move: promoMoves[0],
        spokenLabel: formatMoveSpokenLabel(promoMoves[0]),
      };
    }
    if (promoMoves.length > 1) {
      const candidateSquares = Array.from(new Set(promoMoves.map((m) => m.from)));
      return {
        status: 'ambiguous',
        candidates: promoMoves,
        candidateSquares,
        prompt: `Which pawn? Say '${promoMoves[0].from.toUpperCase()} to ${promoMoves[0].to.toUpperCase()} ${PIECE_DISPLAY_NAME[intent.promotion]}'`,
      };
    }
    return {
      status: 'illegal',
      reason: `No legal promotion to ${PIECE_DISPLAY_NAME[intent.promotion]} right now`,
    };
  }

  // 2. Castling commands
  if (intent.castle) {
    const castleMoves = legalMoves.filter((m) => {
      if (intent.castle === 'kingside') return m.flags.includes('k');
      if (intent.castle === 'queenside') return m.flags.includes('q');
      return m.flags.includes('k') || m.flags.includes('q');
    });

    if (castleMoves.length === 1) {
      return {
        status: 'matched',
        move: castleMoves[0],
        spokenLabel: formatMoveSpokenLabel(castleMoves[0]),
      };
    }
    if (castleMoves.length > 1) {
      return {
        status: 'ambiguous',
        candidates: castleMoves,
        candidateSquares: Array.from(new Set(castleMoves.map((m) => m.from))),
        prompt: `Kingside or Queenside? Say 'Castle kingside'`,
      };
    }
    const label =
      intent.castle === 'kingside'
        ? 'Castle kingside'
        : intent.castle === 'queenside'
          ? 'Castle queenside'
          : 'Castling';
    return {
      status: 'illegal',
      reason: `${label} is not legal in this position`,
    };
  }

  // 3. Direct square-to-square move (e.g., "g1 to f3", "e2 e4", "knight from g1 to f3")
  if (intent.squares.length >= 2) {
    const fromSq = intent.squares[0];
    const toSq = intent.squares[1];
    let matches = legalMoves.filter((m) => m.from === fromSq && m.to === toSq);
    if (intent.piece) {
      const pieceFiltered = matches.filter((m) => m.piece === intent.piece);
      if (pieceFiltered.length > 0) matches = pieceFiltered;
    }

    if (matches.length > 0) {
      const resolved = resolvePromotionVariant(matches, intent.promotion);
      return {
        status: 'matched',
        move: resolved,
        spokenLabel: formatMoveSpokenLabel(resolved),
      };
    }

    return {
      status: 'illegal',
      reason: `Illegal move: ${fromSq.toUpperCase()} to ${toSq.toUpperCase()}`,
    };
  }

  // 4. Destination square specified (e.g., "Knight to F3", "Night F3", "E4", "Queen takes D7", "G Knight to F3", "C takes D5")
  if (intent.squares.length === 1) {
    const destSq = intent.squares[0];
    let candidates = legalMoves.filter((m) => m.to === destSq);

    // Filter by piece type when spoken (or default to pawn if NO piece was spoken and only pawns vs pieces exist)
    if (intent.piece) {
      candidates = candidates.filter((m) => m.piece === intent.piece);
    } else if (intent.fromFile) {
      // e.g., "d takes e5" or "e captures d5" -> check pawn moves from that file first, then any piece from that file
      const pawnFromFile = candidates.filter((m) => m.piece === 'p' && m.from[0] === intent.fromFile);
      if (pawnFromFile.length > 0) {
        candidates = pawnFromFile;
      } else {
        candidates = candidates.filter((m) => m.from[0] === intent.fromFile);
      }
    } else {
      // Standard chess convention: saying just "E4" or "C4" prefers Pawn moves if any pawn can reach that square
      const pawnCandidates = candidates.filter((m) => m.piece === 'p');
      if (pawnCandidates.length > 0) {
        candidates = pawnCandidates;
      }
    }

    // Apply explicit origin file/rank disambiguation (e.g. "G Knight to F3", "Rook 1 to E2")
    if (intent.fromFile && intent.piece) {
      candidates = candidates.filter((m) => m.from[0] === intent.fromFile);
    }
    if (intent.fromRank) {
      candidates = candidates.filter((m) => m.from[1] === intent.fromRank);
    }

    // If speaker said "takes" / "captures", narrow to capture moves when at least one capture matches
    if (intent.isCapture) {
      const capOnly = candidates.filter((m) => Boolean(m.captured) || m.flags.includes('e'));
      if (capOnly.length > 0) {
        candidates = capOnly;
      }
    }

    // Group promotion variants of the same (from -> to) move so a single pawn promoting doesn't look "ambiguous"
    const distinctMoves = collapsePromotionVariants(candidates, intent.promotion);

    if (distinctMoves.length === 1) {
      return {
        status: 'matched',
        move: distinctMoves[0],
        spokenLabel: formatMoveSpokenLabel(distinctMoves[0]),
      };
    }

    if (distinctMoves.length > 1) {
      const candidateSquares = Array.from(new Set(distinctMoves.map((m) => m.from)));
      return {
        status: 'ambiguous',
        candidates: distinctMoves,
        candidateSquares,
        prompt: buildDisambiguationPrompt(distinctMoves),
      };
    }

    // No legal move matched the spoken destination/piece
    const pieceLabel = intent.piece ? `${PIECE_DISPLAY_NAME[intent.piece]} ` : '';
    const verb = intent.isCapture ? 'takes ' : 'to ';
    if (options.touchMoveLockedSquare) {
      return {
        status: 'illegal',
        reason: `Touch-Move locked on ${options.touchMoveLockedSquare.toUpperCase()} — can't play ${pieceLabel}${verb}${destSq.toUpperCase()}`,
      };
    }
    return {
      status: 'illegal',
      reason: `Illegal move: ${pieceLabel}${verb}${destSq.toUpperCase()}`,
    };
  }

  // Not recognizable as a chess command (e.g., background chatter)
  return { status: 'unrecognized', raw: transcript };
}

function resolvePromotionVariant(variants: Move[], requested?: PieceSymbol): Move {
  if (variants.length === 1) return variants[0];
  if (requested) {
    const match = variants.find((m) => m.promotion === requested);
    if (match) return match;
  }
  // Default to Queen promotion (standard voice chess expectation)
  return variants.find((m) => m.promotion === 'q') ?? variants[0];
}

function collapsePromotionVariants(moves: Move[], requested?: PieceSymbol): Move[] {
  const byFromTo = new Map<string, Move[]>();
  for (const mv of moves) {
    const key = `${mv.from}-${mv.to}`;
    const arr = byFromTo.get(key);
    if (arr) arr.push(mv);
    else byFromTo.set(key, [mv]);
  }
  const result: Move[] = [];
  for (const group of byFromTo.values()) {
    result.push(resolvePromotionVariant(group, requested));
  }
  return result;
}

/**
 * Evaluate multiple speech recognition alternatives (from SpeechRecognitionResult)
 * and return the best actionable parse result (matched > promotion_choice > ambiguous > illegal > unrecognized).
 */
export function parseVoiceAlternatives(
  fen: string,
  alternatives: string[],
  options: ParseVoiceOptions = {},
): VoiceParseResult {
  let bestFallback: VoiceParseResult = {
    status: 'unrecognized',
    raw: alternatives[0] ?? '',
  };

  const rank: Record<VoiceParseResult['status'], number> = {
    unrecognized: 0,
    illegal: 1,
    ambiguous: 2,
    promotion_choice: 3,
    matched: 4,
  };

  for (const alt of alternatives) {
    const res = parseVoiceCommand(fen, alt, options);
    if (res.status === 'matched' || res.status === 'promotion_choice') {
      return res;
    }
    if (rank[res.status] > rank[bestFallback.status]) {
      bestFallback = res;
    }
  }

  return bestFallback;
}
