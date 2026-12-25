import { RESUME_PROJECT_NAMES } from '@/data/resumeProjectOrder';

const ROLE_LABELS: Readonly<Record<string, string>> = {
  '프런트 개발자': '프런트엔드 개발자',
};

const formatMonth = (value: string): string => {
  const [year, month] = value.split('-');
  if (!year || !month) return value;
  return `${year}.${month}`;
};

export const formatResumeRole = (role: string): string => ROLE_LABELS[role] ?? role;

export const formatResumeDuration = (period: string): string => period.replace(/[()]/g, '').trim();

export const formatResumeDateRange = (start: string, end: string | null): string => {
  if (!start) return '';
  const endLabel = end ? formatMonth(end) : '현재';
  return `${formatMonth(start)} – ${endLabel}`;
};

export const formatResumeProjectPeriod = (period: string): string => {
  const [start = '', end = ''] = period.split('~').map(part => part.trim());
  return formatResumeDateRange(start, end || null);
};

const countParticipants = (value: number | string): number | null => {
  if (typeof value === 'number') return value > 0 ? value : null;

  const normalized = value.trim();
  const pair = normalized.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (pair) return Number(pair[1]) + Number(pair[2]);
  if (/^\d+$/.test(normalized)) return Number(normalized);
  return null;
};

export const isSoloResumeTeam = (value: number | string): boolean => countParticipants(value) === 1;

const TEAM_ROLES = ['프런트엔드', '백엔드'] as const;

export const formatResumeTeam = (value: number | string): string => {
  if (isSoloResumeTeam(value)) return '단독 개발';
  const pair = String(value).trim().match(/^(\d+)\s*\/\s*(\d+)$/);
  if (!pair) return '';

  return [Number(pair[1]), Number(pair[2])]
    .map((count, index) => (count > 0 ? `${TEAM_ROLES[index]} ${count}명` : ''))
    .filter(Boolean)
    .join(' · ');
};

export const formatResumeProjectName = (project: {
  readonly slug: string;
  readonly name: string;
}): string => RESUME_PROJECT_NAMES[project.slug] ?? project.name;

export const isDefaultResumeProject = (project: { readonly isVisible: boolean }): boolean =>
  project.isVisible;
