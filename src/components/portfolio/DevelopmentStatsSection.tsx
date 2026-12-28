import { motion } from 'framer-motion';

import SiteSection from '@/components/portfolio/SiteSection';
import { getDevelopmentStats } from '@/constants/developmentStats';
import COMPANY_DATA from '@/data/DB_company.json';
import PROJECT_DATA from '@/data/DB_project.json';
import useCompaniesQuery from '@/hooks/queries/useCompaniesQuery';
import useProjectsQuery from '@/hooks/queries/useProjectsQuery';
import { usePortfolioTheme } from '@/hooks/usePortfolioTheme';
import { parseCompanyData, parseProjectData } from '@/utils/parser';

const DB_COMPANY = (COMPANY_DATA as ICompanyProperties[]).map(company => parseCompanyData(company));
const DB_PROJECT = (PROJECT_DATA as IProjectProperties[]).map(project => parseProjectData(project));
const STATS_CARD_STAGGER = 0.07;

/** 포트폴리오 Development Stats. 다시 켤 때는 PortfolioPage에서 렌더하면 된다. */
export const DevelopmentStatsSection = () => {
  const { gb } = usePortfolioTheme();
  const companyQuery = useCompaniesQuery();
  const projectQuery = useProjectsQuery();
  const stats = getDevelopmentStats(
    projectQuery.data ?? DB_PROJECT,
    companyQuery.data ?? DB_COMPANY,
  );

  return (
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
  );
};
