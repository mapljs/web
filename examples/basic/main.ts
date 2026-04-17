import { layer, router, send } from '$';
import { vars, compile } from '$/generic';

import { getDependency } from 'runtime-compiler';

const root = router.init();

layer.tap(
  root,
  (req) => {
    console.log('incoming request', req);
  },
  vars.request,
);

{
  const route = router.get(root, '/');
  send.body(route, () => 'Hi');
}

{
  const route = router.post(root, '/body');
  send.bodyAsync(route, (req) => req.text(), vars.request);
}

{
  const route = router.get(root, '/pkg/*/*');
  send.body(route, (org, name) => `@${org}/${name}`, vars.params[0], vars.params[1]);
}

export default {
  fetch: getDependency(compile(root)),
};
