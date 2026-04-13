import type { ResponseState } from './send.ts';
import type { BaseScope } from './router.ts';

import type { InferDependencies } from './compiler/utils.ts';

import { declareExternal, type Identifier, declareLocal } from 'runtime-compiler';
import { isHydrating } from 'runtime-compiler/config';

export const _callStatement = (
  scope: BaseScope,
  f: (...args: any[]) => any,
  deps: Identifier<any>[],
): string =>
  declareExternal(scope, f) +
  (deps.length > 0
    ? f.length > deps.length
      ? `(${deps.join()},${constants.CTX});`
      : `(${deps.join()});`
    : f.length > 0
      ? `(${constants.CTX});`
      : `();`);

export const _callAsyncStatement = (
  scope: BaseScope,
  f: (...args: any[]) => any,
  deps: Identifier<any>[],
): string => ((scope[3] |= 1), 'await ' + _callStatement(scope, f, deps));

export const _hydrateCallStatement: (scope: BaseScope, f: (...args: any[]) => any) => string =
  declareExternal;

export const _hydrateCallAsyncStatement = (
  scope: BaseScope,
  f: (...args: any[]) => any,
): string => ((scope[3] |= 1), declareExternal(scope, f), '' as any);

/**
 * @example
 * ```ts
 * layer.tap(root, (req) => {
 *   console.log('Request:', req);
 * });
 * ```
 */
export const tap: <const Deps extends Identifier<any>[]>(
  scope: BaseScope,
  f: (...args: [...InferDependencies<Deps>, res: ResponseState]) => any,
  ...args: Deps
) => void = isHydrating
  ? (_hydrateCallStatement as any)
  : (scope, f, ...args) => {
      scope[0] += _callStatement(scope, f, args);
    };

/**
 * @example
 * ```ts
 * layer.tapAsync(root, async (req) => {
 *   console.log('Request:', req);
 *   await checkRequest(req);
 * });
 * ```
 */
export const tapAsync: <const Deps extends Identifier<any>[]>(
  scope: BaseScope,
  f: (...args: [...InferDependencies<Deps>, res: ResponseState]) => any,
  ...args: Deps
) => void = isHydrating
  ? (_hydrateCallAsyncStatement as any)
  : (scope, f, ...args) => {
      scope[0] += _callAsyncStatement(scope, f, args);
    };

/**
 * @example
 * ```ts
 * layer.defer(root, (req) => {
 *   console.log('End request:', req);
 * });
 * ```
 */
export const defer: <const Deps extends Identifier<any>[]>(
  scope: BaseScope,
  f: (...args: [...InferDependencies<Deps>, res: ResponseState]) => any,
  ...args: Deps
) => void = isHydrating
  ? (_hydrateCallStatement as any)
  : (scope, f, ...args) => {
      scope[2] = _callStatement(scope, f, args) + scope[2];
    };

/**
 * @example
 * ```ts
 * layer.deferAsync(root, async (req) => {
 *   console.log('End request:', req);
 *   await collectLogs(req);
 * });
 * ```
 */
export const deferAsync: <const Deps extends Identifier<any>[]>(
  scope: BaseScope,
  f: (...args: [...InferDependencies<Deps>, res: ResponseState]) => any,
  ...args: Deps
) => void = isHydrating
  ? (_hydrateCallAsyncStatement as any)
  : (scope, f, ...args) => {
      scope[2] = _callAsyncStatement(scope, f, args) + scope[2];
    };

/**
 * @example
 * ```ts
 * const token = layer.parse(root, (req) => {
 *   // Parse bearer token or smth...
 *   return tok;
 * }, vars.request);
 *
 * // Just a demo route don't do this :)
 * send.text(
 *   router.get(root, '/token'),
 *   (tok) => tok,
 *   token
 * );
 * ```
 */
export const parse: <const T, const Deps extends Identifier<any>[]>(
  scope: BaseScope,
  f: (...args: [...InferDependencies<Deps>, res: ResponseState]) => T,
  ...args: Deps
) => Identifier<T> = isHydrating
  ? (_hydrateCallStatement as any)
  : (scope, f, ...args) => declareLocal(scope, _callStatement(scope, f, args));

/**
 * @example
 * ```ts
 * const token = layer.parseAsync(root, async (req) => {
 *   // Parse bearer token or smth...
 *   return tok;
 * }, vars.request);
 *
 * // Just a demo route don't do this :)
 * send.text(
 *   router.get(root, '/token'),
 *   (tok) => tok,
 *   token
 * );
 * ```
 */
export const parseAsync: <const T, const Deps extends Identifier<any>[]>(
  scope: BaseScope,
  f: (...args: [...InferDependencies<Deps>, res: ResponseState]) => T,
  ...args: Deps
) => Identifier<Awaited<T>> = isHydrating
  ? (_hydrateCallAsyncStatement as any)
  : (scope, f, ...args) => declareLocal(scope, _callAsyncStatement(scope, f, args));

/**
 * Handle errors of all code after this call.
 *
 * @example
 * ```ts
 * tap(router, f0); // If this throws errors won't be handled.
 * onError(router, (e) => {
 *   console.error(e);
 *   return new Response(null, { status: 500 });
 * });
 * tap(router, f1); // If this throws errors will be handled.
 * ```
 */
export const onError: <Deps extends Identifier<any>[]>(
  scope: BaseScope,
  f: (...args: [...InferDependencies<Deps>, err: any]) => Response | Promise<Response>,
  ...args: Deps
) => void = isHydrating
  ? (_hydrateCallStatement as any)
  : (scope, f, ...args) => {
      scope[0] += 'try{';
      scope[2] = `}catch(${constants.ERR}){return ${_callStatement(scope, f, args)}}` + scope[2];
    };
