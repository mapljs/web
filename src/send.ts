import type { Identifier } from 'runtime-compiler';
import {
  _asyncCallStatement,
  _callStatement,
  _hydrateAsyncCallStatement,
  _hydrateCallStatement,
  _returnRes,
  type InferDependencies,
} from './compiler/utils.ts';
import type { Route } from './router.ts';
import { isHydrating } from 'runtime-compiler/config';

/**
 * Describe a header pair
 */
export type ResponseHeader = [string, string] | readonly [string, string];

/**
 * Response state
 */
export interface ResponseState {
  status: number;
  headers: ResponseHeader[];
  statusText: string;
}

/**
 * @example
 * ```ts
 * const route = router.get(root, '/');
 * send.body(route, (c) => {
 *   c.status = 418;
 *   return 'I\'m a teapot';
 * });
 * ```
 */
export const body: <const Deps extends Identifier<any>[]>(
  route: Route,
  f: (...args: InferDependencies<Deps>) => BodyInit,
  ...args: Deps
) => void = isHydrating
  ? (_hydrateCallStatement as any)
  : (route, f, ...deps) => {
      route[0] = `let ${constants.RES};${route[0] + constants.RES}=new Response(${_callStatement(route, f, deps, '(')},${constants.CTX});`;
      _returnRes(route);
    };

/**
 * @example
 * ```ts
 * const route = router.post(root, '/');
 * send.bodyAsync(route, (req) => req.text(), vars.request);
 * ```
 */
export const bodyAsync: <const Deps extends Identifier<any>[]>(
  route: Route,
  f: (...args: InferDependencies<Deps>) => BodyInit | Promise<BodyInit>,
  ...args: Deps
) => void = isHydrating
  ? (_hydrateAsyncCallStatement as any)
  : (route, f, ...deps) => {
      route[0] = `let ${constants.RES};${route[0] + constants.RES}=new Response(${_asyncCallStatement(route, f, deps, '(')},${constants.CTX});`;
      _returnRes(route);
    };

/**
 * @example
 * ```ts
 * const route = router.get(root, '/json');
 * send.json(route, (c) => {
 *   c.status = 418;
 *   return { msg: 'I\'m a teapot' };
 * });
 * ```
 */
export const json: <const Deps extends Identifier<any>[]>(
  route: Route,
  f: (...args: InferDependencies<Deps>) => any,
  ...args: Deps
) => void = isHydrating
  ? (_hydrateCallStatement as any)
  : (route, f, ...deps) => {
      route[0] = `let ${constants.RES};${route[0] + constants.RES}=Response.json(${_callStatement(route, f, deps, '(')},${constants.CTX});`;
      _returnRes(route);
    };

/**
 * @example
 * ```ts
 * const route = router.post(root, '/json');
 * send.jsonAsync(route, (req) => req.json(), vars.request);
 * ```
 */
export const jsonAsync: <const Deps extends Identifier<any>[]>(
  route: Route,
  f: (...args: InferDependencies<Deps>) => Promise<any>,
  ...args: Deps
) => void = isHydrating
  ? (_hydrateAsyncCallStatement as any)
  : (route, f, ...deps) => {
      route[0] = `let ${constants.RES};${route[0] + constants.RES}=Response.json(${_asyncCallStatement(route, f, deps, '(')},${constants.CTX});`;
      _returnRes(route);
    };
