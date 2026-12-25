import {
  getCoreDomains,
  getDevelopmentExperienceYears,
  getDevelopmentStats,
  getFrontendExperienceYears,
  getProjectsByCompanyType,
  getValidProjects,
  TDevelopmentCompany,
} from './developmentStats';

const NOW = new Date('2026-12-26');

const COMPANIES: readonly TDevelopmentCompany[] = [
  { id: 'side', type: 'T', startDate: '' },
  { id: 'fitogether', type: 'C', startDate: '2018-07-02', endDate: '2022-11-30' },
  { id: 'wy', type: 'C', startDate: '2017-03-01', endDate: '2018-02-28' },
  { id: 'tindlo', type: 'C', startDate: '2025-10-01', endDate: null },
];

const project = (id: string, companyId: string, domain: string, name = id) => ({
  id,
  name,
  companyId,
  domain: domain ? [{ name: domain }] : [],
});

describe('developmentStats', () => {
  it('counts every professional career period without gaps or overlaps', () => {
    expect(getDevelopmentExperienceYears(COMPANIES, NOW)).toBe(6);
    expect(
      getDevelopmentExperienceYears(
        [
          { id: 'a', type: 'C', startDate: '2020-01-01', endDate: '2022-01-01' },
          { id: 'b', type: 'C', startDate: '2021-01-01', endDate: '2023-01-01' },
        ],
        NOW,
      ),
    ).toBe(3);
  });

  it('keeps the frontend-only experience used by the hero', () => {
    expect(getFrontendExperienceYears(COMPANIES, NOW)).toBe(5);
  });

  it('keeps hidden or slug-less projects and drops empty or unlinked rows', () => {
    const projects = [
      project('saas', 'tindlo', 'Collaboration'),
      project('hidden', 'fitogether', 'Sports'),
      project('side', 'side', 'Sports'),
      project('empty', '', '', ''),
      project('blank-name', 'tindlo', '', '   '),
      project('orphan', 'unknown', 'Sports'),
      project('saas', 'tindlo', 'Collaboration'),
    ];

    expect(getValidProjects(projects, COMPANIES).map(item => item.id)).toEqual(['saas', 'hidden', 'side']);
  });

  it('splits company and side projects by company type without overlap', () => {
    const projects = [
      project('side', 'side', 'Sports'),
      project('outsource', 'side', 'Healthcare'),
      project('saas', 'tindlo', 'Collaboration'),
      project('hidden', 'fitogether', 'Sports'),
    ];

    expect(getProjectsByCompanyType(projects, COMPANIES, 'C').map(item => item.id)).toEqual(['saas', 'hidden']);
    expect(getProjectsByCompanyType(projects, COMPANIES, 'T').map(item => item.id)).toEqual(['side', 'outsource']);
  });

  it('counts core domains only from professional projects and the fixed label set', () => {
    const projects = [
      project('saas', 'tindlo', 'Collaboration'),
      project('sports', 'fitogether', 'Sports'),
      project('erp', 'fitogether', 'Manufacturing'),
      project('shop', 'wy', 'E-commerce'),
      project('health', 'side', 'Healthcare'),
    ];

    expect(getCoreDomains(projects, COMPANIES)).toEqual(['SaaS', 'Sports', 'Commerce']);
  });

  it('builds stats and handles empty data', () => {
    expect(getDevelopmentStats([], [], NOW).map(stat => stat.value)).toEqual(['0+', '0', '0', '0']);
    expect(
      getDevelopmentStats(
        [project('saas', 'tindlo', 'Collaboration'), project('side', 'side', 'Sports'), project('blank', 'side', '', '')],
        COMPANIES,
        NOW,
      ).map(({ label, value, description }) => `${label}:${value}:${description}`),
    ).toEqual([
      'Years:6+:Development Experience',
      'Projects:1:Company Projects',
      'Side Projects:1:Personal & Freelance',
      'Domains:1:Core Domains',
    ]);
  });
});
