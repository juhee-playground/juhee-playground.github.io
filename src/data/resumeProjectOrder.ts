/** 회사별 이력서 프로젝트 순서. Notion `resumeOrder`가 없을 때 slug로 보완한다. */
export const RESUME_PROJECT_ORDER: Readonly<Record<string, number>> = {
  'company-saas-service': 1,
  'company-homepage': 2,
  'ohcoach-ultimate': 1,
  'ohcoach-admin': 2,
  datamanager: 3,
  'erp-system': 4,
};

/** 이력서에서만 쓰는 프로젝트 표시명. 원본 name은 바꾸지 않는다. */
export const RESUME_PROJECT_NAMES: Readonly<Record<string, string>> = {
  'company-saas-service': 'B2B 협업 일정 관리 플랫폼',
};

export const readResumeOrder = (
  slug: string,
  resumeOrder: number | null | undefined,
): number | null => {
  if (typeof resumeOrder === 'number') return resumeOrder;
  return RESUME_PROJECT_ORDER[slug] ?? null;
};
