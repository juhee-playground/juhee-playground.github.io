const RESUME_SUMMARY = {
  title: '사용자의 불편함을 발견하고, 더 나은 제품 경험으로 개선하는 프런트엔드 개발자.',
  summary: '',
  items: [
    {
      content: '사용자 불편 발견 및 개선',
      bold: '사용자 불편 발견 및 개선',
    },
    {
      content: '복잡한 UI와 기술적 문제 해결',
      bold: '복잡한 UI와 기술적 문제 해결',
    },
    {
      content: 'UX 중심의 제품 개발',
      bold: 'UX 중심의 제품 개발',
    },
  ],
} as const;

export type TOverviewItem = {
  readonly content: string;
  readonly bold: string;
  readonly link?: string;
};

export type TOverviewDraft = {
  readonly title: string;
  readonly summary: string;
  readonly items: readonly TOverviewItem[];
};

const STORAGE_KEY = 'resume.overviewDraft';

export const getDefaultOverviewDraft = (): TOverviewDraft => ({
  title: RESUME_SUMMARY.title,
  summary: RESUME_SUMMARY.summary,
  items: RESUME_SUMMARY.items.map(item => ({
    content: item.content,
    bold: item.bold,
  })),
});

const isOverviewItem = (value: unknown): value is TOverviewItem => {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return typeof item.content === 'string' && typeof item.bold === 'string';
};

const isOverviewDraft = (value: unknown): value is TOverviewDraft => {
  if (typeof value !== 'object' || value === null) return false;
  const draft = value as Record<string, unknown>;
  return (
    typeof draft.title === 'string' &&
    typeof draft.summary === 'string' &&
    Array.isArray(draft.items) &&
    draft.items.every(isOverviewItem)
  );
};

export const readOverviewDraft = (): TOverviewDraft | null => {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isOverviewDraft(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

export const writeOverviewDraft = (draft: TOverviewDraft): void => {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
};

export const clearOverviewDraft = (): void => {
  sessionStorage.removeItem(STORAGE_KEY);
};

export const isSameOverviewDraft = (a: TOverviewDraft, b: TOverviewDraft): boolean =>
  JSON.stringify(a) === JSON.stringify(b);
