import type { BaseScope } from '../router.ts';

export type Router = Map<string, any>;

export const _isMethodOptimizable = (method: string): boolean =>
  method === 'GET' ||
  method === 'POST' ||
  method === 'PUT' ||
  method === 'DELETE' ||
  method === 'PATCH' ||
  method === 'HEAD' ||
  method === 'OPTIONS';

export const createRouter = (): Router => new Map();
