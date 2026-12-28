import { sortProjectsByResumeOrder } from './sortProjectsByResumeOrder';

type TProjectOrderFields = {
  readonly companyId: string;
  readonly slug: string;
  readonly period: string;
  readonly resumeOrder: number | null;
};

type TCompanyOrderFields = {
  readonly id: string;
  readonly order: number;
};

const MISSING_ORDER = Number.MAX_SAFE_INTEGER;

/** 회사 `order` 순으로 묶고, 같은 회사 안에서는 `resumeOrder` 순으로 정렬한다. */
export const sortProjectsByDisplayOrder = <T extends TProjectOrderFields>(
  projects: readonly T[],
  companies: readonly TCompanyOrderFields[],
): T[] => {
  const orderById = new Map(companies.map(company => [company.id, company.order]));
  const readCompanyOrder = (companyId: string) => orderById.get(companyId) ?? MISSING_ORDER;
  const companyIds = [...new Set(projects.map(project => project.companyId))].sort(
    (a, b) => readCompanyOrder(a) - readCompanyOrder(b),
  );

  return companyIds.flatMap(companyId =>
    sortProjectsByResumeOrder(projects.filter(project => project.companyId === companyId)),
  );
};
