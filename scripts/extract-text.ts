/**
 * Lists the English text the app can show, for the translations in src/i18n.
 *
 *   npx tsx scripts/extract-text.ts            every text with the file it comes from
 *   npx tsx scripts/extract-text.ts missing    texts a language file does not have yet
 *
 * Text with something filled in is written as a template: `Play ${name}` becomes "Play {0}".
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseSync } from 'vite';

type Node = { type: string; [key: string]: unknown };
const root = fileURLToPath(new URL('../src', import.meta.url));

/** Lesson and commentary text stays in English: chess teaching needs a translator who plays chess. */
const SKIP = [
  /\.test\.ts$/, /\/i18n\//, /\/maia\//, /worker\.ts$/, /ChessScene3D|CheckmateCinematic|ChessPieceSvg|LanguageOffer/,
  /chess\/(engine|analyst|uciEngine|stockfishNode|engineClient|voiceParser|openings|importGame|motifs|lichessPuzzles|botPolicy|evaluation|dna|dojo|endgameLessons|tacticLessons|trapLessons|grimoire|openingNotes|classify|highlights|review)\.ts$/,
  /hooks\/(useVoiceCommand|useBoard)/, /services\/(audio|battleCardExport|dnaCardExport|storage|syncMerge|backup)\.ts$/,
];
const QUIET_PROPS = new Set([
  'className', 'data-testid', 'testId', 'id', 'key', 'type', 'd', 'viewBox', 'fill', 'stroke', 'style', 'points', 'role', 'transform',
  'strokeLinejoin', 'strokeLinecap', 'strokeDasharray', 'href', 'src', 'accept', 'inputMode', 'autoComplete', 'color', 'transformOrigin', 'enterKeyHint',
]);

const files: string[] = [];
(function walk(dir: string) {
  for (const name of readdirSync(dir)) {
    const file = path.join(dir, name);
    if (statSync(file).isDirectory()) walk(file);
    else if (/\.tsx?$/.test(name) && !SKIP.some((skip) => skip.test(file))) files.push(file);
  }
})(root);

export const found = new Map<string, string>();
const looksLikeText = (text: string) =>
  /[A-Za-z]{2}/.test(text.replace(/\{\d\}/g, '')) &&
  !/^[a-z0-9_./:#@-]+$/.test(text) && // ids, paths
  !/^[a-z]+([A-Z][a-z0-9]*)+$/.test(text) && // camelCase
  !/^(M|m)?[\d\s.,-]+[A-Za-z]/.test(text.length > 40 && !/ [a-z]{3,} /.test(text) ? text : '') &&
  !/(^|\s)(px-|py-|text-\[|bg-\[|flex|rounded|w-\d|h-\d|inset-|absolute|rgba?\()/.test(text) &&
  !/^(0x|#|https?:|data:|var\(|cubic-)/.test(text) &&
  !/^[A-Z]+(_[A-Z]+)*$/.test(text) &&
  !/^[rnbqkpRNBQKP1-8]+\/[rnbqkpRNBQKP1-8/]+/.test(text) &&
  !/^(Arrow|Key|Escape|Enter|Shift|Tab)/.test(text) && !/^application\/|^text\/|^image\//.test(text);

function add(raw: string, file: string) {
  const text = raw.replace(/\s+/g, ' ').trim();
  if (looksLikeText(text) && !found.has(text)) found.set(text, path.relative(root, file));
}

const jsxText = (value: string) =>
  value
    .split('\n')
    .map((line, i, all) => (i > 0 ? line.trimStart() : line).replace(i < all.length - 1 ? /\s+$/ : /$^/, ''))
    .filter(Boolean)
    .join(' ');

function visit(node: unknown, file: string, quiet = false): void {
  if (Array.isArray(node)) return node.forEach((n) => visit(n, file, quiet));
  if (!node || typeof node !== 'object' || typeof (node as Node).type !== 'string') return;
  const n = node as Node;
  if (n.type.startsWith('Import') || n.type.startsWith('TS') && !/AsExpression|NonNull|Satisfies/.test(n.type)) return;
  if (n.type === 'JSXAttribute') {
    const name = String(((n.name as Node).name as string | Node) ?? '');
    return visit(n.value, file, QUIET_PROPS.has(name) || name.startsWith('data-'));
  }
  if (n.type === 'JSXElement' || n.type === 'JSXFragment') {
    let run = '';
    let holes = 0;
    const flush = () => {
      if (run.replace(/\{\d\}/g, '').trim()) add(run, file);
      run = '';
      holes = 0;
    };
    for (const child of n.children as Node[]) {
      if (child.type === 'JSXText') run += jsxText(child.value as string);
      else if (child.type === 'JSXExpressionContainer') {
        const expression = child.expression as Node;
        if (expression.type === 'JSXEmptyExpression') continue;
        if (expression.type === 'Literal') run += String(expression.value);
        else if (expression.type === 'LogicalExpression' || (expression.type === 'CallExpression' && /map/.test(JSON.stringify(expression.callee)))) flush();
        else run += `{${holes++}}`;
      } else flush();
    }
    flush();
  }
  if (n.type === 'JSXText') return;
  if (n.type === 'Literal') return quiet || typeof n.value !== 'string' ? undefined : add(n.value, file);
  if (n.type === 'TemplateLiteral') {
    const quasis = n.quasis as { value: { cooked: string } }[];
    if (!quiet) add(quasis.map((q, i) => q.value.cooked + (i < quasis.length - 1 ? `{${i}}` : '')).join(''), file);
    return visit(n.expressions, file, quiet);
  }
  if (n.type === 'Property' && ['className', 'id', 'type', 'kind', 'shape', 'tone', 'fen', 'moves', 'uci', 'square'].includes(String((n.key as Node).name))) quiet = true;
  if (n.type === 'BinaryExpression' && /===|!==/.test(String(n.operator))) return;
  if (n.type === 'CallExpression' && /"(getItem|setItem|querySelector|getByTestId|includes|startsWith|endsWith|test|match|split|join|addEventListener|removeEventListener|error|warn|log)"/.test(JSON.stringify((n.callee as Node).property ?? ''))) quiet = true;
  if (n.type === 'NewExpression' && /Error/.test(String((n.callee as Node).name))) return;
  for (const [key, value] of Object.entries(n)) {
    if (key === 'type' || key === 'start' || key === 'end') continue;
    visit(value, file, quiet);
  }
}

for (const file of files.sort()) visit(parseSync(file, readFileSync(file, 'utf8')).program, file);

if (process.argv[2] === 'missing') {
  for (const language of readdirSync(path.join(root, 'i18n')).filter((f) => f.endsWith('.json'))) {
    const known = JSON.parse(readFileSync(path.join(root, 'i18n', language), 'utf8')) as Record<string, string>;
    const missing = [...found.keys()].filter((text) => !(text in known));
    console.log(`${language}: ${missing.length} missing`);
    if (process.argv[3]) console.log(missing.slice(0, Number(process.argv[3])).join('\n'));
  }
} else {
  for (const [text, file] of found) console.log(`${file}\t${text}`);
}
