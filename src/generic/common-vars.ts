import type { Identifier } from 'runtime-compiler';
import type { ResponseState } from '../send';

export const response = constants.RES as Identifier<Response>;
export const responseHeaders = constants.HEADERS as Identifier<ResponseState['headers']>;
export const responseState = constants.CTX as Identifier<ResponseState>;
export const params: Identifier<string>[] = [
  (constants.PARAMS + '0') as any,
  (constants.PARAMS + '1') as any,
  (constants.PARAMS + '2') as any,
  (constants.PARAMS + '3') as any,
  (constants.PARAMS + '4') as any,
  (constants.PARAMS + '5') as any,
  (constants.PARAMS + '6') as any,
  (constants.PARAMS + '7') as any,
  (constants.PARAMS + '8') as any,
  (constants.PARAMS + '9') as any,
  (constants.PARAMS + '10') as any,
  (constants.PARAMS + '11') as any,
  (constants.PARAMS + '12') as any,
  (constants.PARAMS + '13') as any,
  (constants.PARAMS + '14') as any,
  (constants.PARAMS + '15') as any,
];
