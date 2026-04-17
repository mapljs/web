import type {
  Request as WorkerRequest,
  ExecutionContext,
  Cloudflare,
} from '@cloudflare/workers-types';
import type { Identifier } from 'runtime-compiler';

export * from '../generic/common-vars.ts';

export const request = constants.REQ as Identifier<WorkerRequest<any>>;
export const env = constants.INFO as Identifier<Cloudflare.Env>;
export const ctx = constants.EXEC_CTX as Identifier<ExecutionContext<any>>;
