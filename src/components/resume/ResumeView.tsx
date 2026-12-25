import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { useTheme } from '@mui/material/styles';

import Loading from '@/components/Loading';
import CareerSection from '@/components/resume/CareerSection';
import FilterOption from '@/components/resume/filter/FilterOption';
import { ProjectSelectionEditor } from '@/components/resume/filter/ProjectSelectionEditor';
import PointStackCard from '@/components/resume/overview/Card';
import LeftSection from '@/components/resume/panel/LeftInfoPanel';
import ProfileInfoBox from '@/components/resume/panel/ProfileInfoBox';
import SideProjectSection from '@/components/resume/SideProjectSection';
import TechSkillsSection from '@/components/resume/TechSkillsSection';
import { CONTRIBUTION_CRITERIA } from '@/constants/contribution';
import ProfileInfo from '@/data/DB_profileInfo.json';
import { useSettings } from '@/stores/useSettings';
import { cn } from '@/utils/classNames';

const PRINT_FOOTER_TITLES = ['EDUCATION', 'CERTIFICATION', 'HOBBY', 'SPECIALTY'] as const;
const printFooterInfos = PRINT_FOOTER_TITLES.flatMap(title =>
  ProfileInfo.filter(item => item.title === title),
);

const SORT_OPTIONS = [
  { value: 'N', label: '최신순' },
  { value: 'O', label: '오래된순' },
] as const;

type TResumeSort = (typeof SORT_OPTIONS)[number]['value'];

interface IResumeViewProps {
  isLoading: boolean;
  sortValue: TResumeSort;
  onChangeSort: (sortValue: TResumeSort) => void;
  companies: string[];
  skillOptions: string[];
  projectTypeOptions: string[];
  selectedCompanies?: string[];
  selectedSkillOptions?: string[];
  selectedProjectTypes?: string[];
  onChangeCompany: (company: string) => void;
  onChangeSkill: (skill: string) => void;
  onChangeProjectType: (projectType: string) => void;
  onToggleAllCompanies: () => void;
  onToggleAllSkills: () => void;
  onToggleAllProjectTypes: () => void;
  pointColorHex: string;
  mode: 'print' | '';
  parseCompanyQuery: ICompanyData[];
  parseProjectQuery: IProjectData[];
  toyProjectData: ICompanyData[];
  allProjects: readonly IProjectData[];
  isProjectEditMode: boolean;
  draftProjectIds: readonly string[];
  onStartProjectEdit: () => void;
  onCancelProjectEdit: () => void;
  onCommitProjectEdit: () => void;
  onResetProjectEdit: () => void;
  onToggleDraftProject: (projectId: string) => void;
}

const ResumeView = ({
  isLoading,
  sortValue,
  onChangeSort,
  companies,
  skillOptions,
  projectTypeOptions,
  selectedCompanies,
  selectedSkillOptions,
  selectedProjectTypes,
  onChangeCompany,
  onChangeSkill,
  onChangeProjectType,
  onToggleAllCompanies,
  onToggleAllSkills,
  onToggleAllProjectTypes,
  pointColorHex,
  mode,
  parseCompanyQuery,
  parseProjectQuery,
  toyProjectData,
  allProjects,
  isProjectEditMode,
  draftProjectIds,
  onStartProjectEdit,
  onCancelProjectEdit,
  onCommitProjectEdit,
  onResetProjectEdit,
  onToggleDraftProject,
}: IResumeViewProps) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const { showContribution, toggleContribution } = useSettings();

  return (
    <>
      <LeftSection />
      <div
        className={cn(
          'flex min-w-0 flex-1 flex-col',
          mode === 'print'
            ? 'min-h-0 flex-none px-0 py-0'
            : 'min-h-screen px-4 py-3',
          isDark ? 'bg-[#181717] text-white' : 'bg-white text-[#181717]',
        )}
      >
        {isLoading && <Loading />}

        <section className={cn('', mode === 'print' && 'hidden')}>
          <div className='mb-2 flex items-center justify-end gap-2'>
            {isProjectEditMode ? (
              <>
                <button
                  type='button'
                  onClick={onResetProjectEdit}
                  className={cn(
                    'rounded-md border px-2.5 py-1 text-xs font-medium',
                    isDark ? 'border-white/20 text-white/60' : 'border-black/15 text-black/55',
                  )}
                >
                  기본값
                </button>
                <button
                  type='button'
                  onClick={onCancelProjectEdit}
                  className={cn(
                    'rounded-md border px-2.5 py-1 text-xs font-medium',
                    isDark ? 'border-white/20 text-white/60' : 'border-black/15 text-black/55',
                  )}
                >
                  Cancel
                </button>
                <button
                  type='button'
                  onClick={onCommitProjectEdit}
                  className='rounded-md px-2.5 py-1 text-xs font-medium text-[#111]'
                  style={{ backgroundColor: pointColorHex }}
                >
                  Done
                </button>
              </>
            ) : (
              <button
                type='button'
                onClick={onStartProjectEdit}
                aria-label='Edit projects'
                title='Edit projects'
                className={cn(
                  'inline-flex h-8 w-8 items-center justify-center rounded-md border border-transparent',
                  isDark
                    ? 'text-white/55 hover:border-white/30 hover:text-white/85'
                    : 'text-black/45 hover:border-black/20 hover:text-black/75',
                )}
              >
                <EditOutlinedIcon sx={{ fontSize: 16 }} />
              </button>
            )}
          </div>

          <ul className='flex flex-col'>
            <FilterOption
              options={companies}
              title='company'
              selected={selectedCompanies}
              color={pointColorHex}
              onChange={onChangeCompany}
              onToggleAll={onToggleAllCompanies}
            />
            <FilterOption
              title='skill'
              options={skillOptions}
              color={pointColorHex}
              selected={selectedSkillOptions}
              onChange={onChangeSkill}
              onToggleAll={onToggleAllSkills}
            />
            <FilterOption
              title='projectType'
              options={projectTypeOptions}
              color={pointColorHex}
              selected={selectedProjectTypes}
              onChange={onChangeProjectType}
              onToggleAll={onToggleAllProjectTypes}
            />
          </ul>

          {isProjectEditMode && (
            <ProjectSelectionEditor
              projects={allProjects}
              selectedIds={draftProjectIds}
              pointColorHex={pointColorHex}
              onToggle={onToggleDraftProject}
            />
          )}

          <div
            className={cn(
              'mt-2 mb-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-1 text-xs',
              isDark ? 'text-white/55' : 'text-black/50',
            )}
          >
            <p>
              회사 {parseCompanyQuery.length}
              <span className='mx-1.5 opacity-40'>·</span>
              프로젝트 {parseProjectQuery.length}
            </p>
            <div className='flex flex-wrap items-center gap-x-3 gap-y-1'>
              <p>
                company {selectedCompanies?.length ?? 0}
                <span className='mx-1.5 opacity-40'>·</span>
                skill {selectedSkillOptions?.length ?? 0}
                <span className='mx-1.5 opacity-40'>·</span>
                projectType {selectedProjectTypes?.length ?? 0}
              </p>
              <button
                type='button'
                aria-pressed={showContribution}
                onClick={toggleContribution}
                className={cn(
                  'rounded-md border px-2.5 py-1 text-xs font-medium transition-colors',
                  showContribution
                    ? 'border-transparent text-[#111]'
                    : isDark
                      ? 'border-white/15 text-white/45'
                      : 'border-black/12 text-black/40',
                )}
                style={showContribution ? { backgroundColor: pointColorHex } : undefined}
              >
                기여도
              </button>
              <div
                role='group'
                aria-label='정렬방법'
                className={cn(
                  'inline-flex overflow-hidden rounded-md border',
                  isDark ? 'border-white/15' : 'border-black/12',
                )}
              >
                {SORT_OPTIONS.map(option => {
                  const isSelected = sortValue === option.value;
                  return (
                    <button
                      key={option.value}
                      type='button'
                      aria-pressed={isSelected}
                      onClick={() => onChangeSort(option.value)}
                      className={cn(
                        'px-2.5 py-1 text-xs font-medium transition-colors',
                        isSelected ? 'text-[#111]' : isDark ? 'text-white/45' : 'text-black/40',
                      )}
                      style={isSelected ? { backgroundColor: pointColorHex } : undefined}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          {showContribution && (
            <div
              className={cn(
                'mb-2 rounded-md px-3 py-2.5 text-xs',
                isDark ? 'bg-white/5 text-white/70' : 'bg-black/3 text-black/65',
              )}
            >
              <p className='m-0 mb-1.5 font-semibold'>
                기여도는 프로젝트 전체에서 맡은 역할과 책임의 비중을 아래 4가지 관점으로 종합 평가한 값입니다.
              </p>
              <dl className='m-0 grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-2'>
                {CONTRIBUTION_CRITERIA.map((item, index) => (
                  <div key={item.key} className='flex flex-col'>
                    <dt className='m-0 font-semibold'>
                      {index + 1}. {item.label}
                    </dt>
                    <dd className='m-0 leading-relaxed'>{item.description}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </section>

        <PointStackCard />

        <TechSkillsSection />

        <CareerSection
          data={parseCompanyQuery}
          projects={parseProjectQuery}
          filters={companies}
          pointColor={pointColorHex}
        />

        <SideProjectSection
          data={toyProjectData}
          projects={parseProjectQuery}
          filters={skillOptions}
          pointColor={pointColorHex}
        />

        {mode === 'print' && (
          <section className='print-keep mt-3 px-1 pb-1 pt-2'>
            <div className='grid grid-cols-2 gap-x-4 gap-y-3'>
              {printFooterInfos.map(info => (
                <ProfileInfoBox key={info.title} info={info} compact headingTone='muted' />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
};

export default ResumeView;
