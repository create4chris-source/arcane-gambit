import * as runtime from 'react/jsx-dev-runtime';
import { localise } from './localise';

export const Fragment = runtime.Fragment;
export const jsxDEV: typeof runtime.jsxDEV = (type, props, ...rest) => runtime.jsxDEV(type, localise(type, props as never), ...rest);
