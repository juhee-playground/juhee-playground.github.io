import { Link } from 'react-router-dom';

import dayjs from 'dayjs';
import { motion } from 'framer-motion';

import { getDevelopmentExperienceYears } from '@/constants/developmentStats';
import COMPANY_DATA from '@/data/DB_company.json';
import useCompaniesQuery from '@/hooks/queries/useCompaniesQuery';
import { usePortfolioTheme } from '@/hooks/usePortfolioTheme';
import { parseCompanyData } from '@/utils/parser';

interface ISiteHeroProps {
  onScrollToProjects: () => void;
}

const DB_COMPANY = (COMPANY_DATA as ICompanyProperties[]).map(company => parseCompanyData(company));
const CURRENT_STATUS_ADDITIONAL_BULLETS = [
  'Building & improving B2B SaaS products',
  'Open to new opportunities',
];

const STATUS_ITEM_DELAY_BASE = 0.5;
const STATUS_ITEM_DELAY_STEP = 0.1;

const leftVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const itemVariant = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const SiteHero = ({ onScrollToProjects }: ISiteHeroProps) => {
  const { gb } = usePortfolioTheme();
  const companyQuery = useCompaniesQuery();
  const companies = companyQuery.data ?? DB_COMPANY;
  const currentCompany = companies
    .filter(company => company.type === 'C' && !company.endDate)
    .sort((a, b) => b.startDate.localeCompare(a.startDate))[0];
  const now = dayjs();
  const developmentExperience = getDevelopmentExperienceYears(companies, now.toDate());
  const currentStatusBullets = [
    currentCompany
      ? `Frontend Developer at ${currentCompany.name}`
      : 'Frontend Developer',
    `${developmentExperience}+ years of development experience`,
    ...CURRENT_STATUS_ADDITIONAL_BULLETS,
  ];

  return (
    <div className='grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 items-center'>
      {/* ─── Left ─── */}
      <motion.div className='flex flex-col gap-5' variants={leftVariants} initial='hidden' animate='show'>
        <motion.p
          variants={itemVariant}
          className='pixel-font text-body-3xs tracking-[0.15em] uppercase'
          style={{ color: gb.accentText }}
        >
          ▸ Frontend Developer
        </motion.p>

        <motion.div variants={itemVariant} className='flex flex-col gap-2'>
          <h1
            className='m-0 text-5xl font-black tracking-tight leading-none md:text-6xl'
            style={{ color: gb.text }}
          >
            BAEK
            <br />
            JU HEE
          </h1>

          <p className='m-0 max-w-105 text-base leading-relaxed md:text-lg' style={{ color: gb.text }}>
            불편한 게 있으면 고치고,
            <br />
            필요한 게 있으면 직접 만듭니다.
          </p>
        </motion.div>

        <motion.div variants={itemVariant} className='flex flex-wrap gap-3 pt-1'>
          <button
            onClick={onScrollToProjects}
            className='pixel-font text-body-3xs px-5 py-3 transition-all hover:-translate-y-0.5 active:translate-y-0.5'
            style={{
              backgroundColor: gb.accent,
              color: gb.accentInk,
              border: `2px solid ${gb.accent}`,
              borderRadius: 4,
              boxShadow: `3px 3px 0 ${gb.border}`,
            }}
          >
            PROJECTS
          </button>
          <Link
            to='/resume'
            className='pixel-font text-body-3xs px-5 py-3 transition-all hover:-translate-y-0.5 active:translate-y-0.5'
            style={{
              color: gb.text,
              border: `2px solid ${gb.border}`,
              borderRadius: 4,
              boxShadow: `3px 3px 0 ${gb.border}`,
            }}
          >
            RESUME
          </Link>
        </motion.div>
      </motion.div>

      {/* ─── Right: Status card ─── */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className='p-6 flex flex-col gap-5'
        style={{
          backgroundColor: gb.panel,
          border: `2px solid ${gb.border}`,
          borderRadius: 4,
          boxShadow: `3px 3px 0 ${gb.border}`,
        }}
      >
        <div className='flex items-center gap-2'>
          <span className='w-2 h-2 shrink-0 animate-pulse' style={{ backgroundColor: gb.accent }} />
          <span className='pixel-font text-body-3xs tracking-wider uppercase' style={{ color: gb.text }}>
            Current Status
          </span>
        </div>

        <ul className='flex flex-col gap-3'>
          {currentStatusBullets.map((line, i) => (
            <motion.li
              key={line}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: STATUS_ITEM_DELAY_BASE + i * STATUS_ITEM_DELAY_STEP }}
              className='flex items-start gap-2.5'
            >
              <span className='mt-1.5 w-1.5 h-1.5 shrink-0' style={{ backgroundColor: gb.accent }} />
              <span className='text-sm leading-relaxed' style={{ color: gb.textDim }}>
                {line}
              </span>
            </motion.li>
          ))}
        </ul>

        <div className='pt-4 flex items-center justify-between' style={{ borderTop: `2px solid ${gb.border}` }}>
          <span className='pixel-font text-[7px] uppercase tracking-wider' style={{ color: gb.textDim }}>
            As of
          </span>
          <span className='pixel-font text-[8px] tabular-nums' style={{ color: gb.text }}>
            {now.format('YYYY.MM')}
          </span>
        </div>
      </motion.div>
    </div>
  );
};

export default SiteHero;
