import { Link } from 'react-router-dom';

import { motion } from 'framer-motion';

import { FeaturedProjectCard } from '@/components/portfolio/FeaturedProjectCard';
import SiteContact from '@/components/portfolio/SiteContact';
import SiteExperiencePreview from '@/components/portfolio/SiteExperiencePreview';
import SiteHero from '@/components/portfolio/SiteHero';
import SiteOverview from '@/components/portfolio/SiteOverview';
import SiteSection from '@/components/portfolio/SiteSection';
import SiteSideNav from '@/components/portfolio/SiteSideNav';
import { getDevelopmentStats } from '@/constants/developmentStats';
import COMPANY_DATA from '@/data/DB_company.json';
import PROJECT_DATA from '@/data/DB_project.json';
import useCompaniesQuery from '@/hooks/queries/useCompaniesQuery';
import useProjectsQuery, { useFeaturedProjectsQuery } from '@/hooks/queries/useProjectsQuery';
import { usePortfolioTheme } from '@/hooks/usePortfolioTheme';
import { useSettings } from '@/stores/useSettings';
import { getFeaturedProjects } from '@/utils/getFeaturedProjects';
import { parseCompanyData, parseProjectData } from '@/utils/parser';

const DB_COMPANY = (COMPANY_DATA as ICompanyProperties[]).map(c => parseCompanyData(c));
const DB_PROJECT = (PROJECT_DATA as IProjectProperties[]).map(p => parseProjectData(p));
const DB_FEATURED_PROJECTS = getFeaturedProjects(DB_PROJECT);

const PROJECT_CARD_STAGGER = 0.08;
const STATS_CARD_STAGGER = 0.07;

const PortfolioPage = () => {
  const { toggleContactVisible } = useSettings();
  const { gb } = usePortfolioTheme();
  const companyQuery = useCompaniesQuery();
  const featuredQuery = useFeaturedProjectsQuery();
  const projectQuery = useProjectsQuery();

  const featuredProjects = featuredQuery.data ?? DB_FEATURED_PROJECTS;
  const allCompanies = companyQuery.data ?? [];
  const stats = getDevelopmentStats(
    projectQuery.data ?? DB_PROJECT,
    allCompanies.length > 0 ? allCompanies : DB_COMPANY,
  );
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
          <div className='grid grid-cols-1 items-stretch gap-4 md:auto-rows-fr md:grid-cols-2'>
            {featuredProjects.map((project, index) => (
              <motion.div
                key={project.id || project.slug || project.name}
                className='h-full min-w-0'
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.4, delay: index * PROJECT_CARD_STAGGER }}
              >
                <FeaturedProjectCard
                  project={project}
                  index={index}
                  companyName={companyNameById[project.companyId]}
                />
              </motion.div>
            ))}
          </div>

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

        <SiteSection id='stats' title='Development Stats'>
          <div className='grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4'>
            {stats.map(({ value, label, description }, index) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, scale: 0.92 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.4, delay: index * STATS_CARD_STAGGER }}
                className='flex flex-col items-center gap-1.5 text-center'
              >
                <span className='pixel-font text-2xl' style={{ color: gb.accentText }}>
                  {value}
                </span>
                <span className='text-avatar font-medium' style={{ color: gb.textDim }}>
                  {label}
                </span>
                <span className='text-xs leading-relaxed' style={{ color: gb.textDim }}>
                  {description}
                </span>
              </motion.div>
            ))}
          </div>
        </SiteSection>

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
            © 2025 BAEK JU HEE · Built with React + TypeScript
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
