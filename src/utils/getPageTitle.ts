import { normalizePathname } from '@/router/paths';

const DEFAULT_PAGE_TITLE = '백주희의 포트폴리오';
const RESUME_PAGE_TITLE = '백주희의 이력서';
const PROJECTS_PAGE_TITLE = '백주희의 프로젝트';

const isProjectsPath = (pathname: string): boolean =>
  pathname === '/projects' || pathname.startsWith('/projects/');

/** 경로별 문서 제목. 브라우저 PDF 저장 시에도 이 값이 쓰인다. */
export const getPageTitle = (pathname: string): string => {
  const path = normalizePathname(pathname);

  if (path === '/resume') return RESUME_PAGE_TITLE;
  if (isProjectsPath(path)) return PROJECTS_PAGE_TITLE;
  return DEFAULT_PAGE_TITLE;
};
