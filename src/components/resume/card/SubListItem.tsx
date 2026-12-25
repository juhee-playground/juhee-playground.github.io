import { useState } from 'react';
import { Link } from 'react-router-dom';

import OpenInNewIcon from '@mui/icons-material/OpenInNew';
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
const STANDARD_CONTRIBUTION_LIMIT = 3;
const EXTERNAL_LINK_ICON_SIZE = {
  print: 13,
  screen: 15,
} as const;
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

const readContributionScores = (contribution: IContribution | null) =>
  CONTRIBUTION_CRITERIA.map(item => ({
    key: item.key,
    label: item.label,
    score: contribution?.scores[item.key] ?? null,
  })).filter(item => item.score !== null);

const ContributionBreakdown = ({ contribution }: { readonly contribution: IContribution | null }) => (
  <div className='flex max-w-72 flex-col gap-2 py-1'>
    <p className='m-0 text-avatar leading-snug opacity-80'>아래 4가지 관점을 종합해 산정한 기여도입니다.</p>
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
  const isDark = useTheme().palette.mode === 'dark';
  const periodLabel = formatResumeProjectPeriod(projectData.period);
  const projectName = formatResumeProjectName(projectData);
  const projectUrl = projectData.url.trim();
  const showFolded = isDetailOpen;
  const rawRate = projectData.contribution?.percentage ?? projectData.participationRate;
  const participationRate =
    typeof rawRate === 'number' ? Math.min(PARTICIPATION_RATE_MAX, Math.max(PARTICIPATION_RATE_MIN, rawRate)) : null;
  const teamComposition = formatResumeTeam(projectData.numberOfParticipants);
  const isSoloProject = isSoloResumeTeam(projectData.numberOfParticipants);
  const isContributionVisible =
    showContribution && !isSoloProject && projectData.resumeDisplayLevel !== 'compact';
  const scoreItems = readContributionScores(projectData.contribution);
  const displayLevel = projectData.resumeDisplayLevel;
  const isCompact = displayLevel === 'compact';
  const visibleItems =
    displayLevel === 'standard' ? contributionItems.slice(0, STANDARD_CONTRIBUTION_LIMIT) : contributionItems;
  const compactDescription = readSection(projectData.summary) || contributionItems[0] || '';
  const showTeam = displayLevel === 'primary';
  const titleSize = isPrintMode ? 'text-sm' : 'text-base';
  const metaTextClass = cn(
    isPrintMode ? 'text-xs text-[#555]' : 'text-sm',
    !isPrintMode && (isDark ? 'text-white/60' : 'text-black/60'),
  );
  const showTeamMeta = showTeam && Boolean(teamComposition);
  const showRateMeta = isContributionVisible && participationRate !== null;
  const showMetaRow = showTeamMeta || showRateMeta;
  const sectionSpacing = isCompact ? (isPrintMode ? 'my-1' : 'my-2') : isPrintMode ? 'my-2' : 'my-3';
  const techStackText = projectData.techStackOptions.map(stack => stack.name).join(', ');
  const titleNode =
    projectData.slug && !isPrintMode ? (
      <Link
        to={`/projects/${projectData.slug}`}
        className={cn('m-0 min-w-0 break-keep font-semibold leading-snug hover:underline', titleSize)}
      >
        {projectName}
      </Link>
    ) : (
      <h4 className={cn('m-0 min-w-0 break-keep font-semibold leading-snug', titleSize)}>
        {projectName}
      </h4>
    );

  const externalLinkAnchor = projectUrl ? (
    <a
      href={toExternalHref(projectUrl)}
      target='_blank'
      rel='noopener noreferrer'
      aria-label={`${projectName} 외부 사이트 열기 (${projectUrl})`}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current/40',
        isPrintMode
          ? 'p-0.5 text-[#555]'
          : cn(
              '-my-1 p-1.5',
              isDark ? 'text-white/50 hover:text-white/85' : 'text-black/45 hover:text-black/80',
            ),
      )}
    >
      <OpenInNewIcon
        sx={{ fontSize: isPrintMode ? EXTERNAL_LINK_ICON_SIZE.print : EXTERNAL_LINK_ICON_SIZE.screen }}
        aria-hidden='true'
      />
    </a>
  ) : null;

  const externalLinkNode =
    externalLinkAnchor && !isPrintMode ? (
      <Tooltip
        arrow
        placement='top'
        title={
          <span className='flex flex-col gap-0.5 py-0.5'>
            <span className='text-[11px] font-semibold'>외부 사이트 열기</span>
            <span className='break-all text-[11px] opacity-85'>{projectUrl}</span>
          </span>
        }
      >
        {externalLinkAnchor}
      </Tooltip>
    ) : (
      externalLinkAnchor
    );

  return (
    <section className={cn('print-keep pb-0.5', sectionSpacing)} key={`project__${projectData.id}`}>
      <div className='my-1 flex w-full flex-col gap-1'>
        <div className='flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1'>
          <div className='flex min-w-0 flex-1 items-center gap-1'>
            {titleNode}
            {externalLinkNode}
          </div>
          {periodLabel && (
            <span className={cn('m-0 shrink-0 tabular-nums leading-snug', metaTextClass)}>{periodLabel}</span>
          )}
        </div>

        {showMetaRow && (
          <p className={cn('m-0 flex flex-wrap items-center gap-x-1.5 gap-y-1', metaTextClass)}>
            {showTeamMeta && <span className='m-0 leading-snug'>{teamComposition}</span>}
            {showRateMeta && (
              <>
                <span className='m-0 leading-snug'>
                  {showTeamMeta ? '· 기여도' : '기여도'}
                </span>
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
              </>
            )}
          </p>
        )}

        {isContributionVisible && isPrintMode && scoreItems.length > 0 && (
          <p className='m-0 text-[11px] leading-snug text-[#666]'>
            {scoreItems.map(item => `${item.label} ${item.score}`).join(' · ')}
          </p>
        )}
      </div>

      {!isPrintMode && !isCompact && (projectData.keywords ?? []).length > 0 && (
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

      {isCompact && compactDescription && (
        <p
          className={cn(
            'my-1.5 text-sm leading-relaxed',
            isPrintMode ? 'text-[#181717]' : isDark ? 'text-white/80' : 'text-[#181717]',
          )}
        >
          <ContributionText text={compactDescription} />
        </p>
      )}

      {!isCompact && visibleItems.length > 0 && (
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
              {visibleItems.map(item => (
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

      {isPrintMode || isCompact ? (
        <p
          className={cn(
            'text-xs leading-snug',
            'my-1.5',
            isPrintMode ? 'text-[#555]' : isDark ? 'text-white/55' : 'text-black/55',
          )}
        >
          {techStackText}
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
