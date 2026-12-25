import CardListItem from '@/components/resume/card/CardListItem';
import { ResumeSectionHeading } from '@/components/resume/ResumeSectionHeading';
import usePrintMode from '@/hooks/usePrintMode';
import { cn } from '@/utils/classNames';

interface ISideProjectSectionProps {
  data: ICompanyData[];
  projects: IProjectData[];
  filters: string[];
  pointColor: string;
}

const sortCompaniesByNewest = (companies: readonly ICompanyData[]): ICompanyData[] =>
  [...companies].sort((a, b) => (b.startDate || '').localeCompare(a.startDate || ''));

const SideProjectSection = ({ data, projects, filters }: ISideProjectSectionProps) => {
  const { isPrintMode } = usePrintMode();
  const companies = sortCompaniesByNewest(data);

  return (
    <section className={cn(isPrintMode ? 'px-1 py-1' : 'p-1 px-2')}>
      <ResumeSectionHeading label='ADDITIONAL PROJECTS' iconClass='pixel-icon-sideproject' keepWithNext />

      {companies.map((company, index) => (
        <CardListItem
          key={company.id}
          info={company}
          filters={filters}
          subInfo={projects}
          isLastCompany={!filters[index + 1]}
          hideCompanyHeader
        />
      ))}
    </section>
  );
};

export default SideProjectSection;
