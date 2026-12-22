import * as runtime from 'react/jsx-runtime';
import { localise } from './localise';

export const Fragment = runtime.Fragment;
export const jsx: typeof runtime.jsx = (type, props, key) => runtime.jsx(type, localise(type, props as never), key);
export const jsxs: typeof runtime.jsxs = (type, props, key) => runtime.jsxs(type, localise(type, props as never), key);
