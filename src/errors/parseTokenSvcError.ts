import axios from 'axios';

export interface TokenSvcError {
  status: number | null;
  code: string;
  field: string | null;
  message: string;
}

export function parseTokenSvcError(err: unknown): TokenSvcError {
  // Duck-type with axios.isAxiosError — `instanceof AxiosError` fails across
  // module realms because axios is a peerDep (the host may bundle its own copy).
  if (axios.isAxiosError(err)) {
    const status = err.response?.status ?? null;
    const data = err.response?.data;
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      const d = data as Record<string, unknown>;
      // NestJS class-validator returns `message: string[]` — join into one line.
      // class-validator returns messages in field-declaration order — stable enough for display.
      let message: string;
      if (Array.isArray(d.message)) {
        message = d.message.filter((m) => typeof m === 'string').join(', ');
      } else if (typeof d.message === 'string') {
        message = d.message;
      } else {
        message = err.message;
      }
      return {
        status,
        code: typeof d.code === 'string' ? d.code : 'UNKNOWN',
        field: typeof d.field === 'string' ? d.field : null,
        message,
      };
    }
    return { status, code: 'UNKNOWN', field: null, message: err.message };
  }
  if (err instanceof Error) {
    return { status: null, code: 'UNKNOWN', field: null, message: err.message };
  }
  return { status: null, code: 'UNKNOWN', field: null, message: 'Unknown error' };
}
