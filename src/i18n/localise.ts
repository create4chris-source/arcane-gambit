import { Fragment } from 'react';
import { isTranslating, translate } from './language';

type Props = Record<string, unknown> | null;
const SPOKEN = ['aria-label', 'title', 'placeholder', 'alt'];
const isText = (child: unknown): child is string | number => typeof child === 'string' || typeof child === 'number';

/** Texts and numbers next to each other are one sentence. It lands in the first place so the others keep their position. */
function localiseChildren(children: unknown): unknown {
  if (typeof children === 'string') return translate(children);
  if (!Array.isArray(children)) return children;
  const out = [...children] as unknown[];
  for (let i = 0; i < out.length; i++) {
    if (Array.isArray(out[i])) out[i] = localiseChildren(out[i]);
    if (!isText(out[i])) continue;
    let end = i + 1;
    let sentence = String(out[i]);
    let hasWords = typeof out[i] === 'string';
    while (end < out.length && (isText(out[end]) || out[end] === null || out[end] === false || out[end] === undefined)) {
      if (isText(out[end])) {
        sentence += String(out[end]);
        hasWords ||= typeof out[end] === 'string';
      }
      end++;
    }
    if (!hasWords) continue;
    out[i] = translate(sentence);
    for (let k = i + 1; k < end; k++) out[k] = null;
    i = end - 1;
  }
  return out;
}

/** Translates what an element of the page shows or says. `translate="no"` leaves names and moves alone. */
export function localise(type: unknown, props: Props): Props {
  if (!isTranslating() || !props || (typeof type !== 'string' && type !== Fragment) || props.translate === 'no') return props;
  let next = props;
  if (props.children !== undefined) {
    const children = localiseChildren(props.children);
    if (children !== props.children) next = { ...next, children };
  }
  for (const name of SPOKEN) {
    if (typeof props[name] === 'string') next = { ...next, [name]: translate(props[name]) };
  }
  return next;
}
