import { readResumeOrder } from '@/data/resumeProjectOrder';

type TResumeOrderFields = {
  readonly slug: string;
  readonly period: string;
  readonly resumeOrder: number | null;
};

const ORDER_BEFORE = -1;
const ORDER_AFTER = 1;

const periodStart = (period: string): string => period.split('~')[0]?.trim() || '0000-00-00';

/** resumeOrder가 있는 프로젝트를 먼저, 같은 회사 안에서는 오름차순으로 정렬한다. */
export const sortProjectsByResumeOrder = <T extends TResumeOrderFields>(
  projects: readonly T[],
): T[] =>
  [...projects].sort((a, b) => {
    const orderA = readResumeOrder(a.slug, a.resumeOrder);
    const orderB = readResumeOrder(b.slug, b.resumeOrder);

    if (orderA !== null && orderB !== null && orderA !== orderB) return orderA - orderB;
    if (orderA !== null && orderB === null) return ORDER_BEFORE;
    if (orderA === null && orderB !== null) return ORDER_AFTER;

    return periodStart(b.period).localeCompare(periodStart(a.period));
  });
