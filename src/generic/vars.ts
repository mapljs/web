import type { Identifier } from 'runtime-compiler';

export * from './common-vars.ts';

export const request: Identifier<Request> = constants.REQ as any;
