// https://bobbyhadz.com/blog/typescript-make-types-global
// To declare global types in TypeScript:

// Create a global.d.ts file and declare types in the global namespace.
// Add types or interfaces that need to be globally accessible.
// Make the file a module by using export {}.
export {};

declare global {
  type TModeType = 'light' | 'dark';
  type TProjectProperties = 'rich_text' | number | 'date' | 'select' | 'text' | 'title' | 'select';
  type TAnchor = 'top' | 'left' | 'bottom' | 'right';
  type TErrorType = 'success' | 'warning' | 'error' | 'info';
  type TLanguage = 'ko' | 'en';
  type TFilterSelected = string[];

  interface IProcess {
    env: IProcessEnv;
  }

  interface IProcessEnv {
    [key: string]: string | undefined;
  }

  interface INotionData {
    id: string;
    icon: NotionIcon;
    properties: ICompanyProperties & IProjectProperties;
  }

  interface INotionPageIcon {
    type: 'file';
    file: INotionFile;
  }

  interface INotionFile {
    url: string;
    expiry_time: string;
  }
  type TScreenshot = {
    readonly src: string;
    readonly name: string;
  };

  type TTechnicalDecision = {
    readonly title: string;
    readonly description: string;
  };

  type TRetrospectiveEntry = {
    readonly number: string;
    readonly title: string;
    readonly paragraphs: readonly string[];
  };

  type TRetrospectiveGroup = {
    readonly title: string;
    readonly entries: readonly TRetrospectiveEntry[];
  };

  interface INotionURL {
    id: string;
    type: 'url';
    url: string;
  }
  interface IProjectProperties {
    id: string;
    period: INotionDate;
    company: INotionRelation;
    url: INotionURL;
    role: INotionText;
    description?: INotionText;
    details?: INotionText;
    background?: INotionText;
    experience?: INotionText;
    skill?: INotionMultiSelect;
    keywords?: INotionMultiSelect;
    domain?: INotionMultiSelect;
    numberOfParticipants: INotionNumber | INotionText;
    participationRate?: INotionNumber;
    contribution?: INotionText;
    asls?: INotionText;
    challenge?: INotionText;
    tobe?: INotionText;
    mainSkill: INotionMultiSelect;
    summary?: INotionText;
    hero?: INotionText;
    problem?: INotionText;
    solution?: INotionText;
    impact?: INotionText;
    mainWork?: INotionText;
    keyContributions?: INotionText;
    architecture?: INotionText;
    keyFeatures?: INotionText;
    technicalDecisions?: INotionText;
    retrospective?: INotionText;
    screenshots?: INotionText;
    techStack?: INotionMultiSelect;
    slug?: INotionText;
    isVisible?: INotionCheckbox;
    projectType?: INotionMultiSelect;
    isFeatured?: INotionCheckbox;
    featuredOrder?: INotionNumber;
    resumeOrder?: INotionNumber;
    resumeDisplayLevel?: INotionMultiSelect | INotionSelect | INotionText;
    name: INotionTitleName;
  }

  interface INotionCheckbox {
    id: string;
    type: 'checkbox';
    checkbox: boolean;
  }

  type TResumeDisplayLevel = 'primary' | 'standard' | 'compact';

  type TParticipationHistory = {
    readonly type: string;
    readonly start: string;
    readonly end: string;
  };

  interface ICompanyProperties {
    order: INotionNumber;
    period: INotionDate;
    type: INotionText;
    year: INotionNumber;
    description: INotionText;
    keyContributions?: INotionText;
    participationHistory?: INotionText;
    scale: INotionText;
    role: INotionSelect;
    department: INotionText;
    name: INotionTitleName;
    id: string;
  }

  interface ICompanyQuery {
    id: string;
    name: string;
    startDate: string;
    endDate: string;
    period: string;
    role: string;
    department: string;
    type: string;
    year: number;
    scale: string;
    order: number;
    description: string;
  }

  interface IProjectQuery {
    // [x: string]: any;
    id: string;
    companyId: string;
    name: string;
    period: string;
    stacks: ISelectProperty[];
    explain: string;
    contents: string[];
    numberOfParticipants: number | string;
    url: string | null;
  }
  interface INotionDefaultProperties {
    id: string;
    type: TProjectProperties;
  }

  interface IPeriodDate {
    start: string;
    end: string;
    time_zone: string | null;
  }

  interface INotionData extends INotionDefaultProperties {
    date: IPeriodDate;
  }

  interface INotionRelation extends INotionDefaultProperties {
    type: 'relation';
    relation: IRelation[];
  }

  interface IRelation {
    id: string;
  }

  interface INotionText extends INotionDefaultProperties {
    rich_text: IRichText[];
  }

  interface IRichText {
    type: TProjectProperties;
    text: ITextProperty;
    annotations: {
      bold: boolean;
      italic: boolean;
      strikethrough: boolean;
      underline: boolean;
      code: boolean;
      color: string;
    };
    plain_text: string;
    href: null;
  }

  interface ITextProperty {
    content: string;
    link: null | string;
  }

  interface INotionTextField {
    rich_text?: IRichText[];
    title?: IRichText[];
  }

  interface INotionSelect extends INotionDefaultProperties {
    select: ISelectProperty | null;
  }

  interface INotionSelectOptions {
    id: string;
    name: string;
    type: 'multi_select';
    multi_select: {
      options: ISelectProperty[];
    };
  }
  interface ISelectProperty {
    id: string;
    name: string;
    color: string;
  }

  interface INotionTitleName extends INotionDefaultProperties {
    title: IRichText[];
  }

  interface INotionNumber extends INotionDefaultProperties {
    number: number;
  }

  interface ICustomChip {
    selectedItems?: string[];
    pointColor?: string;
    color?: string;
    size?: OverridableStringUnion<'small' | 'medium', ChipPropsSizeOverrides>;
    label: string;
    clickable?: boolean;
    handleChipSelect?: (label: string) => void;
  }

  interface IToggleChipProps {
    pointColor?: string;
    checked: boolean;
    color?: string;
    size?: OverridableStringUnion<'small' | 'medium', ChipPropsSizeOverrides>;
    label: string;
    clickable?: boolean;
    handleChipSelect?: (label: string) => void;
  }

  interface ICompanyData {
    id: string;
    name: string;
    iconEmoji?: string;
    iconUrl?: string;
    description: string[];
    keyContributions: string[];
    type: string;
    startDate: string;       // raw: "2025-02-03"
    endDate: string | null;  // raw: "2025-12-31" | null (재직중)
    year: number;
    scale: string;
    department: string;
    role: string;
    period: string;
    order: number;
    participationHistory: readonly TParticipationHistory[];
  }

  interface IProjectData {
    id: string;
    slug: string;
    companyId: string;
    name: string;
    period: string;
    techStack: string[];
    techStackOptions: ISelectProperty[];
    summary: string;
    hero: string;
    problem: string;
    solution: string;
    impact: string;
    mainWork: string;
    keyContributions: string;
    architecture: string;
    keyFeatures: string;
    technicalDecisions?: readonly TTechnicalDecision[];
    retrospective?: string;
    retrospectiveGroups?: readonly TRetrospectiveGroup[];
    screenshots?: readonly TScreenshot[];
    mainSkills: ISelectProperty[];
    skills: ISelectProperty[];
    role: string;
    keywords: readonly ISelectProperty[];
    domain: readonly ISelectProperty[];
    description: string;
    details: string;
    background: string;
    isVisible: boolean;
    projectType: readonly ISelectProperty[];
    isFeatured: boolean;
    featuredOrder: number | null;
    resumeOrder: number | null;
    resumeDisplayLevel: TResumeDisplayLevel;
    asls: IRichText[];
    challenge: IRichText[];
    tobe: IRichText[];
    experience: IRichText[];
    numberOfParticipants: number | string;
    participationRate: number | null;
    contribution: IContribution | null;
    url: string;
  }

  interface IContributionScores {
    readonly decisionMaking: number | null;
    readonly implementation: number | null;
    readonly ownership: number | null;
    readonly participation: number | null;
  }

  interface IContribution {
    readonly percentage: number;
    readonly scores: IContributionScores;
  }

  interface ICardListProps {
    info: ICompanyData;
    subInfo: IProjectData[];
    filters: TFilterSelected;
    isLastCompany: boolean;
    hideCompanyHeader?: boolean;
  }

  interface ISubListProps {
    filters: TFilterSelected;
    info: IProjectData;
    showDetailToggle?: boolean;
  }

  interface INavInfoItems {
    icon: string;
    title: string;
    isBasic: boolean;
    basic?: IMultilangText[];
    isSubTitle: boolean;
    subTitle?: ISubTitleItem[];
    isSpaceBetween: boolean;
    spaceBetween?: IDateItem[];
  }

  interface ISubTitleItem {
    subTitle: string;
    value: string;
    icon?: string;
  }

  interface IDateItem {
    text: IMultilangText;
    date: string;
  }

  interface ISnackBarProps {
    message: string;
    type: TErrorType;
    isOpen: boolean;
  }

  interface ITask {
    name: string;
    startDate: string;
    endDate: string;
    color?: string;
  }

  interface IPieData {
    id: string;
    label: string;
    value: number;
    color: string;
  }

  interface IMultilangText {
    ko: string;
    en: string;
  }

interface IButtonProps {
  label?: string;
  onClick: () => void;
  className?: string;
  type?: 'circle' | 'dpad' | 'pill';
  direction?: 'up' | 'down' | 'left' | 'right';
}

}
