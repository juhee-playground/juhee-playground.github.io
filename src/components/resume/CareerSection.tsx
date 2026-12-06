import CardListItem from '@/components/resume/card/CardListItem';
import { ResumeSectionHeading } from '@/components/resume/ResumeSectionHeading';
import usePrintMode from '@/hooks/usePrintMode';
import { cn } from '@/utils/classNames';

interface ICareerSectionProps {
  data: ICompanyData[];
  projects: IProjectData[];
  filters: string[];
  pointColor: string;
}

const CareerSection = ({ data, projects, filters }: ICareerSectionProps) => {
  const { isPrintMode } = usePrintMode();

  return (
    <section className={cn(isPrintMode ? 'mt-3 px-1 pb-1 pt-2' : 'p-2')}>
      <ResumeSectionHeading label='CAREER' iconClass='pixel-icon-career' keepWithNext />

      {data.map((company, index) => (
        <CardListItem
          key={company.id}
          info={company}
          subInfo={projects}
          filters={filters}
          isLastCompany={!filters[index + 1]}
        />
      ))}
    </section>
  );
};

export default CareerSection;
