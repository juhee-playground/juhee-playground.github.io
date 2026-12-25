import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

import { getPageTitle } from '@/utils/getPageTitle';

/** 라우트에 맞춰 document.title을 바꾼다. PDF 저장 제목에도 쓰인다. */
export const useDocumentTitle = (): void => {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    document.title = getPageTitle(pathname);
  }, [pathname]);
};
