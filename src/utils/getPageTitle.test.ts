import { getPageTitle } from './getPageTitle';

describe('getPageTitle', () => {
  it('이력서 경로는 이력서 제목을 쓴다', () => {
    expect(getPageTitle('/resume')).toBe('백주희의 이력서');
    expect(getPageTitle('/resume/')).toBe('백주희의 이력서');
  });

  it('프로젝트 목록과 상세는 프로젝트 제목을 쓴다', () => {
    expect(getPageTitle('/projects')).toBe('백주희의 프로젝트');
    expect(getPageTitle('/projects/tindlo')).toBe('백주희의 프로젝트');
  });

  it('포트폴리오와 나머지 경로는 기본 제목을 쓴다', () => {
    expect(getPageTitle('/')).toBe('백주희의 포트폴리오');
    expect(getPageTitle('/portfolio')).toBe('백주희의 포트폴리오');
    expect(getPageTitle('/search')).toBe('백주희의 포트폴리오');
  });
});
