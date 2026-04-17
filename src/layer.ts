import type { ResponseState } from './send.ts';
import type { BaseScope } from './router.ts';

import {
  _asyncCallStatement,
  _callStatement,
  _hydrateAsyncCallStatement,
  _hydrateCallStatement,
  type InferDependencies,
} from './compiler/utils.ts';

import { type Identifier, declareLocal } from 'runtime-compiler';
import { isHydrating } from 'runtime-compiler/config';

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
  f: (...args: InferDependencies<Deps>) => any,
  ...args: Deps
) => void = isHydrating
  ? (_hydrateCallStatement as any)
  : (scope, f, ...args) => {
      scope[0] += _callStatement(scope, f, args, '(');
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
  f: (...args: InferDependencies<Deps>) => any,
  ...args: Deps
) => void = isHydrating
  ? (_hydrateCallStatement as any)
  : (scope, f, ...args) => {
      scope[0] += _asyncCallStatement(scope, f, args, '(');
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
  f: (...args: [res: Response, ...InferDependencies<Deps>]) => any,
  ...args: Deps
) => void = isHydrating
  ? (_hydrateCallStatement as any)
  : (scope, f, ...args) => {
      scope[2] = _callStatement(scope, f, args, `(${constants.RES},`) + scope[2];
    };

/**
 * @example
 * ```ts
 * layer.deferAsync(root, async (req, res) => {
 *   console.log('End request:', req);
 *   console.log('Response:', res);
 *   await collectLogs(req);
 * }, vars.request);
 * ```
 */
export const deferAsync: <const Deps extends Identifier<any>[]>(
  scope: BaseScope,
  f: (...args: [res: Response, ...InferDependencies<Deps>]) => any,
  ...args: Deps
) => void = isHydrating
  ? (_hydrateAsyncCallStatement as any)
  : (scope, f, ...args) => {
      scope[3] |= 1;
      scope[2] = _asyncCallStatement(scope, f, args, `(${constants.RES},`) + scope[2];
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
  f: (...args: [res: ResponseState, ...InferDependencies<Deps>]) => T,
  ...args: Deps
) => Identifier<T> = isHydrating
  ? (_hydrateCallStatement as any)
  : (scope, f, ...args) => declareLocal(scope, _callStatement(scope, f, args, '('));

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
  f: (...args: InferDependencies<Deps>) => T,
  ...args: Deps
) => Identifier<Awaited<T>> = isHydrating
  ? (_hydrateAsyncCallStatement as any)
  : (scope, f, ...args) => declareLocal(scope, _asyncCallStatement(scope, f, args, '('));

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
      scope[2] =
        `}catch(${constants.ERR}){return ${_callStatement(scope, f, args, `(${constants.ERR},`)}}` +
        scope[2];
    };

/**
 * Create a header set.
 */
export const headersSet = (scope: BaseScope): Identifier<Record<string, string>> => {
  if (scope[1] >>> 1 === 0) {
    scope[1] |= 0b10;

    scope[0] += `let ${constants.HEADERS_SET}=Object.create(null);`;
    scope[2] =
      `for(let k in ${constants.HEADERS_SET})${constants.RES}.headers.set(k,${constants.HEADERS_SET}[k]);` +
      scope[2];
  }

  return constants.HEADERS_SET as any;
};
