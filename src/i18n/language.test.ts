import assert from 'node:assert/strict';
import test from 'node:test';
import { chooseLanguage, LANGUAGES, say, translate, useDictionary } from './language.ts';
import es from './es.json' with { type: 'json' };
import fr from './fr.json' with { type: 'json' };
import hi from './hi.json' with { type: 'json' };
import id from './id.json' with { type: 'json' };
import pt from './pt.json' with { type: 'json' };

const files: Record<string, Record<string, string>> = { es, fr, hi, id, pt };
const holes = (text: string) => [...new Set(text.match(/\{\d\}/g) ?? [])].sort().join();

test('a new player gets the phone’s language and everyone else keeps English until they choose', () => {
  assert.equal(chooseLanguage(null, true, ['pt-BR', 'en']), 'pt');
  assert.equal(chooseLanguage(null, true, ['yo', 'fr-CA']), 'fr');
  assert.equal(chooseLanguage(null, true, ['en-NG', 'fr']), 'en');
  assert.equal(chooseLanguage(null, true, ['sw']), 'en');
  assert.equal(chooseLanguage(null, false, ['es-MX']), 'en');
  assert.equal(chooseLanguage('hi', false, ['es-MX']), 'hi');
  assert.equal(chooseLanguage('xx', false, ['es-MX']), 'en');
});

test('every language has the same texts and only fills gaps the English has', () => {
  const keys = Object.keys(es).sort();
  assert.deepEqual(Object.keys(files).sort(), LANGUAGES.map((l) => l.id).filter((l) => l !== 'en').sort());
  for (const [name, file] of Object.entries(files)) {
    assert.deepEqual(Object.keys(file).sort(), keys, name);
    for (const [english, answer] of Object.entries(file)) {
      assert.ok(answer.trim(), `${name}: ${english}`);
      const allowed = holes(english);
      for (const hole of answer.match(/\{\d\}/g) ?? []) assert.ok(allowed.includes(hole), `${name}: ${english} -> ${answer}`);
    }
  }
});

test('gaps are filled, and what fills them is translated too', () => {
  useDictionary('es', es);
  assert.equal(translate('Off'), es.Off);
  assert.equal(translate('Repeat 3 lines'), es['Repeat {0} lines'].replace('{0}', '3'));
  assert.equal(translate('  Off '), `  ${es.Off} `);
  assert.equal(translate('Learn: How to Win With a Lone Queen'), es['Learn: {0}'].replace('{0}', 'How to Win With a Lone Queen'));
  assert.equal(translate('Takes the knight on e5.'), es['Takes the {0} on {1}.'].replace('{0}', 'caballo').replace('{1}', 'e5'));
});

test('text that is not in the dictionary stays whole', () => {
  useDictionary('es', es);
  for (const text of [
    'The attack of the century, and two of the finest moves.',
    'Pip the Apprentice',
    'Nf6',
    '1. e4 e5',
    'https://example.com/a?b=1',
  ]) assert.equal(translate(text), text);
});

test('several sentences are translated one by one', () => {
  useDictionary('es', es);
  assert.equal(
    translate('Takes space in the centre. 43 of 100 players choose this.'),
    `${es['Takes space in the centre.']} ${es['{0} of 100 players choose this.'].replace('{0}', '43')}`,
  );
});

test('English changes nothing', () => {
  useDictionary('en', null);
  assert.equal(translate('Off'), 'Off');
});

test('a message to a friend is written in the sender’s language', () => {
  useDictionary('fr', fr);
  assert.equal(
    say('Puzzle Rush, {0}: I solved {1}, against your {2}.', '3 minutes', 12, 9),
    'Puzzle Rush, 3 minutes : j’en ai résolu 12, contre 9 pour toi.',
  );
  useDictionary('en', null);
  assert.equal(say('Play {0}', 'e4'), 'Play e4');
});
