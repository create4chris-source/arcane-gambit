/**
 * Translations sit between React and the page: src/i18n/jsx-runtime.ts passes every text an element shows
 * through `translate`. The components stay in plain English, and in English nothing here does any work.
 * A language file maps the English text to its translation; `{0}` stands for something filled in.
 */
export const LANGUAGES = [
  { id: 'en', name: 'English', locale: 'en-GB' },
  { id: 'es', name: 'Español', locale: 'es' },
  { id: 'pt', name: 'Português', locale: 'pt-BR' },
  { id: 'fr', name: 'Français', locale: 'fr' },
  { id: 'id', name: 'Bahasa Indonesia', locale: 'id' },
  { id: 'hi', name: 'हिन्दी', locale: 'hi' },
] as const;
export type LanguageId = (typeof LANGUAGES)[number]['id'];

const STORAGE_KEY = 'arcane_language_choice';
/** Version 2.2.0 also saved the phone's language here without asking, so it does not count as a choice. */
const OLD_STORAGE_KEY = 'arcane_language';
const LOADERS: Record<Exclude<LanguageId, 'en'>, () => Promise<{ default: Record<string, string> }>> = {
  es: () => import('./es.json'),
  pt: () => import('./pt.json'),
  fr: () => import('./fr.json'),
  id: () => import('./id.json'),
  hi: () => import('./hi.json'),
};

interface Template {
  pattern: RegExp;
  /** Which `{n}` each group of the pattern stands for. */
  holes: number[];
  answer: string;
  /** Letters of its own. With few of them the wording could turn up in any sentence. */
  letters: number;
}

let texts: Map<string, string> | null = null;
let templates: Template[] = [];
let current: LanguageId = 'en';
const known = new Map<string, string>();
/** Filled in development only: texts on screen that no language file has. */
export const untranslated = new Set<string>();
if (import.meta.env?.DEV && typeof window !== 'undefined') Object.assign(window, { untranslated });

const isLanguage = (id: string | null | undefined): id is LanguageId => LANGUAGES.some((l) => l.id === id);

/** The app is in English until the player picks another language, whatever the phone is set to. */
export const chooseLanguage = (saved: string | null): LanguageId => (isLanguage(saved) ? saved : 'en');

/** The phone's language, when the app has it and nobody has chosen one or turned the offer down. */
export function findLanguageOffer(saved: string | null, phoneLanguages: readonly string[]): Exclude<LanguageId, 'en'> | null {
  if (saved !== null) return null;
  const id = phoneLanguages[0]?.slice(0, 2).toLowerCase();
  return isLanguage(id) && id !== 'en' ? id : null;
}

export function getLanguageOffer(): Exclude<LanguageId, 'en'> | null {
  try {
    return findLanguageOffer(localStorage.getItem(STORAGE_KEY), navigator.languages ?? [navigator.language]);
  } catch {
    return null; // without storage the choice could not be kept
  }
}

export function dismissLanguageOffer(): void {
  try {
    localStorage.setItem(STORAGE_KEY, 'en');
  } catch {
    // asked again next time
  }
}

export const getLanguage = (): LanguageId => current;
export const getLocale = (): string => LANGUAGES.find((l) => l.id === current)!.locale;
export const isTranslating = (): boolean => texts !== null;

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function useDictionary(id: LanguageId, dictionary: Record<string, string> | null): void {
  current = id;
  known.clear();
  texts = dictionary && new Map(Object.entries(dictionary));
  templates = Object.entries(dictionary ?? {})
    .filter(([text]) => /\{\d\}/.test(text))
    // The most specific wording wins
    .sort(([a], [b]) => b.replace(/\{\d\}/g, '').length - a.replace(/\{\d\}/g, '').length)
    .map(([text, answer]) => {
      const holes: number[] = [];
      const pattern = text
        .split(/(\{\d\})/)
        .map((part) => {
          if (!/^\{\d\}$/.test(part)) return escape(part);
          holes.push(Number(part[1]));
          return '(.+?)';
        })
        .join('');
      // “Learn: {0}” can only be a label
      const letters = text.includes(':') ? 99 : text.replace(/\{\d\}|[^A-Za-z]/g, '').length;
      return { pattern: new RegExp(`^${pattern}$`, 's'), holes, answer, letters };
    });
}

export async function loadLanguage(): Promise<void> {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
    localStorage.removeItem(OLD_STORAGE_KEY);
  } catch {
    // Private mode: English
  }
  const id = chooseLanguage(saved);
  if (id === 'en') return;
  try {
    useDictionary(id, (await LOADERS[id]()).default);
    document.documentElement.lang = getLocale();
  } catch {
    // English is always there
  }
}

export function switchLanguage(id: LanguageId): void {
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch {
    return;
  }
  window.location.reload();
}

/** Numbers, clocks and chess moves read the same everywhere. */
const NOTHING_TO_TRANSLATE = /^[^A-Za-z]*$|^(\d+\.+ ?)?([KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](=[QRBN])?|O-O(-O)?)[+#]?$/;

/** What fills a gap is a name, a number or a few words, unless the wording around it leaves no doubt. */
const fits = (filled: string, isLoose: boolean) =>
  isLoose ? filled.split(' ').length <= 4 && !/[.!?:] /.test(filled) : !/[.!?] [A-Z]/.test(filled) || filled.length < 60;

function find(text: string, depth: number): string | null {
  const exact = texts!.get(text);
  if (exact !== undefined) return exact;
  for (const { pattern, holes, answer, letters } of templates) {
    const match = pattern.exec(text);
    if (!match || (letters < 4 && !/^\d/.test(match[1])) || !match.slice(1).every((filled) => fits(filled, letters < 12))) continue;
    return answer.replace(/\{(\d)\}/g, (_, hole) => {
      const filled = match[holes.indexOf(Number(hole)) + 1] ?? '';
      return depth < 3 ? lookUp(filled, depth + 1) : filled;
    });
  }
  // Several sentences put together from different places
  const sentences = text.split(/(?<=[.!?]) +/);
  if (sentences.length < 2) return null;
  const answers = sentences.map((sentence) => find(sentence, depth + 1));
  return answers.some((a) => a !== null) ? answers.map((a, i) => a ?? sentences[i]).join(' ') : null;
}

function lookUp(text: string, depth: number): string {
  const core = text.trim();
  if (NOTHING_TO_TRANSLATE.test(core)) return text;
  const answer = find(core.replace(/\s+/g, ' '), depth);
  if (answer === null) {
    if (import.meta.env?.DEV) untranslated.add(core);
    return text;
  }
  const start = text.indexOf(core);
  return text.slice(0, start) + answer + text.slice(start + core.length);
}

export function translate(text: string): string {
  if (!texts) return text;
  let answer = known.get(text);
  if (answer === undefined) {
    if (known.size > 4000) known.clear();
    answer = lookUp(text, 0);
    known.set(text, answer);
  }
  return answer;
}

/** For text that leaves the page, such as a message to a friend: the wording first, then what goes in its gaps. */
export const say = (wording: string, ...values: (string | number)[]): string =>
  (texts?.get(wording) ?? wording).replace(/\{(\d)\}/g, (_, i) => translate(String(values[Number(i)])));
