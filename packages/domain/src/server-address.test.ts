import { describe, expect, it } from 'vitest';

import { parseServerAddress } from './server-address';

function addressOf(input: string, allowsHttp = false): string | null {
  const result = parseServerAddress(input, { allowsHttp });
  return result.ok ? result.address : null;
}

describe('parseServerAddress', () => {
  it('앞뒤 공백과 끝의 슬래시를 제거한다', () => {
    expect(addressOf('  https://collector.example.com/ ')).toBe('https://collector.example.com');
    expect(addressOf('https://collector.example.com///')).toBe('https://collector.example.com');
  });

  it('프로토콜이 없으면 https를 붙인다', () => {
    expect(addressOf('collector.example.com')).toBe('https://collector.example.com');
    expect(addressOf('collector.example.com:8443')).toBe('https://collector.example.com:8443');
    expect(addressOf('10.0.0.5:3000', true)).toBe('https://10.0.0.5:3000');
  });

  it('경로를 유지한다', () => {
    expect(addressOf('https://example.com/collector/')).toBe('https://example.com/collector');
    expect(addressOf('example.com/apps/Collector')).toBe('https://example.com/apps/Collector');
  });

  it('같은 서버를 다르게 적어도 같은 주소가 된다', () => {
    expect(addressOf('HTTPS://Collector.Example.com:443/')).toBe('https://collector.example.com');
  });

  it('정규화한 주소를 다시 넣어도 그대로다', () => {
    expect(addressOf('https://collector.example.com:8443/collector')).toBe(
      'https://collector.example.com:8443/collector'
    );
  });

  it('http는 허용한 경우에만 받는다', () => {
    expect(addressOf('http://10.0.0.5:3000', true)).toBe('http://10.0.0.5:3000');
    expect(addressOf('http://10.0.0.5:3000', false)).toBeNull();
  });

  it('http와 https가 아닌 프로토콜은 거부한다', () => {
    expect(addressOf('ftp://collector.example.com', true)).toBeNull();
    expect(addressOf('javascript:alert(1)', true)).toBeNull();
    expect(addressOf('mailto:driver@example.com', true)).toBeNull();
  });

  it('쿼리나 해시가 있으면 거부한다', () => {
    expect(addressOf('https://collector.example.com?token=1')).toBeNull();
    expect(addressOf('https://collector.example.com/?')).toBeNull();
    expect(addressOf('https://collector.example.com/#top')).toBeNull();
    expect(addressOf('https://collector.example.com/#')).toBeNull();
  });

  it('사용자 정보가 있으면 거부한다', () => {
    expect(addressOf('https://driver:secret@collector.example.com')).toBeNull();
    expect(addressOf('driver@collector.example.com')).toBeNull();
  });

  it('비어 있거나 주소로 해석되지 않으면 거부한다', () => {
    expect(addressOf('')).toBeNull();
    expect(addressOf('   ')).toBeNull();
    expect(addressOf('https://')).toBeNull();
    expect(addressOf('https://collector.example.com:99999')).toBeNull();
    expect(addressOf('https://collector.example.com:port')).toBeNull();
  });

  it('공백이나 ASCII가 아닌 문자가 섞이면 거부한다', () => {
    expect(addressOf('https://collector.example.com/my collector')).toBeNull();
    expect(addressOf('https://collector.\nexample.com')).toBeNull();
    expect(addressOf('https://수집서버.example.com')).toBeNull();
  });
});
