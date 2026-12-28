import {
  formatResumeDateRange,
  formatResumeDuration,
  formatResumeProjectName,
  formatResumeProjectPeriod,
  formatResumeRole,
  formatResumeTeam,
  isDefaultResumeProject,
} from './resumeDisplay';

describe('resumeDisplay', () => {
  it('프런트 개발자를 프런트엔드 개발자로 표시한다', () => {
    expect(formatResumeRole('프런트 개발자')).toBe('프런트엔드 개발자');
    expect(formatResumeRole('웹 개발자')).toBe('웹 개발자');
  });

  it('재직 기간을 연·월과 현재로 표시한다', () => {
    expect(formatResumeDateRange('2025-10-01', null)).toBe('2025.10 – 현재');
    expect(formatResumeDateRange('2018-07-02', '2022-11-30')).toBe('2018.07 – 2022.11');
    expect(formatResumeDuration('(1년 2개월)')).toBe('1년 2개월');
  });

  it('프로젝트 기간을 연·월로 표시한다', () => {
    expect(formatResumeProjectPeriod('2026-04-01~2026-08-28')).toBe('2026.04 – 2026.08');
    expect(formatResumeProjectPeriod('2025-02-03~')).toBe('2025.02 – 현재');
  });

  it('1인 프로젝트는 단독 개발로 표시한다', () => {
    expect(formatResumeTeam('1')).toBe('단독 개발');
    expect(formatResumeTeam(1)).toBe('단독 개발');
    expect(formatResumeTeam('2/2')).toBe('프런트엔드 2명 · 백엔드 2명');
    expect(formatResumeTeam('3/0')).toBe('프런트엔드 3명');
    expect(formatResumeTeam('2')).toBe('');
    expect(formatResumeTeam('')).toBe('');
  });

  it('이력서 표시명만 바꾸고 다른 프로젝트명은 유지한다', () => {
    expect(
      formatResumeProjectName({
        slug: 'company-saas-service',
        name: 'B2B 협업 일정 관리 플랫폼 (Tindlo)',
      }),
    ).toBe('B2B 협업 일정 관리 플랫폼');
    expect(
      formatResumeProjectName({
        slug: 'ohcoach-ultimate',
        name: 'B2B 스포츠 데이터 시각화 서비스 (OHCOACH Ultimate)',
      }),
    ).toBe('B2B 스포츠 데이터 시각화 서비스 (OHCOACH Ultimate)');
  });

  it('기본 이력서는 isVisible 프로젝트만 포함한다', () => {
    expect(isDefaultResumeProject({ isVisible: true })).toBe(true);
    expect(isDefaultResumeProject({ isVisible: false })).toBe(false);
  });
});
