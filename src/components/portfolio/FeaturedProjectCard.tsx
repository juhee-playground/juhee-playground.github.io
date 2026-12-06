import { Link } from 'react-router-dom';

import { useSettings } from '@/stores/useSettings';
import { cn } from '@/utils/classNames';

import { getProjectCartTheme } from './domainCartTheme';
import { getGameBoyPalette } from './gameboyPalette';

interface IFeaturedProjectCardProps {
  readonly project: IProjectData;
  readonly index: number;
  readonly companyName?: string;
}

const formatPeriod = (period: string) => {
  if (!period?.trim()) return '';
  return period.replace(/-/g, '.').replace(/\s*~\s*/g, ' ~ ');
};

/** Featured Projects용 패널 카드. Experience 상세 패널과 같은 톤, 카트리지와 구분. */
export const FeaturedProjectCard = ({
  project,
  index,
  companyName,
}: IFeaturedProjectCardProps) => {
  const { pointColor, shellStyle } = useSettings();
  const gb = getGameBoyPalette(shellStyle, pointColor.hex);
  const isDarkShell = shellStyle === 'pocket';
  const domainNames = (project.domain ?? []).map(tag => tag.name);
  const theme = getProjectCartTheme(domainNames, companyName ?? '');

  const orderLabel = String(index + 1).padStart(2, '0');
  const summary = (project.summary || project.description || '').trim();
  const tags = project.techStackOptions.slice(0, 5);
  const titleClass = isDarkShell ? 'text-white' : '';
  const mutedClass = isDarkShell ? 'text-slate-300' : '';
  const bodyClass = isDarkShell ? 'text-slate-200' : '';

  return (
    <Link
      to={`/projects/${project.slug}`}
      aria-label={`${project.name} 상세 보기`}
      className='group flex h-full min-w-0 flex-col no-underline'
    >
      <article
        className='flex h-full flex-col gap-3 rounded p-5 transition-transform duration-200 group-hover:-translate-y-0.5'
        style={{
          backgroundColor: gb.panel,
          border: `2px solid ${gb.border}`,
          boxShadow: `3px 3px 0 ${gb.border}`,
        }}
      >
        <div className='flex items-start justify-between gap-3'>
          <div className='flex min-w-0 flex-col gap-1.5'>
            <span className='pixel-font text-[8px] tracking-wider' style={{ color: gb.textDim }}>
              PROJECT {orderLabel}
            </span>
            <h3
              className={cn('m-0 text-xl font-bold leading-tight', titleClass)}
              style={isDarkShell ? undefined : { color: gb.text }}
            >
              {project.name}
            </h3>
          </div>
          <span
            className={cn('shrink-0 text-sm font-medium tabular-nums', mutedClass)}
            style={isDarkShell ? undefined : { color: gb.textDim }}
          >
            {formatPeriod(project.period)}
          </span>
        </div>

        <p
          className={cn('m-0 text-sm leading-6', bodyClass)}
          style={isDarkShell ? undefined : { color: gb.textDim }}
        >
          {companyName && (
            <span className='font-semibold' style={{ color: gb.text }}>
              {companyName}
            </span>
          )}
          {theme.domainLabel && (
            <>
              {companyName && <span> | </span>}
              <span>{theme.domainLabel}</span>
            </>
          )}
          {project.role && (
            <>
              <span> | </span>
              <span className='font-semibold' style={{ color: gb.text }}>
                {project.role}
              </span>
            </>
          )}
        </p>

        {summary && (
          <p
            className={cn('m-0 flex-1 text-sm leading-6', bodyClass)}
            style={isDarkShell ? undefined : { color: gb.text }}
          >
            {summary}
          </p>
        )}

        {tags.length > 0 && (
          <div className='flex flex-col gap-2'>
            <span className='pixel-font text-[8px] tracking-wider uppercase' style={{ color: gb.textDim }}>
              Tech Stack
            </span>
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
          </div>
        )}

        <div className='mt-auto flex justify-end pt-1'>
          <span
            className='pixel-font text-[8px] tracking-wide transition-transform group-hover:translate-x-0.5'
            style={{ color: gb.accentText }}
          >
            DETAILS →
          </span>
        </div>
      </article>
    </Link>
  );
};
