import { layer, router, send } from '@mapl/web';
import { compile } from '@mapl/web/generic';

import { getDependency } from 'runtime-compiler';

import { t } from 'stnl';

import { parseBody } from './body.ts';
import { INVALID_REQUEST_BODY } from './error-codes.ts';

const root = router.init();

layer.onError(root, (e) => {
  if (e === INVALID_REQUEST_BODY) return new Response('Invalid body format', { status: 400 });

  console.error(e);
  return new Response('Internal server error', { status: 500 });
});

{
  const route = router.post(root, '/login');
  send.json(
    route,
    (body) => ({ name: body.name }),

    // Parse and assert body
    parseBody(
      route,
      t.dict({
        name: t.string.concat([t.minLen(3), t.maxLen(32)]),
        pwd: t.string.concat([t.minLen(8), t.maxLen(64)]),
      }),
    ),
  );
}

export default {
  fetch: getDependency(compile(root)),
};
