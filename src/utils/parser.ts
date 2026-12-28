import dayjs from 'dayjs';

import { parseContribution } from './contribution';
import { parseRetrospective } from './parseRetrospective';
import { parseScreenshots } from './parseScreenshots';
import { parseTechnicalDecisions } from './parseTechnicalDecisions';

const COUNT_OF_MONTH = 12;
const BULLET_PREFIX = /^\s*[•-]\s+/;

const readCompanyDescription = (
  richText: ReadonlyArray<{ readonly plain_text?: string }> | undefined,
): string[] => {
  const source = (richText ?? []).map(item => item.plain_text ?? '').join('');

  return source
    .split(/\n+/)
    .flatMap(line => line.split(/\s*•\s+/))
    .map(line => line.replace(BULLET_PREFIX, '').trim())
    .filter(line => line.length > 0);
};

const parseJson = (value: string): unknown => {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

const isParticipationHistory = (value: unknown): value is TParticipationHistory => {
  if (typeof value !== 'object' || value === null) return false;

  const item = value as Record<string, unknown>;
  return (
    typeof item.type === 'string' &&
    item.type.trim().length > 0 &&
    typeof item.start === 'string' &&
    item.start.trim().length > 0 &&
    typeof item.end === 'string' &&
    item.end.trim().length > 0
  );
};

const readParticipationHistory = (
  field: INotionText | undefined,
): readonly TParticipationHistory[] => {
  const source = (field?.rich_text ?? []).map(item => item.plain_text ?? '').join('').trim();
  if (!source) return [];

  const parsed = parseJson(source);
  if (!Array.isArray(parsed)) return [];

  return parsed
    .filter(isParticipationHistory)
    .map(item => ({
      type: item.type.trim(),
      start: item.start.trim(),
      end: item.end.trim(),
    }))
    .sort((a, b) => a.start.localeCompare(b.start));
};

export function parserPeriod(start: string, end: string | null): string {
  const endDate = end ?? dayjs().format('YYYY-MM-DD');
  const year = dayjs(endDate).diff(start, 'year');
  const month = dayjs(endDate).diff(start, 'month');
  const numberOfMonths = month - year * COUNT_OF_MONTH;

  return `(${[`${year}년`, `${numberOfMonths}개월`].filter(dateItem => !/^0/.test(dateItem)).join(' ')})`;
}

export const parseCompanyData = (
  info: ICompanyProperties & {
    icon?: {
      type?: 'emoji' | 'file';
      emoji?: string;
      file?: { url?: string };
    };
  },
) => {
  const date = info.period?.date;
  const start = date?.start ?? '';
  const end = date?.end ?? null;
  const raw = info as unknown as Record<string, INotionText | undefined>;
  const keyContributionsField = info.keyContributions ?? raw['Key Contributions'];
  return {
    id: info.id,
    name: info.name?.title?.[0]?.plain_text || '',
    iconEmoji: info.icon?.type === 'emoji' ? info.icon.emoji : undefined,
    iconUrl: info.icon?.type === 'file' ? info.icon.file?.url : undefined,
    description: readCompanyDescription(info.description?.rich_text),
    keyContributions: readCompanyDescription(keyContributionsField?.rich_text),
    type: info.type?.rich_text?.[0]?.plain_text || '',
    startDate: start,
    endDate: end,
    year: info.year?.number || 0,
    scale: info.scale?.rich_text?.[0]?.plain_text || '',
    department: info.department?.rich_text?.[0]?.plain_text || '',
    role: info.role?.select?.name || '',
    period: start ? parserPeriod(start, end) : '',
    order: info.order?.number || 0,
    participationHistory: readParticipationHistory(info.participationHistory),
  };
};
const RESUME_DISPLAY_LEVELS: readonly TResumeDisplayLevel[] = ['primary', 'standard', 'compact'];

const isResumeDisplayLevel = (value: string): value is TResumeDisplayLevel =>
  (RESUME_DISPLAY_LEVELS as readonly string[]).includes(value);

export const parseResumeDisplayLevel = (field: unknown): TResumeDisplayLevel => {
  const source = typeof field === 'object' && field !== null ? (field as Record<string, unknown>) : {};
  const select = source.select as { name?: unknown } | null | undefined;
  const multiSelect = Array.isArray(source.multi_select) ? (source.multi_select as { name?: unknown }[]) : [];
  const richText = Array.isArray(source.rich_text) ? (source.rich_text as { plain_text?: unknown }[]) : [];
  const value = [
    typeof field === 'string' ? field : '',
    typeof select?.name === 'string' ? select.name : '',
    typeof multiSelect[0]?.name === 'string' ? multiSelect[0].name : '',
    richText.map(item => (typeof item.plain_text === 'string' ? item.plain_text : '')).join(''),
  ]
    .map(text => text.trim().toLowerCase())
    .find(Boolean);

  return value && isResumeDisplayLevel(value) ? value : 'primary';
};

const asPlainString = (value: unknown): string => (typeof value === 'string' ? value : '');

const readSpanText = (span: unknown): string =>
  typeof span === 'object' && span !== null ? asPlainString((span as Record<string, unknown>).plain_text) : '';

/** 잘못된 rich_text 조각이 있어도 select 전체가 실패하지 않도록 읽는다. */
const readSafeText = (field: unknown): string => {
  if (typeof field === 'string') return field;
  if (typeof field !== 'object' || field === null) return '';

  const richText = (field as Record<string, unknown>).rich_text;
  return Array.isArray(richText) ? richText.map(readSpanText).join('') : '';
};

export const parseProjectData = (info: IProjectProperties) => {
  const raw = info as unknown as Record<string, unknown>;
  const date = info.period?.date;
  const getRichTextValue = (field?: INotionText) => {
    if (!Array.isArray(field?.rich_text)) return '';
    // Notion plain_text에 줄바꿈이 이미 포함되므로 span 사이를 \n으로 이으면 빈 줄이 과해진다.
    return field.rich_text.map(item => item.plain_text).join('');
  };
  const firstFilled = (...values: unknown[]): string => {
    const matched = values.find(value => typeof value === 'string' && value.length > 0);
    return typeof matched === 'string' ? matched : '';
  };
  const participantProperty = info.numberOfParticipants;
  const participantCount =
    participantProperty && 'number' in participantProperty &&
    typeof participantProperty.number === 'number'
      ? participantProperty.number
      : participantProperty && 'rich_text' in participantProperty
        ? getRichTextValue(participantProperty)
        : typeof raw.numberOfParticipants === 'number' || typeof raw.numberOfParticipants === 'string'
          ? raw.numberOfParticipants
          : 0;

  const notionMainSkills = Array.isArray(info.mainSkill?.multi_select) ? info.mainSkill.multi_select : [];
  const notionSkills = Array.isArray(info.skill?.multi_select) ? info.skill.multi_select : [];
  const notionTechStack = Array.isArray(info.techStack?.multi_select) ? info.techStack.multi_select : [];
  const techStackOptionMap = new Map<string, ISelectProperty>();

  [...notionTechStack, ...notionMainSkills, ...notionSkills].forEach(select => {
    if (!techStackOptionMap.has(select.name)) {
      techStackOptionMap.set(select.name, select);
    }
  });

  const rawTechStack = Array.isArray(raw.techStack) ? raw.techStack : [];
  rawTechStack.forEach((name, index) => {
    if (typeof name !== 'string' || techStackOptionMap.has(name)) return;
    techStackOptionMap.set(name, {
      id: `raw-tech-${index}-${name}`,
      name,
      color: 'default',
    });
  });

  const participationRate =
    typeof info.participationRate?.number === 'number'
      ? info.participationRate.number
      : typeof raw.participationRate === 'number'
        ? raw.participationRate
        : null;
  const contribution: IContribution | null = parseContribution(
    firstFilled(getRichTextValue(info.contribution), raw.contribution),
    participationRate,
  );

  const techStackOptions = Array.from(techStackOptionMap.values());
  const mergedTechStack = [...new Set(techStackOptions.map(select => select.name))];
  const slug = firstFilled(getRichTextValue(info.slug), raw.slug);

  return {
    id: asPlainString(info.id) || asPlainString(raw.id),
    slug,
    companyId: firstFilled(info.company?.relation?.[0]?.id, raw.companyId, raw.company),
    name: firstFilled(info.name?.title?.[0]?.plain_text, raw.name),
    period: date?.start ? `${date.start}~${date.end ?? ''}` : asPlainString(raw.period),
    techStack: mergedTechStack,
    techStackOptions,
    summary: firstFilled(getRichTextValue(info.summary), getRichTextValue(info.description), raw.summary),
    hero: firstFilled(getRichTextValue(info.hero), raw.hero),
    problem: firstFilled(getRichTextValue(info.problem), getRichTextValue(info.asls), raw.problem),
    solution: firstFilled(getRichTextValue(info.solution), getRichTextValue(info.challenge), raw.solution),
    impact: firstFilled(getRichTextValue(info.impact), getRichTextValue(info.tobe), raw.impact),
    mainWork: firstFilled(getRichTextValue(info.mainWork), raw.mainWork),
    keyContributions: firstFilled(getRichTextValue(info.keyContributions), raw.keyContributions),
    architecture: firstFilled(getRichTextValue(info.architecture), raw.architecture),
    keyFeatures: firstFilled(getRichTextValue(info.keyFeatures), raw.keyFeatures),
    technicalDecisions: parseTechnicalDecisions(readSafeText(info.technicalDecisions)),
    retrospective: readSafeText(info.retrospective).trim(),
    retrospectiveGroups: parseRetrospective(info.retrospective),
    screenshots: parseScreenshots(readSafeText(info.screenshots), slug),
    mainSkills: notionMainSkills,
    skills: notionSkills,
    role: firstFilled(info.role?.rich_text?.[0]?.plain_text, raw.role),
    keywords: Array.isArray(info.keywords?.multi_select) ? info.keywords.multi_select : [],
    domain: Array.isArray(info.domain?.multi_select) ? info.domain.multi_select : [],
    description: firstFilled(getRichTextValue(info.description), raw.summary),
    details: firstFilled(getRichTextValue(info.details), raw.details),
    background: firstFilled(getRichTextValue(info.background), raw.background),
    isVisible:
      typeof info.isVisible?.checkbox === 'boolean'
        ? info.isVisible.checkbox
        : typeof raw.isVisible === 'boolean'
          ? raw.isVisible
          : true,
    projectType: Array.isArray(info.projectType?.multi_select) ? info.projectType.multi_select : [],
    isFeatured:
      typeof info.isFeatured?.checkbox === 'boolean'
        ? info.isFeatured.checkbox
        : typeof raw.isFeatured === 'boolean'
          ? raw.isFeatured
          : false,
    featuredOrder:
      typeof info.featuredOrder?.number === 'number'
        ? info.featuredOrder.number
        : typeof raw.featuredOrder === 'number'
          ? raw.featuredOrder
          : null,
    resumeOrder:
      typeof info.resumeOrder?.number === 'number'
        ? info.resumeOrder.number
        : typeof raw.resumeOrder === 'number'
          ? raw.resumeOrder
          : null,
    resumeDisplayLevel: parseResumeDisplayLevel(info.resumeDisplayLevel ?? raw.resumeDisplayLevel),
    asls: Array.isArray(info.asls?.rich_text) ? info.asls.rich_text : [],
    challenge: Array.isArray(info.challenge?.rich_text) ? info.challenge.rich_text : [],
    tobe: Array.isArray(info.tobe?.rich_text) ? info.tobe.rich_text : [],
    experience: Array.isArray(info.experience?.rich_text) ? info.experience.rich_text : [],
    numberOfParticipants: participantCount,
    participationRate,
    contribution,
    url: firstFilled(info.url?.url, raw.url),
  };
};
