import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';

import { useTheme } from '@mui/material/styles';

import { ArchitectureSection } from '@/components/projects/ArchitectureSection';
import { ImpactSection } from '@/components/projects/ImpactSection';
import { RetrospectiveSection } from '@/components/projects/RetrospectiveSection';
import { ScreenshotsSection } from '@/components/projects/ScreenshotsSection';
import { TechnicalDecisionsSection } from '@/components/projects/TechnicalDecisionsSection';
import useCompaniesQuery from '@/hooks/queries/useCompaniesQuery';
import useProjectsQuery from '@/hooks/queries/useProjectsQuery';
import { cn } from '@/utils/classNames';
import formatTeamComposition from '@/utils/formatTeamComposition';
import { sortProjectsByDisplayOrder } from '@/utils/sortProjectsByDisplayOrder';

const SHOW_ARCHITECTURE = false;

const splitContentLines = (content: string): readonly string[] =>
  content
    .split(/\n+/)
    .map(line => line.trim())
    .filter(Boolean);

const isBulletLine = (line: string) => /^[-•*]\s+/.test(line) || /^\d+[.)]\s+/.test(line);

const stripBullet = (line: string) => line.replace(/^[-•*]\s+/, '').replace(/^\d+[.)]\s+/, '');

const toSelectNames = (items: readonly ISelectProperty[] | undefined): readonly string[] =>
  (items ?? []).map(tag => tag.name).filter(Boolean);

const toContentItems = (content: string): readonly string[] => {
  const lines = splitContentLines(content);
  if (lines.length === 0) return [];
  if (lines.some(isBulletLine)) return lines.map(stripBullet);
  if (lines.length === 1) return lines;
  return lines;
};

/** keyContributions: 줄바꿈 + '-' 항목 기준 파싱. 번호 목록도 허용. */
const parseKeyContributionItems = (content: string): readonly string[] => {
  const lines = content
    .split(/\n+/)
    .map(line => line.trim())
    .filter(Boolean);

  if (lines.length === 0) return [];

  const dashLines = lines.filter(line => /^[-•*]\s+/.test(line));
  if (dashLines.length > 0) {
    return dashLines.map(line => line.replace(/^[-•*]\s+/, '').trim()).filter(Boolean);
  }

  const numberedLines = lines.filter(line => /^\d+[.)]\s+/.test(line));
  if (numberedLines.length > 0) {
    return numberedLines.map(line => line.replace(/^\d+[.)]\s+/, '').trim()).filter(Boolean);
  }

  return lines;
};

interface IChipProps {
  readonly label: string;
  readonly isDark: boolean;
}

const MetaChip = ({ label, isDark }: IChipProps) => (
  <span
    className={cn(
      'rounded-sm px-2.5 py-1 text-xs font-medium',
      isDark ? 'bg-white/10 text-white/75' : 'bg-black/6 text-black/65',
    )}
  >
    {label}
  </span>
);

interface ISectionHeadingProps {
  readonly children: string;
  readonly isDark: boolean;
}

const SectionHeading = ({ children, isDark }: ISectionHeadingProps) => (
  <h2
    className={cn(
      'm-0 text-xl font-bold tracking-tight md:text-2xl',
      isDark ? 'text-white' : 'text-[#181717]',
    )}
  >
    {children}
  </h2>
);

interface IBodyTextProps {
  readonly children: string;
  readonly isDark: boolean;
  readonly className?: string;
}

const BodyText = ({ children, isDark, className }: IBodyTextProps) => (
  <p
    className={cn(
      'm-0 whitespace-pre-line text-[15px] leading-[1.75] md:text-base md:leading-[1.8]',
      isDark ? 'text-white/75' : 'text-black/70',
      className,
    )}
  >
    {children}
  </p>
);

interface IItemListProps {
  readonly items: readonly string[];
  readonly isDark: boolean;
  readonly ordered?: boolean;
}

const ItemList = ({ items, isDark, ordered = false }: IItemListProps) => {
  if (items.length === 0) return null;

  const ListTag = ordered ? 'ol' : 'ul';
  const listClass = ordered ? 'list-decimal' : 'list-disc';

  return (
    <ListTag
      className={cn(
        'm-0 flex flex-col gap-3.5 pl-5 md:gap-4',
        listClass,
        isDark ? 'text-white/70 marker:text-white/35' : 'text-black/70 marker:text-black/30',
      )}
    >
      {items.map((item, index) => (
        <li
          key={`${item}_${index}`}
          className={cn(
            'pl-1 text-[15px] leading-[1.8] md:text-base md:leading-[1.85]',
            isDark ? 'text-white/80' : 'text-black/75',
          )}
        >
          {item}
        </li>
      ))}
    </ListTag>
  );
};

interface IBrowseNavProps {
  readonly previousProject: IProjectData | null;
  readonly nextProject: IProjectData | null;
  readonly isDark: boolean;
}

const MOBILE_NAME_LIMIT = 8;

const shortenProjectName = (name: string): string => {
  const compact = name.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
  if (compact.length <= MOBILE_NAME_LIMIT) return compact;
  return `${compact.slice(0, MOBILE_NAME_LIMIT)}…`;
};

/** 상세 페이지 안에서 이전/다음 프로젝트로 이동 (Portfolio로 나가지 않음) */
const ProjectBrowseNav = ({ previousProject, nextProject, isDark }: IBrowseNavProps) => {
  const sideLinkClass = cn(
    'flex min-w-0 flex-1 items-center gap-1 text-sm no-underline transition-colors',
    isDark ? 'text-white/70 hover:text-white' : 'text-black/65 hover:text-black/90',
  );

  return (
    <nav
      aria-label='Project navigation'
      className='flex items-center justify-between gap-2 sm:gap-3'
    >
      {previousProject ? (
        <Link
          to={`/projects/${previousProject.slug}`}
          aria-label={`이전 프로젝트: ${previousProject.name}`}
          className={sideLinkClass}
        >
          <span aria-hidden='true' className='shrink-0'>←</span>
          <span className='truncate md:hidden'>{shortenProjectName(previousProject.name)}</span>
          <span className='hidden truncate md:inline'>{previousProject.name}</span>
        </Link>
      ) : (
        <span className='flex-1' />
      )}

      <Link
        to='/projects'
        className={cn(
          'shrink-0 text-xs font-medium transition-colors',
          isDark ? 'text-white/60 hover:text-white/90' : 'text-black/55 hover:text-black/80',
        )}
      >
        <span className='md:hidden'>목록</span>
        <span className='hidden md:inline'>All Projects</span>
      </Link>

      {nextProject ? (
        <Link
          to={`/projects/${nextProject.slug}`}
          aria-label={`다음 프로젝트: ${nextProject.name}`}
          className={cn(sideLinkClass, 'justify-end text-right')}
        >
          <span className='truncate md:hidden'>{shortenProjectName(nextProject.name)}</span>
          <span className='hidden truncate md:inline'>{nextProject.name}</span>
          <span aria-hidden='true' className='shrink-0'>→</span>
        </Link>
      ) : (
        <span className='flex-1' />
      )}
    </nav>
  );
};

interface IContributionCardsProps {
  readonly items: readonly string[];
  readonly isDark: boolean;
}

const ContributionCards = ({ items, isDark }: IContributionCardsProps) => {
  if (items.length === 0) return null;

  return (
    <div
      className={cn(
        'grid grid-cols-1 items-stretch gap-3 md:gap-4',
        items.length > 1 ? 'md:grid-cols-2' : 'md:grid-cols-1',
      )}
    >
      {items.map((item, index) => (
        <article
          key={`contribution_${index}`}
          className={cn(
            'flex h-full flex-col items-start gap-2.5 rounded-lg border px-4 py-3 transition-colors duration-200 md:px-5 md:py-4',
            isDark
              ? 'border-white/12 bg-white/3 hover:border-white/20 hover:bg-white/5'
              : 'border-black/10 bg-black/2 hover:border-black/16 hover:bg-black/[0.035]',
          )}
        >
          <span
            className={cn(
              'text-body-2xs font-medium tabular-nums tracking-[0.12em]',
              isDark ? 'text-white/30' : 'text-black/28',
            )}
          >
            {String(index + 1).padStart(2, '0')}
          </span>
          <p
            className={cn(
              'm-0 text-md leading-[1.8] md:text-base md:leading-[1.85]',
              isDark ? 'text-white/85' : 'text-black/80',
            )}
          >
            {item}
          </p>
        </article>
      ))}
    </div>
  );
};

const ProjectDetailPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data } = useProjectsQuery();
  const companyQuery = useCompaniesQuery();
  const isDark = useTheme().palette.mode === 'dark';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const companies = companyQuery.data ?? [];
  const companyTypeById = Object.fromEntries(companies.map(company => [company.id, company.type]));
  const visibleProjects = sortProjectsByDisplayOrder(
    (data ?? []).filter(item => item.isVisible && item.slug),
    companyTypeById,
  );
  const projectIndex = visibleProjects.findIndex(item => item.slug === slug);
  const project = projectIndex >= 0 ? visibleProjects[projectIndex] : data?.find(item => item.slug === slug);
  const previousProject = projectIndex > 0 ? visibleProjects[projectIndex - 1] : null;
  const nextProject =
    projectIndex >= 0 && projectIndex < visibleProjects.length - 1
      ? visibleProjects[projectIndex + 1]
      : null;

  const companyName = companies?.find(company => company.id === project?.companyId)?.name;

  const bgClass = cn(
    'min-h-screen w-full min-w-0',
    isDark ? 'bg-[#181717] text-white' : 'bg-[#fafafa] text-[#181717]',
  );

  if (!project) {
    return (
      <div className={cn(bgClass, 'flex items-center justify-center')}>
        <p className={cn('text-base font-semibold', isDark ? 'text-white/70' : 'text-black/65')}>
          Project not found
        </p>
      </div>
    );
  }

  const intro = (project.hero || project.summary || project.description || '').trim();
  const problem = (project.problem || project.asls?.map(item => item.plain_text).join('\n') || '').trim();
  const solution = (
    project.solution ||
    project.challenge?.map(item => item.plain_text).join('\n') ||
    ''
  ).trim();
  const impact = (project.impact || project.tobe?.map(item => item.plain_text).join('\n') || '').trim();
  const architecture = project.architecture?.trim() || '';
  const keyFeatures = project.keyFeatures?.trim() || '';
  const keyContributions = project.keyContributions?.trim() || '';
  const contributionItems = parseKeyContributionItems(keyContributions);
  const featureItems = toContentItems(keyFeatures);
  const architectureItems = toContentItems(architecture);
  const impactItems = toContentItems(impact);
  const screenshots = project.screenshots ?? [];
  const technicalDecisions = project.technicalDecisions ?? [];
  const retrospectiveGroups = project.retrospectiveGroups ?? [];

  const keywords = toSelectNames(project.keywords);
  const domains = toSelectNames(project.domain);
  const projectTypes = toSelectNames(project.projectType);
  const techStack = project.techStack ?? [];
  const mainSkills = toSelectNames(project.mainSkills);

  const typeLabels = [...projectTypes, ...domains].filter(Boolean);
  const teamCompositionLabel = formatTeamComposition(project.numberOfParticipants);
  const hasParticipants = Boolean(teamCompositionLabel);
  const hasParticipationRate = typeof project.participationRate === 'number';
  const roleLabel = project.role?.trim() ?? '';
  const teamMetadata = [
    ...(hasParticipants
      ? [{ label: 'Team', value: teamCompositionLabel }]
      : []),
    ...(hasParticipationRate
      ? [{ label: 'Contribution', value: `${project.participationRate}%` }]
      : []),
  ];
  const roleMetadata = [
    ...teamMetadata,
    ...(roleLabel ? [{ label: 'Role', value: roleLabel }] : []),
  ];
  const hasRoleMeta = roleMetadata.length > 0;
  const hasContributions = contributionItems.length > 0;
  const hasProblemSolution = Boolean(problem || solution);
  const hasKeyImplementations = featureItems.length > 0;
  const hasArchitecture = architectureItems.length > 0;
  const hasImpact = impactItems.length > 0;

  const mutedText = isDark ? 'text-white/55' : 'text-black/50';

  return (
    <div className={bgClass}>
      <main className='mx-auto flex w-full max-w-[1000px] flex-col gap-12 px-5 py-12 md:gap-16 md:px-6 md:py-16'>
        <ProjectBrowseNav
          previousProject={previousProject}
          nextProject={nextProject}
          isDark={isDark}
        />

        {/* Section 1. Project Overview */}
        <header className='flex flex-col gap-5'>
          <div className='flex flex-col gap-2'>
            <h1 className='m-0 text-3xl font-black leading-tight tracking-tight md:text-[2.75rem]'>
              {project.name}
            </h1>
            <div className={cn('flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium', mutedText)}>
              {project.period && <span>{project.period}</span>}
              {companyName && (
                <>
                  <span aria-hidden className='opacity-40'>
                    ·
                  </span>
                  <span>{companyName}</span>
                </>
              )}
              {typeLabels.length > 0 && (
                <>
                  <span aria-hidden className='opacity-40'>
                    ·
                  </span>
                  <span>{typeLabels.join(' / ')}</span>
                </>
              )}
            </div>
          </div>

          {intro && (
            <p
              className={cn(
                'm-0 break-keep [overflow-wrap:anywhere] text-pretty text-base font-medium leading-[1.75] md:text-lg md:leading-[1.8]',
                isDark ? 'text-white/85' : 'text-black/80',
              )}
            >
              {intro}
            </p>
          )}

          {keywords.length > 0 && (
            <div className='flex flex-wrap gap-1.5'>
              {keywords.map(label => (
                <MetaChip key={label} label={label} isDark={isDark} />
              ))}
            </div>
          )}

          {hasRoleMeta && (
            <div
              className={cn(
                'border-t pt-4',
                isDark ? 'border-white/10' : 'border-black/8',
              )}
            >
              {roleMetadata.length > 0 && (
                <dl className='m-0 grid grid-cols-1 gap-y-3 text-sm leading-relaxed sm:grid-cols-[2fr_2fr_4fr] sm:gap-x-6 md:grid-cols-[2fr_2fr_6fr] md:gap-x-8'>
                  {roleMetadata.map(({ label, value }) => (
                    <div
                      key={label}
                      className={cn(
                        'flex min-w-0 flex-col items-start gap-1',
                        label === 'Team' && 'sm:col-start-1',
                        label === 'Contribution' && 'sm:col-start-2',
                        label === 'Role' && 'sm:col-start-3',
                      )}
                    >
                      <dt className={cn('m-0 text-xs font-semibold uppercase tracking-wider', mutedText)}>
                        {label}
                      </dt>
                      <dd className={cn('m-0 break-words', isDark ? 'text-white/80' : 'text-black/75')}>
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          )}

          {(techStack.length > 0 || mainSkills.length > 0) && (
            <div className='flex flex-col gap-2'>
              <p className={cn('m-0 text-xs font-semibold uppercase tracking-wider', mutedText)}>
                Tech Stack
              </p>
              <div className='flex flex-wrap gap-1.5'>
                {[...mainSkills, ...techStack.filter(stack => !mainSkills.includes(stack))].map(
                  label => (
                    <MetaChip key={label} label={label} isDark={isDark} />
                  ),
                )}
              </div>
            </div>
          )}
        </header>

        {/* Section 2. Impact */}
        {hasImpact && (
          <section className='flex flex-col gap-5'>
            <SectionHeading isDark={isDark}>Impact</SectionHeading>
            <ImpactSection
              items={impactItems}
              isDark={isDark}
              fallback={
                impactItems.length > 1 ? (
                  <ItemList items={impactItems} isDark={isDark} />
                ) : (
                  <BodyText isDark={isDark}>{impact}</BodyText>
                )
              }
              renderNotes={notes => <ItemList items={notes} isDark={isDark} />}
            />
          </section>
        )}

        {/* Section 3. Screenshots */}
        {screenshots.length > 0 && (
          <section className='flex min-w-0 flex-col gap-5'>
            <SectionHeading isDark={isDark}>Screenshots</SectionHeading>
            <ScreenshotsSection key={project.slug} items={screenshots} projectName={project.name} isDark={isDark} />
          </section>
        )}

        {/* Section 4. Key Contributions */}
        {hasContributions && (
          <section className='flex flex-col gap-5'>
            <SectionHeading isDark={isDark}>Key Contributions</SectionHeading>
            <ContributionCards items={contributionItems} isDark={isDark} />
          </section>
        )}

        {/* Section 5. Problem */}
        {hasProblemSolution && (
          <section className='flex flex-col gap-4'>
            <SectionHeading isDark={isDark}>
              {problem && solution ? 'Problem & Solution' : problem ? 'Problem' : 'Solution'}
            </SectionHeading>
            <div className='flex flex-col gap-5'>
              {problem && (
                <div className='flex flex-col gap-1.5'>
                  {solution && (
                    <p
                      className={cn(
                        'm-0 text-xs font-semibold uppercase tracking-wider',
                        mutedText,
                      )}
                    >
                      Problem
                    </p>
                  )}
                  <BodyText isDark={isDark}>{problem}</BodyText>
                </div>
              )}
              {solution && (
                <div className='flex flex-col gap-1.5'>
                  {problem && (
                    <p
                      className={cn(
                        'm-0 text-xs font-semibold uppercase tracking-wider',
                        mutedText,
                      )}
                    >
                      Solution
                    </p>
                  )}
                  <BodyText isDark={isDark}>{solution}</BodyText>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Section 6. Key Implementations */}
        {hasKeyImplementations && (
          <section className='flex flex-col gap-5'>
            <SectionHeading isDark={isDark}>Key Implementations</SectionHeading>
            <div className='flex flex-col gap-4'>
              {featureItems.map((feature, index) => (
                <div
                  key={`${feature}_${index}`}
                  className={cn('flex gap-3 border-l-2 pl-4', isDark ? 'border-white/20' : 'border-black/15')}
                >
                  <BodyText isDark={isDark}>{feature}</BodyText>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Section 7. Architecture */}
        {SHOW_ARCHITECTURE && hasArchitecture && (
          <section className='flex flex-col gap-5'>
            <SectionHeading isDark={isDark}>Architecture</SectionHeading>
            <ArchitectureSection
              content={architecture}
              isDark={isDark}
              fallback={
                splitContentLines(architecture).some(isBulletLine) || architectureItems.length > 1 ? (
                  <ItemList items={architectureItems} isDark={isDark} />
                ) : (
                  <BodyText isDark={isDark}>{architecture}</BodyText>
                )
              }
            />
          </section>
        )}

        {/* Section 8. Technical Decisions */}
        {technicalDecisions.length > 0 && (
          <section className='flex flex-col gap-5'>
            <SectionHeading isDark={isDark}>Technical Decisions</SectionHeading>
            <TechnicalDecisionsSection items={technicalDecisions} isDark={isDark} />
          </section>
        )}

        {/* Section 9. Retrospective */}
        {retrospectiveGroups.length > 0 && (
          <section className='flex flex-col gap-5'>
            <SectionHeading isDark={isDark}>Retrospective</SectionHeading>
            <RetrospectiveSection groups={retrospectiveGroups} isDark={isDark} />
          </section>
        )}

        <div className={cn('border-t pt-6', isDark ? 'border-white/10' : 'border-black/8')}>
          <ProjectBrowseNav
            previousProject={previousProject}
            nextProject={nextProject}
            isDark={isDark}
          />
        </div>

      </main>
    </div>
  );
};

export default ProjectDetailPage;
