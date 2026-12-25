import { useState } from 'react';
import { Link } from 'react-router-dom';

import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { alpha, useTheme } from '@mui/material/styles';
import Tooltip from '@mui/material/Tooltip';

import { CONTRIBUTION_CRITERIA } from '@/constants/contribution';
import { NOTION_COLOR_SET } from '@/constants/notion';
import usePrintMode from '@/hooks/usePrintMode';
import { useSettings } from '@/stores/useSettings';
import { cn } from '@/utils/classNames';
import {
  formatResumeProjectName,
  formatResumeProjectPeriod,
  formatResumeTeam,
  isSoloResumeTeam,
} from '@/utils/resumeDisplay';

const KEYWORD_TEXT_ALPHA = {
  solid: 1,
  purpleDark: 0.96,
  dark: 0.82,
  light: 0.88,
} as const;

const KEYWORD_FILL_ALPHA = {
  print: 0.45,
  purpleLight: 0.5,
  purpleDark: 0.18,
  dark: 0.16,
  light: 0.42,
} as const;

const KEYWORD_BORDER_ALPHA = {
  print: 0.4,
  purple: 0.45,
  purpleDark: 0.62,
  dark: 0.34,
  light: 0.28,
} as const;

const PARTICIPATION_RATE_MAX = 100;
const PARTICIPATION_RATE_MIN = 0;
const ABSOLUTE_URL = /^https?:\/\//i;

const toExternalHref = (url: string): string => (ABSOLUTE_URL.test(url) ? url : `https://${url}`);

const readKeywordTone = (colorName: string, isDark: boolean, isPrintMode: boolean) => {
  if (colorName === 'purple') {
    return isDark && !isPrintMode
      ? {
          accent: '#d7b3f5',
          fill: '#d7b3f5',
          textAlpha: KEYWORD_TEXT_ALPHA.purpleDark,
          fillAlpha: KEYWORD_FILL_ALPHA.purpleDark,
          borderAlpha: KEYWORD_BORDER_ALPHA.purpleDark,
        }
      : {
          accent: '#7b1fa2',
          fill: '#e1bee7',
          textAlpha: KEYWORD_TEXT_ALPHA.solid,
          fillAlpha: isPrintMode ? KEYWORD_FILL_ALPHA.print : KEYWORD_FILL_ALPHA.purpleLight,
          borderAlpha: KEYWORD_BORDER_ALPHA.purple,
        };
  }

  const notionColor = NOTION_COLOR_SET[colorName] ?? NOTION_COLOR_SET.default;
  const accent = notionColor.text === 'white' ? '#9ca3af' : notionColor.text;
  const fill = notionColor.bg === 'inherit' ? accent : notionColor.bg;

  return {
    accent,
    fill,
    textAlpha: isPrintMode ? KEYWORD_TEXT_ALPHA.solid : isDark ? KEYWORD_TEXT_ALPHA.dark : KEYWORD_TEXT_ALPHA.light,
    fillAlpha: isPrintMode ? KEYWORD_FILL_ALPHA.print : isDark ? KEYWORD_FILL_ALPHA.dark : KEYWORD_FILL_ALPHA.light,
    borderAlpha: isPrintMode
      ? KEYWORD_BORDER_ALPHA.print
      : isDark
        ? KEYWORD_BORDER_ALPHA.dark
        : KEYWORD_BORDER_ALPHA.light,
  };
};

const FOLDED_SECTIONS = [
  { key: 'problem', label: 'Problem' },
  { key: 'impact', label: 'Impact' },
] as const;

const readContributionCriteria = (contribution: IContribution | null) =>
  CONTRIBUTION_CRITERIA.map(item => ({
    key: item.key,
    label: item.label,
    content: contribution?.criteria[item.key].trim() ?? '',
  })).filter(item => item.content);

const ContributionBreakdown = ({ contribution }: { readonly contribution: IContribution | null }) => (
  <div className='flex max-w-72 flex-col gap-2 py-1'>
    <p className='m-0 text-[11px] leading-snug opacity-80'>아래 4가지 관점을 종합해 산정한 기여도입니다.</p>
    {CONTRIBUTION_CRITERIA.map(item => {
      const score = contribution?.scores[item.key] ?? null;
      return (
        <div key={item.key} className='flex flex-col gap-0.5'>
          <div className='flex items-center justify-between gap-3 text-xs font-semibold'>
            <span>{item.label}</span>
            <span className='tabular-nums'>{score === null ? '-' : score}</span>
          </div>
          {score !== null && (
            <span className='block h-1 w-full overflow-hidden rounded-full bg-white/20'>
              <span
                className='block h-full rounded-full bg-white/80'
                style={{ width: `${Math.min(PARTICIPATION_RATE_MAX, Math.max(PARTICIPATION_RATE_MIN, score))}%` }}
              />
            </span>
          )}
          <span className='text-[11px] leading-snug opacity-70'>{item.description}</span>
        </div>
      );
    })}
  </div>
);

const CONTRIBUTION_BULLET = /^[-•*]\s+|^\d+[.)]\s+/;

const readContributionItems = (content: string): readonly string[] => {
  const lines = content
    .split(/\n+/)
    .map(line => line.trim())
    .filter(Boolean);
  const bullets = lines.filter(line => CONTRIBUTION_BULLET.test(line));
  const source = bullets.length > 0 ? bullets : lines;

  return source.map(line => line.replace(CONTRIBUTION_BULLET, '').trim()).filter(Boolean);
};

const normalizeDetailContent = (content: string) =>
  content
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map(line => line.trimEnd())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

interface IDetailBlockProps {
  label: string;
  content: string;
  isPrintMode: boolean;
  isDark: boolean;
}

const DetailBlock = ({ label, content, isPrintMode, isDark }: IDetailBlockProps) => {
  const normalized = normalizeDetailContent(content);

  return (
    <div className='my-2'>
      <p
        className={cn(
          'm-0 mb-1 text-avatar font-bold tracking-wide',
          isPrintMode ? 'text-[#333]' : isDark ? 'text-white/45' : 'text-black/45',
        )}
      >
        {label}
      </p>
      <p
        className={cn(
          'm-0 text-sm leading-relaxed whitespace-pre-line',
          isPrintMode ? 'text-[#181717]' : isDark ? 'text-white/80' : 'text-[#181717]',
        )}
      >
        {normalized}
      </p>
    </div>
  );
};

const ContributionText = ({ text }: { readonly text: string }) => {
  const separatorIndex = text.indexOf(':');
  if (separatorIndex <= 0) return <>{text}</>;

  return (
    <>
      <b className='font-semibold'>{text.slice(0, separatorIndex)}</b>
      {text.slice(separatorIndex)}
    </>
  );
};

const SubListItem = ({ info, showDetailToggle = true }: ISubListProps) => {
  const projectData = info;
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const readSection = (value: unknown) => (typeof value === 'string' ? value.trim() : '');
  const readSections = (sections: readonly { key: keyof IProjectData; label: string }[]) =>
    sections
      .map(section => ({ ...section, content: readSection(projectData[section.key]) }))
      .filter(section => section.content);

  const contributionItems = readContributionItems(readSection(projectData.keyContributions));
  const foldedSections = readSections(FOLDED_SECTIONS);

  const { isPrintMode } = usePrintMode();
  const { pointColor, showContribution } = useSettings();
  const [isCriteriaOpen, setIsCriteriaOpen] = useState(false);
  const isDark = useTheme().palette.mode === 'dark';
  const periodLabel = formatResumeProjectPeriod(projectData.period);
  const projectName = formatResumeProjectName(projectData);
  const projectUrl = projectData.url.trim();
  const showFolded = isDetailOpen;
  const participationRate =
    typeof projectData.participationRate === 'number'
      ? Math.min(PARTICIPATION_RATE_MAX, Math.max(PARTICIPATION_RATE_MIN, projectData.participationRate))
      : null;
  const teamComposition = formatResumeTeam(projectData.numberOfParticipants);
  const isSoloProject = isSoloResumeTeam(projectData.numberOfParticipants);
  const isContributionVisible = showContribution && !isSoloProject;
  const criteriaItems = readContributionCriteria(projectData.contribution);
  const hasCriteria = criteriaItems.length > 0;

  return (
    <section className={cn('print-keep pb-0.5', isPrintMode ? 'my-2' : 'my-3')} key={`project__${projectData.id}`}>
      <div className='my-1 flex w-full flex-col gap-1'>
        {projectData.slug && !isPrintMode ? (
          <Link
            to={`/projects/${projectData.slug}`}
            className={cn(
              'm-0 min-w-0 font-semibold leading-snug hover:underline',
              isPrintMode ? 'text-sm' : 'text-base',
            )}
          >
            {projectName}
          </Link>
        ) : (
          <h4 className={cn('m-0 min-w-0 font-semibold leading-snug', isPrintMode ? 'text-sm' : 'text-base')}>
            {projectName}
          </h4>
        )}

        <p
          className={cn(
            'm-0 flex flex-wrap items-center gap-x-1.5 gap-y-1',
            isPrintMode ? 'text-xs text-[#555]' : 'text-sm',
            !isPrintMode && (isDark ? 'text-white/60' : 'text-black/60'),
          )}
        >
          {periodLabel && <span className='m-0 tabular-nums leading-snug'>{periodLabel}</span>}
          {periodLabel && teamComposition && <span className='m-0 leading-snug'>·</span>}
          {teamComposition && <span className='m-0 leading-snug'>{teamComposition}</span>}
          {isContributionVisible && participationRate !== null && (
            <>
              <span className='m-0 leading-snug'>· 기여도</span>
              {!isPrintMode && (
                <Tooltip
                  arrow
                  placement='bottom-start'
                  title={<ContributionBreakdown contribution={projectData.contribution} />}
                >
                <span className='inline-flex cursor-help items-center gap-1.5'>
                <span
                  role='progressbar'
                  aria-valuenow={participationRate}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label='기여도'
                  className={cn(
                    'inline-block h-1.5 w-16 overflow-hidden rounded-full',
                    isDark ? 'bg-white/12' : 'bg-black/10',
                  )}
                >
                  <span
                    className={cn('block h-full rounded-full', isDark ? 'bg-white/70' : 'bg-black/55')}
                    style={{ width: `${participationRate}%` }}
                  />
                </span>
                <span className='m-0 font-semibold tabular-nums leading-snug'>{participationRate}%</span>
                </span>
                </Tooltip>
              )}
              {isPrintMode && (
                <span className='m-0 font-semibold tabular-nums leading-snug'>{participationRate}%</span>
              )}
              {hasCriteria && !isPrintMode && (
                <button
                  type='button'
                  aria-label='기여도 상세'
                  aria-expanded={isCriteriaOpen}
                  aria-controls={`contribution-${projectData.id}`}
                  onClick={() => setIsCriteriaOpen(open => !open)}
                  className={cn(
                    'inline-flex cursor-pointer items-center border-0 bg-transparent p-0',
                    isCriteriaOpen
                      ? isDark
                        ? 'text-white/85'
                        : 'text-black/75'
                      : isDark
                        ? 'text-white/45 hover:text-white/75'
                        : 'text-black/40 hover:text-black/70',
                  )}
                >
                  <InfoOutlinedIcon sx={{ fontSize: 15 }} />
                </button>
              )}
            </>
          )}
        </p>

        {isContributionVisible && hasCriteria && (isPrintMode || isCriteriaOpen) && (
          <dl
            id={`contribution-${projectData.id}`}
            className={cn(
              'm-0 mt-1 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-md px-3 py-2',
              isPrintMode
                ? 'border border-[#e6e6e6] text-[#333]'
                : isDark
                  ? 'bg-white/5 text-white/75'
                  : 'bg-black/3 text-black/70',
            )}
          >
            {criteriaItems.map(item => (
              <div key={item.key} className='contents'>
                <dt className='m-0 whitespace-nowrap text-xs font-semibold leading-relaxed'>{item.label}</dt>
                <dd className='m-0 whitespace-pre-line text-xs leading-relaxed'>{item.content}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      {projectUrl && (
        <a
          href={toExternalHref(projectUrl)}
          target='_blank'
          rel='noreferrer'
          className={cn(
            'inline-block max-w-full break-all text-xs leading-snug underline underline-offset-2',
            isPrintMode ? 'text-[#1a4fbf]' : isDark ? 'text-[#8eb7ff]' : 'text-[#1a4fbf]',
          )}
        >
          {projectUrl}
        </a>
      )}

      {!isPrintMode && (projectData.keywords ?? []).length > 0 && (
        <ul className='my-2 flex list-none flex-wrap gap-1.5 p-0'>
          {projectData.keywords.map(keyword => {
            const tone = readKeywordTone(keyword.color, isDark, isPrintMode);

            return (
              <li key={`keyword_${projectData.id}_${keyword.id}`}>
                <span
                  className='inline-flex items-center rounded-sm border px-2 py-1 text-[11px] font-medium leading-none'
                  style={{
                    color: alpha(tone.accent, tone.textAlpha),
                    backgroundColor: alpha(tone.fill, tone.fillAlpha),
                    borderColor: alpha(tone.accent, tone.borderAlpha),
                  }}
                >
                  {keyword.name}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {contributionItems.length > 0 && (
        <div
          className={cn(
            'my-2 flex gap-3 rounded-md px-3 py-2.5',
            isPrintMode ? 'border border-[#e6e6e6] bg-[#f7f7f7]' : isDark ? 'bg-white/5' : 'bg-black/3',
          )}
        >
          <span
            aria-hidden='true'
            className='w-0.5 shrink-0 self-stretch rounded-full'
            style={{ backgroundColor: pointColor.hex }}
          />
          <div className='flex min-w-0 flex-col gap-1'>
            <ul className='m-0 flex list-disc flex-col gap-0.5 pl-4'>
              {contributionItems.map(item => (
                <li
                  key={`${projectData.id}_${item}`}
                  className={cn(
                    'text-sm leading-relaxed',
                    isPrintMode ? 'text-[#181717]' : isDark ? 'text-white/80' : 'text-[#181717]',
                  )}
                >
                  <ContributionText text={item} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {isPrintMode ? (
        <p className='my-1.5 text-xs leading-snug text-[#555]'>
          {projectData.techStackOptions.map(stack => stack.name).join(', ')}
        </p>
      ) : (
      <ul className='flex flex-wrap gap-1.5 list-none my-2 p-0'>
        {projectData.techStackOptions.map((stack, index) => (
          <li key={`tech_stack_${projectData.id}_${stack.id}_${index}`}>
            <span
              className={cn(
                'inline-flex items-center px-2 py-1 border rounded-sm',
                'text-[11px] font-medium leading-none',
                isPrintMode
                  ? 'border-[#bbb] text-[#333]'
                  : isDark
                    ? 'border-white/15 bg-white/4 text-white/65'
                    : 'border-black/10 bg-black/3 text-black/60',
              )}
            >
              {stack.name}
            </span>
          </li>
        ))}
      </ul>
      )}

      {showDetailToggle && !isPrintMode && foldedSections.length > 0 && (
        <button
          type='button'
          aria-expanded={isDetailOpen}
          aria-controls={`project-detail-${projectData.id}`}
          onClick={() => setIsDetailOpen(open => !open)}
          className={cn(
            'my-2 cursor-pointer border-0 bg-transparent p-0 text-[11px] font-bold tracking-wide',
            'print:hidden',
            isDark ? 'text-white/45 hover:text-white/75' : 'text-black/45 hover:text-black/75',
          )}
        >
          {isDetailOpen ? '접기' : '더보기'}
        </button>
      )}

      {showDetailToggle && foldedSections.length > 0 && (
        <div id={`project-detail-${projectData.id}`} className={cn(!showFolded && 'hidden')}>
          {foldedSections.map(section => (
            <DetailBlock
              key={`${projectData.id}_${section.key}`}
              label={section.label}
              content={section.content}
              isPrintMode={isPrintMode}
              isDark={isDark}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default SubListItem;
