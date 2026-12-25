import { Link } from 'react-router-dom';

import { DevelopmentStatsSection } from '@/components/portfolio/DevelopmentStatsSection';
import { FeaturedProjectShowcase } from '@/components/portfolio/FeaturedProjectShowcase';
import SiteContact from '@/components/portfolio/SiteContact';
import SiteExperiencePreview from '@/components/portfolio/SiteExperiencePreview';
import SiteHero from '@/components/portfolio/SiteHero';
import SiteOverview from '@/components/portfolio/SiteOverview';
import SiteSection from '@/components/portfolio/SiteSection';
import SiteSideNav from '@/components/portfolio/SiteSideNav';
import COMPANY_DATA from '@/data/DB_company.json';
import PROJECT_DATA from '@/data/DB_project.json';
import useCompaniesQuery from '@/hooks/queries/useCompaniesQuery';
import { useFeaturedProjectsQuery } from '@/hooks/queries/useProjectsQuery';
import { usePortfolioTheme } from '@/hooks/usePortfolioTheme';
import { useSettings } from '@/stores/useSettings';
import { getFeaturedProjects } from '@/utils/getFeaturedProjects';
import { parseCompanyData, parseProjectData } from '@/utils/parser';

const DB_COMPANY = (COMPANY_DATA as ICompanyProperties[]).map(c => parseCompanyData(c));
const DB_PROJECT = (PROJECT_DATA as IProjectProperties[]).map(p => parseProjectData(p));
const DB_FEATURED_PROJECTS = getFeaturedProjects(DB_PROJECT);

/** 나중에 다시 켤 때 true로 바꾼다. */
const SHOW_DEVELOPMENT_STATS = false;

const PortfolioPage = () => {
  const { toggleContactVisible } = useSettings();
  const { gb } = usePortfolioTheme();
  const companyQuery = useCompaniesQuery();
  const featuredQuery = useFeaturedProjectsQuery();

  const featuredProjects = featuredQuery.data ?? DB_FEATURED_PROJECTS;
  const allCompanies = companyQuery.data ?? DB_COMPANY;
  const companyNameById = Object.fromEntries(
    allCompanies.map(company => [company.id, company.name]),
  );

  const scrollToProjects = () => {
    document.getElementById('featured')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className='min-h-screen w-full' style={{ backgroundColor: gb.bg, color: gb.text }}>
      <SiteSideNav />
      <main className='mx-auto max-w-[920px] px-6 pb-24'>
        <section
          id='overview'
          className='flex min-h-[80vh] scroll-mt-14 flex-col justify-center gap-10 py-16 md:py-20'
        >
          <SiteHero onScrollToProjects={scrollToProjects} />
          <SiteOverview />
        </section>

        <SiteSection id='featured' title='Featured Projects'>
          <FeaturedProjectShowcase
            projects={featuredProjects}
            companyNameById={companyNameById}
          />

          <div className='mt-2 flex justify-end'>
            <Link
              to='/projects'
              className='pixel-font text-[8px] transition-transform hover:translate-x-1'
              style={{ color: gb.accentText }}
            >
              View all projects →
            </Link>
          </div>
        </SiteSection>

        <SiteSection id='experience' title='Experience'>
          <SiteExperiencePreview />
        </SiteSection>

        {SHOW_DEVELOPMENT_STATS && <DevelopmentStatsSection />}

        <SiteSection id='contact' title='Contact' onTitleClick={toggleContactVisible}>
          <SiteContact />
        </SiteSection>
      </main>

      <footer
        className='mt-12 flex flex-col gap-6 px-2 py-4'
        style={{ borderTop: `2px solid ${gb.border}`, color: gb.textDim }}
      >
        <nav className='pixel-font flex gap-6 text-[8px]'>
          {[
            { to: '/portfolio', label: 'PORTFOLIO' },
            { to: '/resume', label: 'RESUME' },
            { to: '/projects', label: 'PROJECTS' },
          ].map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className='transition-transform hover:translate-x-0.5'
              style={{ color: gb.textDim }}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className='flex items-center justify-between text-xs'>
          <span style={{ color: gb.textDim }}>
            © 2026 BAEK JU HEE · Built with React + TypeScript
          </span>
          <Link to='/' title='GameBoy ver.' className='text-base transition-transform hover:scale-110'>
            🎮
          </Link>
        </div>
      </footer>
    </div>
  );
};

export default PortfolioPage;
