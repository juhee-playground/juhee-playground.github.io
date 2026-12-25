import { sortProjectsByResumeOrder } from './sortProjectsByResumeOrder';

const project = (slug: string, period: string, resumeOrder: number | null = null) => ({
  slug,
  period,
  resumeOrder,
});

describe('sortProjectsByResumeOrder', () => {
  it('회사 안에서 resumeOrder 오름차순으로 정렬한다', () => {
    const sorted = sortProjectsByResumeOrder([
      project('datamanager', '2022-05-01~2022-09-30'),
      project('erp-system', '2019-01-02~2019-04-30'),
      project('ohcoach-ultimate', '2020-09-01~2022-11-30'),
      project('ohcoach-admin', '2020-01-02~2021-03-31'),
    ]);

    expect(sorted.map(item => item.slug)).toEqual([
      'ohcoach-ultimate',
      'ohcoach-admin',
      'datamanager',
      'erp-system',
    ]);
  });

  it('명시된 resumeOrder가 slug 기본값보다 우선한다', () => {
    const sorted = sortProjectsByResumeOrder([
      project('company-saas-service', '2025-02-03~', 2),
      project('company-homepage', '2026-04-01~2026-08-28', 1),
    ]);

    expect(sorted.map(item => item.slug)).toEqual(['company-homepage', 'company-saas-service']);
  });

  it('resumeOrder가 없으면 시작일 최신순을 유지한다', () => {
    const sorted = sortProjectsByResumeOrder([
      project('resume-portfolio', '2023-04-03~2023-07-30'),
      project('side-futsal-inside', '2025-12-28~2026-02-28'),
    ]);

    expect(sorted.map(item => item.slug)).toEqual(['side-futsal-inside', 'resume-portfolio']);
  });
});
