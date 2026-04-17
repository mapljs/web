import { declareExternal, type Identifier } from 'runtime-compiler';
import type { BaseScope } from '../router.ts';

export type InferDependencies<T extends Identifier<any>[]> = {
  [K in keyof T]: T[K]['~type'];
};

/**
 * @example
 * ```ts
 * // No args
 * _callStatement(scope, f, deps, '(');
 *
 * // First arg is error
 * _callStatement(scope, f, deps, '(err,');
 * ```
 */
export const _callStatement = (
  route: BaseScope,
  f: (...args: any[]) => any,
  deps: Identifier<any>[],
  prefixArgs: string,
): string =>
  declareExternal(route, f) +
  (deps.length > 0 ? prefixArgs + deps.join() + ',' : prefixArgs) +
  ');';

export const _asyncCallStatement = (
  route: BaseScope,
  f: (...args: any[]) => any,
  deps: Identifier<any>[],
  prefixArgs: string,
): string => ((route[1] |= 1), 'await ' + _callStatement(route, f, deps, prefixArgs));

export const _hydrateCallStatement: (route: BaseScope, f: (...args: any[]) => any) => void =
  declareExternal;

export const _hydrateAsyncCallStatement = (route: BaseScope, f: (...args: any[]) => any): void => {
  route[1] |= 1;
  declareExternal(route, f);
};

export const _returnRes = (route: BaseScope): void => {
  route[2] += `return ${constants.RES}`;
};
