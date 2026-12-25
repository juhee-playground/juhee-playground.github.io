import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';

import { useAnalyticsPageView } from '@/hooks/useAnalyticsPageView';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import Header from '@/layout/header/Header';
import Layout from '@/layout/Layout';
import Router from '@/router';
import { normalizePathname, validPaths } from '@/router/paths';

import 'react-toastify/dist/ReactToastify.css';

export default function RouterProvider() {
  const location = useLocation();
  const pathname = normalizePathname(location.pathname);
  useDocumentTitle();
  useAnalyticsPageView();

  const isLandingPage = pathname === '/';
  const isProjectsPath = pathname === '/projects' || pathname.startsWith('/projects/');
  const shouldRenderHeader =
    (validPaths.includes(pathname) || isProjectsPath) && !isLandingPage;
  const isScrollablePage =
    ['/resume', '/portfolio', '/projects', '/dashboard', '/search'].includes(pathname) || isProjectsPath;
  const hasTrailingSlash = pathname !== location.pathname;

  useEffect(() => {
    document.body.style.overflow = isScrollablePage ? 'auto' : 'hidden';
    return () => {
      document.body.style.overflow = 'hidden';
    };
  }, [isScrollablePage]);

  if (hasTrailingSlash) {
    return (
      <Navigate
        to={{ pathname, search: location.search, hash: location.hash }}
        replace
      />
    );
  }

  return (
    <>
      <ToastContainer />
      {isLandingPage ? (
        <Router />
      ) : (
        <Layout>
          {shouldRenderHeader && <Header />}
          <Router />
        </Layout>
      )}
    </>
  );
}
