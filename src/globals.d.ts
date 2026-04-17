import * as c from './constants.ts';

// Zero-cost constants at runtime
declare global {
  const constants: typeof c;
}
