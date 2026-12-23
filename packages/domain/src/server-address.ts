export type ServerAddress = string & { readonly __brand: 'ServerAddress' };

export type ServerAddressResult = { ok: true; address: ServerAddress } | { ok: false; message: string };

const DISALLOWED_CHARACTERS = /[^\x21-\x7e]|[?#]/;
const PROTOCOL_PREFIX = /^[a-z][a-z\d+.-]*:(?!\d)/i;

const malformedAddress: ServerAddressResult = { ok: false, message: '올바른 서버 주소 형식이 아닙니다.' };

export function parseServerAddress(input: string, { allowsHttp }: { allowsHttp: boolean }): ServerAddressResult {
  const typed = input.trim();
  if (!typed) return { ok: false, message: '서버 주소를 입력해 주세요.' };
  if (DISALLOWED_CHARACTERS.test(typed)) return malformedAddress;

  const url = URL.parse(PROTOCOL_PREFIX.test(typed) ? typed : `https://${typed}`);
  if (!url || url.username || url.password) return malformedAddress;
  if (url.protocol === 'http:' && !allowsHttp) {
    return { ok: false, message: 'https://로 시작하는 주소를 입력해 주세요.' };
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return malformedAddress;

  return { ok: true, address: `${url.origin}${url.pathname.replace(/\/+$/, '')}` as ServerAddress };
}
