type TProjectOrderFields = {
  readonly companyId: string;
  readonly period: string;
};

export const sortProjectsByDisplayOrder = <T extends TProjectOrderFields>(
  projects: readonly T[],
  companyTypeById: Readonly<Record<string, string>>,
): T[] =>
  [...projects].sort((a, b) => {
    const aIsSideProject = companyTypeById[a.companyId] === 'T';
    const bIsSideProject = companyTypeById[b.companyId] === 'T';
    if (aIsSideProject !== bIsSideProject) return aIsSideProject ? 1 : -1;

    const startA = a.period?.split('~')[0]?.trim() || '0000-00-00';
    const startB = b.period?.split('~')[0]?.trim() || '0000-00-00';
    return startB.localeCompare(startA);
  });
