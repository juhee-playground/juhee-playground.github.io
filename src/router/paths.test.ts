import { normalizePathname } from './paths';

describe('normalizePathname', () => {
  it('끝 슬래시를 제거한다', () => {
    expect(normalizePathname('/resume/')).toBe('/resume');
    expect(normalizePathname('/projects/tindlo/')).toBe('/projects/tindlo');
  });

  it('루트와 슬래시 없는 경로는 유지한다', () => {
    expect(normalizePathname('/')).toBe('/');
    expect(normalizePathname('/resume')).toBe('/resume');
  });
});
