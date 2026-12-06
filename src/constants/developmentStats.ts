import { getCareerYears } from '@/utils/getCareerYears';

const FRONTEND_CAREER_START_DATE = '2018-07-01';
const DOMAIN_LABELS = [
  { label: 'SaaS', source: 'Collaboration' },
  { label: 'Sports', source: 'Sports' },
  { label: 'Commerce', source: 'E-commerce' },
] as const;
const FRAMEWORK_LABELS = [
  { label: 'React', sources: ['React'] },
  { label: 'Vue', sources: ['Vue', 'Vue.js'] },
] as const;

type TDevelopmentProject = {
  readonly companyId: string;
  readonly domain: readonly { readonly name: string }[];
  readonly techStackOptions: readonly { readonly name: string }[];
};

export type TDevelopmentCompany = {
  readonly id: string;
  readonly type: string;
  readonly startDate: string;
  readonly endDate?: string | null;
};

export const getFrontendExperienceYears = (
  companies: readonly TDevelopmentCompany[],
  now = new Date(),
): number => {
  const frontendEmployment = companies
    .filter(
      company =>
        company.type === 'C' &&
        company.startDate &&
        company.startDate >= FRONTEND_CAREER_START_DATE,
    )
    .map(({ startDate, endDate }) => ({ startDate, endDate }));

  return getCareerYears(frontendEmployment, now);
};

export const getDevelopmentStats = (
  projects: readonly TDevelopmentProject[],
  companies: readonly TDevelopmentCompany[],
  now = new Date(),
) => {
  const professionalCompanyIds = new Set(
    companies.filter(company => company.type === 'C').map(company => company.id),
  );
  const professionalProjects = projects.filter(project =>
    professionalCompanyIds.has(project.companyId),
  );
  const projectDomains = new Set(
    professionalProjects.flatMap(project => project.domain.map(({ name }) => name)),
  );
  const projectTechnologies = new Set(
    professionalProjects.flatMap(project => project.techStackOptions.map(({ name }) => name)),
  );
  const domains = DOMAIN_LABELS.filter(({ source }) => projectDomains.has(source)).map(
    ({ label }) => label,
  );
  const frameworks = FRAMEWORK_LABELS.filter(({ sources }) =>
    sources.some(source => projectTechnologies.has(source)),
  ).map(({ label }) => label);
  return [
    {
      value: `${getFrontendExperienceYears(companies, now)}+`,
      label: 'Years',
      description: 'Frontend Experience',
    },
    {
      value: `${domains.length}`,
      label: 'Domains',
      description: domains.join(' · '),
    },
    {
      value: `${frameworks.length}`,
      label: 'Frameworks',
      description: frameworks.join(' · '),
    },
  ];
};
