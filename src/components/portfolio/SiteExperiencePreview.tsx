import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import dayjs from 'dayjs';

import COMPANY_DATA from '@/data/DB_company.json';
import useCompaniesQuery from '@/hooks/queries/useCompaniesQuery';
import useProjectsQuery from '@/hooks/queries/useProjectsQuery';
import { usePortfolioTheme } from '@/hooks/usePortfolioTheme';
import { parseCompanyData } from '@/utils/parser';
import { formatResumeRole } from '@/utils/resumeDisplay';
import { sortProjectsByResumeOrder } from '@/utils/sortProjectsByResumeOrder';

import { CompanyCartridge } from './CompanyCartridge';
import { getCompanyCartTheme, FALLBACK_CART_THEME } from './companyCartTheme';

const KEY_CONTRIBUTION_LIMIT = 3;

const DB_COMPANY = (COMPANY_DATA as ICompanyProperties[]).map(c => parseCompanyData(c));

const formatCartPeriod = (start: string, end: string | null) => {
  const startLabel = start ? dayjs(start).format('YYYY.MM') : '????.??';
  const endLabel = end ? dayjs(end).format('YYYY.MM') : 'PRESENT';
  return `${startLabel} - ${endLabel}`;
};

const ROLE_EN: Record<string, string> = {
  '프런트 개발자': 'Frontend Developer',
  '프론트 개발자': 'Frontend Developer',
  '프론트엔드 개발자': 'Frontend Developer',
  '웹 개발자': 'Web Developer',
  개발자: 'Developer',
};

const toRoleEn = (role: string) => ROLE_EN[role] ?? (role.trim() ? role : 'Frontend Developer');

const YU_COMPANY_NAMES = new Set(['와이유파트너스', 'YU파트너스']);

const getCartLogo = (company: { name: string; iconUrl?: string; iconEmoji?: string }) => {
  if (YU_COMPANY_NAMES.has(company.name)) {
    return { logoLabel: 'YU' as const };
  }
  return {
    logoSrc: company.iconUrl,
    logoEmoji: company.iconEmoji,
  };
};

const SiteExperiencePreview = () => {
  const { gb, isDark: isDarkShell } = usePortfolioTheme();
  const detailTitleClass = isDarkShell ? 'text-white' : '';
  const detailDateClass = isDarkShell ? 'text-slate-300' : '';
  const detailBodyClass = isDarkShell ? 'text-slate-200' : '';

  const companyQuery = useCompaniesQuery();
  const projectQuery = useProjectsQuery();

  const companies = useMemo(() => {
    const data = companyQuery.data ?? DB_COMPANY;
    return data
      .filter(c => c.type === 'C')
      .sort((a, b) => dayjs(b.startDate).valueOf() - dayjs(a.startDate).valueOf());
  }, [companyQuery.data]);

  const [selectedCompanyId, setSelectedCompanyId] = useState('');

  useEffect(() => {
    if (!companies.length) return;
    const hasSelected = companies.some(company => company.id === selectedCompanyId);
    if (!hasSelected) setSelectedCompanyId(companies[0].id);
  }, [companies, selectedCompanyId]);

  const projects = (projectQuery.data ?? []).filter(
    project => project.isVisible && Boolean(project.slug),
  );
  const selectedCompany = companies.find(company => company.id === selectedCompanyId) ?? companies[0];
  const selectedProjects = selectedCompany
    ? sortProjectsByResumeOrder(projects.filter(project => project.companyId === selectedCompany.id))
    : [];

  const keyContributions = selectedCompany?.keyContributions.slice(0, KEY_CONTRIBUTION_LIMIT) ?? [];
  const selectedLogo: { logoLabel?: string; logoSrc?: string; logoEmoji?: string } = selectedCompany
    ? getCartLogo(selectedCompany)
    : {};
  const selectedCartTheme = selectedCompany ? getCompanyCartTheme(selectedCompany.name) : FALLBACK_CART_THEME;

  return (
    <div className='flex flex-col gap-5'>
      <div className='grid grid-cols-3 gap-2 sm:grid-cols-2 sm:justify-items-center sm:gap-7 lg:grid-cols-3'>
        {companies.map((company, index) => (
          <div key={company.id} className='min-w-0 w-full sm:flex sm:justify-center'>
            <CompanyCartridge
              company={{
                id: company.id,
                name: company.name,
                period: formatCartPeriod(company.startDate, company.endDate),
                orderLabel: String(index + 1).padStart(2, '0'),
                ...getCartLogo(company),
                description: toRoleEn(company.role),
                theme: getCompanyCartTheme(company.name),
                isActive: company.id === selectedCompanyId,
                onClick: () => setSelectedCompanyId(company.id),
              }}
            />
          </div>
        ))}
      </div>

      {selectedCompany && (
        <div
          className='flex flex-col gap-3 rounded p-5'
          style={{
            backgroundColor: gb.panel,
            border: `2px solid ${gb.border}`,
            boxShadow: `3px 3px 0 ${gb.border}`,
          }}
        >
          <div className='flex items-start justify-between gap-3'>
            <h3
              className={`m-0 flex items-center gap-2 text-2xl font-bold leading-tight ${detailTitleClass}`}
              style={isDarkShell ? undefined : { color: gb.text }}
            >
              {selectedCompany.iconEmoji && <span>{selectedCompany.iconEmoji}</span>}
              {!selectedCompany.iconEmoji && selectedLogo.logoLabel && (
                <span
                  aria-hidden='true'
                  className='flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold tracking-wide text-white'
                  style={{ backgroundColor: selectedCartTheme.accent }}
                >
                  {selectedLogo.logoLabel}
                </span>
              )}
              {!selectedCompany.iconEmoji && !selectedLogo.logoLabel && selectedCompany.iconUrl && (
                <img src={selectedCompany.iconUrl} alt='' className='h-7 w-7 rounded-sm object-cover' />
              )}
              <span>{selectedCompany.name}</span>
            </h3>
            <span
              className={`shrink-0 text-sm font-medium tabular-nums ${detailDateClass}`}
              style={isDarkShell ? undefined : { color: gb.textDim }}
            >
              {formatCartPeriod(selectedCompany.startDate, selectedCompany.endDate)}
            </span>
          </div>
          <p
            className={`m-0 text-base leading-7 ${detailBodyClass}`}
            style={isDarkShell ? undefined : { color: gb.textDim }}
          >
            <span className='font-semibold' style={{ color: gb.text }}>
              {formatResumeRole(selectedCompany.role)}
            </span>
            {selectedCompany.department && <span> | {selectedCompany.department}</span>}
          </p>
          {selectedCompany.description.length > 0 && (
            <div
              className={`flex flex-col gap-1 text-base leading-7 ${detailBodyClass}`}
              style={isDarkShell ? undefined : { color: gb.text }}
            >
              {selectedCompany.description.map((line, index) => (
                <p key={`${selectedCompany.id}_${index}`} className='m-0'>
                  {line}
                </p>
              ))}
            </div>
          )}

          {keyContributions.length > 0 && (
            <div className='mt-1 flex flex-col gap-2'>
              <span
                className='pixel-font text-[8px] tracking-wider uppercase'
                style={{ color: gb.textDim }}
              >
                Key Contributions
              </span>
              <ul
                className={`m-0 flex list-disc flex-col gap-1 pl-4 text-sm leading-6 ${detailBodyClass}`}
                style={isDarkShell ? undefined : { color: gb.text }}
              >
                {keyContributions.map((item, index) => (
                  <li key={`${selectedCompany.id}_contribution_${index}`}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {selectedProjects.length > 0 && (
            <div className='mt-1 flex flex-col gap-2'>
              <span
                className='pixel-font text-[8px] tracking-wider uppercase'
                style={{ color: gb.textDim }}
              >
                Related Projects
              </span>
              <ul className='m-0 flex list-none flex-col gap-1.5 p-0'>
                {selectedProjects.map(project => (
                  <li key={project.id}>
                    <Link
                      to={`/projects/${project.slug}`}
                      className={`group -mx-2 flex items-center justify-between gap-3 rounded-sm px-2 py-1.5 no-underline transition-colors ${isDarkShell ? 'hover:bg-white/5' : 'hover:bg-black/5'}`}
                    >
                      <span
                        className={`text-sm font-medium underline-offset-4 group-hover:underline ${detailBodyClass}`}
                        style={isDarkShell ? undefined : { color: gb.text }}
                      >
                        {project.name}
                      </span>
                      <span
                        aria-hidden='true'
                        className='shrink-0 text-sm transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
                        style={{ color: gb.textDim }}
                      >
                        ↗
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className='flex justify-end'>
        <Link
          to='/resume'
          className='pixel-font flex items-center gap-1 text-body-2xs transition-transform hover:translate-x-1'
          style={{ color: gb.accentText }}
        >
          View Full Resume →
        </Link>
      </div>
    </div>
  );
};

export default SiteExperiencePreview;
