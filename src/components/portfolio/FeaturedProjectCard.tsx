import { Link } from 'react-router-dom';

import { useSettings } from '@/stores/useSettings';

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

/** Featured Projects용 사각형 카드. Experience 카트리지와 시각적으로 구분한다. */
export const FeaturedProjectCard = ({
  project,
  index,
  companyName,
}: IFeaturedProjectCardProps) => {
  const { pointColor, shellStyle } = useSettings();
  const gb = getGameBoyPalette(shellStyle, pointColor.hex);
  const domainNames = (project.domain ?? []).map(tag => tag.name);
  const theme = getProjectCartTheme(domainNames, companyName ?? '');

  const orderLabel = String(index + 1).padStart(2, '0');
  const summary = (project.summary || project.description || '').trim();
  const tags = project.techStackOptions.slice(0, 4);

  return (
    <Link
      to={`/projects/${project.slug}`}
      aria-label={`${project.name} 상세 보기`}
      className='group flex h-full min-w-0 flex-col no-underline'
    >
      <article
        className='flex h-full flex-col rounded-md border-2 p-4 transition-transform duration-200 group-hover:-translate-y-0.5'
        style={{
          background: `linear-gradient(165deg, ${theme.labelFrom} 0%, ${theme.labelTo} 100%)`,
          borderColor: gb.border,
          boxShadow: `3px 3px 0 ${gb.border}`,
        }}
      >
        <div className='flex flex-col gap-1.5'>
          <span
            className='pixel-font text-[7px] tracking-wider'
            style={{ color: theme.muted }}
          >
            PROJECT {orderLabel}
          </span>

          <div className='flex flex-wrap items-center gap-1.5'>
            {theme.domainLabel && (
              <span
                className='rounded-sm px-1.5 py-0.5 text-body-2xs font-bold tracking-wide text-white'
                style={{ backgroundColor: theme.accent }}
              >
                {theme.domainLabel}
              </span>
            )}
            <span
              className='text-avatar font-medium tabular-nums'
              style={{ color: theme.muted }}
            >
              {formatPeriod(project.period)}
            </span>
          </div>
        </div>

        <h3
          className='m-0 mt-3 line-clamp-2 text-sm font-semibold tracking-tight md:text-base'
          style={{ color: theme.ink }}
        >
          {project.name}
        </h3>

        {summary && (
          <p
            className='m-0 mt-2 line-clamp-3 flex-1 text-xs leading-relaxed'
            style={{ color: theme.muted }}
          >
            {summary}
          </p>
        )}

        <div className='mt-4 flex flex-col gap-3'>
          {tags.length > 0 && (
            <div className='flex min-w-0 flex-wrap gap-1.5'>
              {tags.map(stack => (
                <span
                  key={`${project.id}_${stack.id}`}
                  className='rounded-sm px-1.5 py-0.5 text-avatar font-semibold'
                  style={{
                    backgroundColor: theme.tagBg,
                    color: theme.ink,
                  }}
                >
                  {stack.name}
                </span>
              ))}
            </div>
          )}

          <span
            className='pixel-font text-[7px] tracking-wide transition-transform group-hover:translate-x-0.5'
            style={{ color: gb.accentText }}
          >
            DETAILS →
          </span>
        </div>
      </article>
    </Link>
  );
};
