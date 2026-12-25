import { KeyboardEvent, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import ohcoachUltimateScreen from '@/assets/screenshot/ohcoach-ultimate-main.webp';
import sideFutsalInsideScreen from '@/assets/screenshot/side-futsal-inside-main.webp';
import tindloScreen from '@/assets/screenshot/company-saas-service-main.webp';
import { usePortfolioTheme } from '@/hooks/usePortfolioTheme';
import { cn } from '@/utils/classNames';

interface IFeaturedProjectShowcaseProps {
  readonly projects: readonly IProjectData[];
  readonly companyNameById: Readonly<Record<string, string>>;
}

interface IProjectSelectorProps {
  readonly projects: readonly IProjectData[];
  readonly selectedId: string;
  readonly onSelect: (projectId: string) => void;
}

interface IProjectScreenProps {
  readonly project: IProjectData;
  readonly placeholderLabel: string;
}

interface IProjectInfoProps {
  readonly project: IProjectData;
  readonly companyName?: string;
  readonly orderLabel: string;
  readonly totalLabel: string;
}

const TECH_STACK_LIMIT = 5;
const ORDER_PAD_LENGTH = 2;
const INDEX_STEP = 1;
const FIRST_INDEX = 0;
const UNSELECTED_TAB_INDEX = -1;
const SIDE_PROJECT_COMPANY = 'Side Projects';
const CONTRIBUTION_BULLET = /^\s*[•\-*]\s+/;

/** slug별 스크린샷. 값이 없으면 placeholder를 쓴다. */
const PROJECT_SCREEN_SRC: Readonly<Record<string, string>> = {
  'company-saas-service': tindloScreen,
  'ohcoach-ultimate': ohcoachUltimateScreen,
  'side-futsal-inside': sideFutsalInsideScreen,
};

const formatOrderLabel = (index: number) => String(index + 1).padStart(ORDER_PAD_LENGTH, '0');

const readServiceType = (project: IProjectData) =>
  [...(project.projectType ?? []), ...(project.domain ?? [])]
    .map(tag => tag.name.trim())
    .filter(Boolean)
    .join(' · ');

const readSummary = (project: IProjectData) => (project.summary || project.description || '').trim();

const parseContributionItems = (content: string): readonly string[] => {
  const lines = content
    .split(/\n+/)
    .map(line => line.trim())
    .filter(Boolean);
  const bullets = lines.filter(line => CONTRIBUTION_BULLET.test(line));
  const source = bullets.length > 0 ? bullets : lines;

  return source.map(line => line.replace(CONTRIBUTION_BULLET, '').trim()).filter(Boolean);
};

const readPlaceholderLabel = (project: IProjectData, companyName?: string) => {
  if (companyName && companyName !== SIDE_PROJECT_COMPANY) return companyName;
  return project.name;
};

const readProjectTitle = (projectName: string, companyName?: string) => {
  if (!companyName || companyName === SIDE_PROJECT_COMPANY) return projectName;
  return `${companyName}-${projectName}`;
};

const getMovedIndex = (key: string, current: number, last: number): number | null => {
  if (key === 'ArrowRight' || key === 'ArrowDown') return current === last ? FIRST_INDEX : current + 1;
  if (key === 'ArrowLeft' || key === 'ArrowUp') return current === FIRST_INDEX ? last : current - 1;
  if (key === 'Home') return FIRST_INDEX;
  if (key === 'End') return last;
  return null;
};

const ProjectSelector = ({ projects, selectedId, onSelect }: IProjectSelectorProps) => {
  const { gb } = usePortfolioTheme();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const currentIndex = projects.findIndex(project => project.id === selectedId);
    const nextIndex = getMovedIndex(event.key, currentIndex, projects.length - INDEX_STEP);
    if (nextIndex === null || nextIndex < FIRST_INDEX) return;

    event.preventDefault();
    const nextProject = projects[nextIndex];
    if (!nextProject) return;

    onSelect(nextProject.id);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <div
      role='tablist'
      aria-label='Featured projects'
      onKeyDown={handleKeyDown}
      className='flex gap-3 overflow-x-auto pb-1 md:grid md:grid-cols-3 md:overflow-visible md:pb-0'
    >
      {projects.map((project, index) => {
        const isSelected = project.id === selectedId;
        const serviceType = readServiceType(project);

        return (
          <button
            key={project.id || project.slug || project.name}
            ref={element => {
              tabRefs.current[index] = element;
            }}
            type='button'
            role='tab'
            id={`featured-tab-${project.id}`}
            aria-selected={isSelected}
            aria-controls='featured-showcase-panel'
            tabIndex={isSelected ? FIRST_INDEX : UNSELECTED_TAB_INDEX}
            onClick={() => onSelect(project.id)}
            className={cn(
              'flex w-[78%] shrink-0 flex-col gap-2 rounded p-4 text-left md:w-auto md:min-w-0',
              'focus-visible:outline-2 focus-visible:outline-offset-2',
            )}
            style={{
              backgroundColor: isSelected ? gb.panel2 : gb.panel,
              border: `${isSelected ? 3 : 2}px solid ${isSelected ? gb.borderStrong : gb.border}`,
              boxShadow: isSelected ? `4px 4px 0 ${gb.borderStrong}` : `3px 3px 0 ${gb.border}`,
              outlineColor: gb.accent,
            }}
          >
            <div className='flex items-center justify-between gap-2'>
              <span className='pixel-font text-[8px] tracking-wider' style={{ color: gb.textDim }}>
                PROJECT {formatOrderLabel(index)}
              </span>
              {isSelected && (
                <span className='pixel-font text-[8px] tracking-wider' style={{ color: gb.accentText }}>
                  SELECTED
                </span>
              )}
            </div>
            <h3 className='m-0 line-clamp-2 text-sm font-bold leading-snug md:text-base' style={{ color: gb.text }}>
              {project.name}
            </h3>
            {serviceType && (
              <p className='m-0 text-xs leading-5' style={{ color: gb.textDim }}>
                {serviceType}
              </p>
            )}
          </button>
        );
      })}
    </div>
  );
};

const ProjectInfo = ({ project, companyName, orderLabel, totalLabel }: IProjectInfoProps) => {
  const { gb } = usePortfolioTheme();
  const summary = readSummary(project);
  const serviceType = readServiceType(project);
  const title = readProjectTitle(project.name, companyName);
  const contributions = parseContributionItems(project.keyContributions || '');
  const tags = project.techStackOptions.slice(0, TECH_STACK_LIMIT);

  return (
    <div
      className='flex flex-col gap-5 rounded p-5 md:p-6'
      style={{
        backgroundColor: gb.panel,
        border: `2px solid ${gb.border}`,
        boxShadow: `3px 3px 0 ${gb.border}`,
      }}
    >
      <div className='flex flex-col gap-3'>
        <div className='flex flex-wrap items-center justify-between gap-x-3 gap-y-1'>
          <span className='pixel-font shrink-0 text-[8px] tracking-wider' style={{ color: gb.textDim }}>
            PROJECT {orderLabel} / {totalLabel}
          </span>
          {serviceType && (
            <span
              className='pixel-font text-[8px] tracking-wider uppercase'
              style={{ color: gb.accentText }}
            >
              {serviceType}
            </span>
          )}
        </div>

        <h3 className='m-0 text-2xl font-bold leading-tight md:text-[28px]' style={{ color: gb.text }}>
          {title}
        </h3>

        {summary && (
          <p className='m-0 text-sm leading-7 md:text-base' style={{ color: gb.text }}>
            {summary}
          </p>
        )}
      </div>

      {contributions.length > 0 && (
        <div className='flex flex-col gap-3'>
          <span className='pixel-font text-[8px] tracking-wider uppercase' style={{ color: gb.textDim }}>
            Key Contributions
          </span>
          <ul className='m-0 flex list-disc flex-col gap-2.5 pl-4 text-sm leading-6' style={{ color: gb.text }}>
            {contributions.map(item => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      <div className='flex flex-col gap-4'>
        {tags.length > 0 && (
          <div className='flex flex-wrap gap-1.5'>
            {tags.map(stack => (
              <span
                key={`${project.id}_${stack.id}`}
                className='rounded-sm px-2 py-0.5 text-avatar font-semibold'
                style={{
                  backgroundColor: gb.bg,
                  color: gb.text,
                  border: `1px solid ${gb.border}`,
                }}
              >
                {stack.name}
              </span>
            ))}
          </div>
        )}

        <div className='flex justify-end'>
          <Link
            to={`/projects/${project.slug}`}
            className='pixel-font text-[8px] tracking-wide no-underline transition-transform hover:translate-x-0.5'
            style={{ color: gb.accentText }}
          >
            VIEW PROJECT DETAILS →
          </Link>
        </div>
      </div>
    </div>
  );
};

const ProjectScreen = ({ project, placeholderLabel }: IProjectScreenProps) => {
  const { gb } = usePortfolioTheme();
  const screenSrc = PROJECT_SCREEN_SRC[project.slug] ?? null;

  return (
    <div
      className='overflow-hidden rounded'
      style={{
        backgroundColor: gb.bg,
        border: `1px solid ${gb.border}`,
      }}
    >
      {screenSrc ? (
        <img
          src={screenSrc}
          alt={`${project.name} 서비스 화면`}
          className='block h-auto w-full'
        />
      ) : (
        <div className='flex aspect-[16/10] w-full items-center justify-center px-4'>
          <span className='text-center text-lg font-bold tracking-tight md:text-2xl' style={{ color: gb.text }}>
            {placeholderLabel}
          </span>
        </div>
      )}
    </div>
  );
};

export const FeaturedProjectShowcase = ({
  projects,
  companyNameById,
}: IFeaturedProjectShowcaseProps) => {
  const [selectedId, setSelectedId] = useState(projects[FIRST_INDEX]?.id ?? '');
  const selectedProject = projects.find(project => project.id === selectedId) ?? projects[FIRST_INDEX];

  if (!selectedProject) return null;

  const foundIndex = projects.findIndex(project => project.id === selectedProject.id);
  const selectedIndex = foundIndex < FIRST_INDEX ? FIRST_INDEX : foundIndex;
  const companyName = companyNameById[selectedProject.companyId];
  const placeholderLabel = readPlaceholderLabel(selectedProject, companyName);

  return (
    <div className='flex flex-col gap-4'>
      <ProjectSelector projects={projects} selectedId={selectedProject.id} onSelect={setSelectedId} />

      <div
        role='tabpanel'
        id='featured-showcase-panel'
        aria-labelledby={`featured-tab-${selectedProject.id}`}
        className='flex flex-col gap-4'
      >
        <div key={`info-${selectedProject.id}`} className='showcase-fade min-w-0'>
          <ProjectInfo
            project={selectedProject}
            companyName={companyName}
            orderLabel={formatOrderLabel(selectedIndex)}
            totalLabel={formatOrderLabel(projects.length - INDEX_STEP)}
          />
        </div>
        <div key={`screen-${selectedProject.id}`} className='showcase-fade min-w-0'>
          <ProjectScreen project={selectedProject} placeholderLabel={placeholderLabel} />
        </div>
      </div>
    </div>
  );
};
