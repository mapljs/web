import { t, toJSONCheck } from 'stnl';
import { layer, type BaseScope } from '@mapl/web';
import { vars } from '@mapl/web/generic';

import { INVALID_REQUEST_BODY } from './error-codes.ts';
import type { Identifier } from 'runtime-compiler';

export const parseBody = <T extends t.AnySchema>(scope: BaseScope, schema: T) => {
  const check = toJSONCheck.compile(schema);

  return layer.parseAsync(
    scope,
    async (req) => {
      const body = await req.json().catch(() => {});
      if (check(body)) return body;
      throw INVALID_REQUEST_BODY;
    },
    vars.request,
  ) as Identifier<T['~type']>;
};
