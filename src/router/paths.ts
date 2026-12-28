export const validPaths = ['/', '/resume', '/dashboard', '/portfolio', '/projects', '/search'];

/** GitHub Pages는 `/resume`를 `/resume/`로 리다이렉트한다. 루트를 제외한 끝 슬래시는 같은 경로로 본다. */
export const normalizePathname = (pathname: string): string => {
  if (pathname.length <= 1) return pathname;
  return pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
};
