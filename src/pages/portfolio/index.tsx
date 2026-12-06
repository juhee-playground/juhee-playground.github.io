import { Link } from 'react-router-dom';

import { motion } from 'framer-motion';

import { FeaturedProjectCard } from '@/components/portfolio/FeaturedProjectCard';
import { getGameBoyPalette } from '@/components/portfolio/gameboyPalette';
import SiteContact from '@/components/portfolio/SiteContact';
import SiteExperiencePreview from '@/components/portfolio/SiteExperiencePreview';
import SiteHero from '@/components/portfolio/SiteHero';
import SiteOverview from '@/components/portfolio/SiteOverview';
import SiteSection from '@/components/portfolio/SiteSection';
import SiteSideNav from '@/components/portfolio/SiteSideNav';
import PROJECT_DATA from '@/data/DB_project.json';
import useCompaniesQuery from '@/hooks/queries/useCompaniesQuery';
import { useFeaturedProjectsQuery } from '@/hooks/queries/useProjectsQuery';
import { useSettings } from '@/stores/useSettings';
import { getFeaturedProjects } from '@/utils/getFeaturedProjects';
import { parseProjectData } from '@/utils/parser';

const DB_PROJECT = (PROJECT_DATA as IProjectProperties[]).map(p => parseProjectData(p));
const DB_FEATURED_PROJECTS = getFeaturedProjects(DB_PROJECT);

const PROJECT_CARD_STAGGER = 0.08;

const PortfolioPage = () => {
  const { pointColor, shellStyle, toggleContactVisible } = useSettings();
  const gb = getGameBoyPalette(shellStyle, pointColor.hex);
  const companyQuery = useCompaniesQuery();
  const featuredQuery = useFeaturedProjectsQuery();

  const featuredProjects = featuredQuery.data ?? DB_FEATURED_PROJECTS;
  const allCompanies = companyQuery.data ?? [];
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
          <div className='grid grid-cols-1 items-stretch gap-4 md:grid-cols-3'>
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
