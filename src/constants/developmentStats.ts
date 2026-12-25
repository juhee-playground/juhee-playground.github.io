import { getCareerYears } from '@/utils/getCareerYears';

const FRONTEND_CAREER_START_DATE = '2018-07-01';
const PROFESSIONAL_COMPANY_TYPE = 'C';
const SIDE_PROJECT_COMPANY_TYPE = 'T';
const DOMAIN_LABELS = [
  { label: 'SaaS', source: 'Collaboration' },
  { label: 'Sports', source: 'Sports' },
  { label: 'Commerce', source: 'E-commerce' },
] as const;

type TDevelopmentProject = {
  readonly id: string;
  readonly name: string;
  readonly companyId: string;
  readonly domain: readonly { readonly name: string }[];
};

export type TDevelopmentCompany = {
  readonly id: string;
  readonly type: string;
  readonly startDate: string;
  readonly endDate?: string | null;
};

export type TDevelopmentStat = {
  readonly value: string;
  readonly label: string;
  readonly description: string;
};

const toPeriod = ({ startDate, endDate }: TDevelopmentCompany) => ({ startDate, endDate });

export const getFrontendExperienceYears = (
  companies: readonly TDevelopmentCompany[],
  now = new Date(),
): number => {
  const frontendEmployment = companies
    .filter(
      company =>
        company.type === PROFESSIONAL_COMPANY_TYPE &&
        company.startDate &&
        company.startDate >= FRONTEND_CAREER_START_DATE,
    )
    .map(toPeriod);

  return getCareerYears(frontendEmployment, now);
};

/** 회사 경력(type C) 전체를 공백·중복 없이 합산한 개발 경력 연수. */
export const getDevelopmentExperienceYears = (
  companies: readonly TDevelopmentCompany[],
  now = new Date(),
): number =>
  getCareerYears(
    companies.filter(company => company.type === PROFESSIONAL_COMPANY_TYPE).map(toPeriod),
    now,
  );

/** 이름이 있고 알려진 회사·프로젝트 그룹에 연결된 프로젝트만 남긴다. id 기준으로 중복을 제거한다. */
export const getValidProjects = <T extends TDevelopmentProject>(
  projects: readonly T[],
  companies: readonly TDevelopmentCompany[],
): readonly T[] => {
  const companyIds = new Set(companies.map(company => company.id));
  const uniqueProjects = [...new Map(projects.map(project => [project.id, project])).values()];

  return uniqueProjects.filter(
    project => project.name.trim().length > 0 && companyIds.has(project.companyId),
  );
};

export const getProjectsByCompanyType = <T extends TDevelopmentProject>(
  projects: readonly T[],
  companies: readonly TDevelopmentCompany[],
  companyType: string,
): readonly T[] => {
  const companyIds = new Set(
    companies.filter(company => company.type === companyType).map(company => company.id),
  );

  return projects.filter(project => companyIds.has(project.companyId));
};

export const getCoreDomains = (
  projects: readonly TDevelopmentProject[],
  companies: readonly TDevelopmentCompany[],
): readonly string[] => {
  const projectDomains = new Set(
    getProjectsByCompanyType(projects, companies, PROFESSIONAL_COMPANY_TYPE).flatMap(project =>
      project.domain.map(({ name }) => name),
    ),
  );

  return DOMAIN_LABELS.filter(({ source }) => projectDomains.has(source)).map(({ label }) => label);
};

export const getDevelopmentStats = (
  projects: readonly TDevelopmentProject[],
  companies: readonly TDevelopmentCompany[],
  now = new Date(),
): readonly TDevelopmentStat[] => {
  const validProjects = getValidProjects(projects, companies);
  const companyProjects = getProjectsByCompanyType(validProjects, companies, PROFESSIONAL_COMPANY_TYPE);
  const sideProjects = getProjectsByCompanyType(validProjects, companies, SIDE_PROJECT_COMPANY_TYPE);

  return [
    {
      value: `${getDevelopmentExperienceYears(companies, now)}+`,
      label: 'Years',
      description: 'Development Experience',
    },
    {
      value: `${companyProjects.length}`,
      label: 'Projects',
      description: 'Company Projects',
    },
    {
      value: `${sideProjects.length}`,
      label: 'Side Projects',
      description: 'Personal & Freelance',
    },
    {
      value: `${getCoreDomains(companyProjects, companies).length}`,
      label: 'Domains',
      description: 'Core Domains',
    },
  ];
};
