const RESUME_SUMMARY = {
  title:
    '사용하기 편한 제품과 유지보수하기 좋은 코드를 만드는 프런트엔드 개발자.',

  summary:
    'B2B 협업 플랫폼과 스포츠 데이터 분석 서비스를 개발하며, 제품의 초기 개발부터 기능 확장, 배포 및 운영까지 경험했습니다.',

  items: [
    {
      content:
        '사용자 흐름과 요구사항을 분석하여 불편을 발견하고 제품 경험을 개선합니다.',
      bold: '불편을 발견하고 제품 경험을 개선',
    },
    {
      content:
        '복잡한 인터랙션과 데이터 흐름을 구조적으로 설계하고 구현합니다.',
      bold: '복잡한 인터랙션과 데이터 흐름',
    },
    {
      content:
        '코드의 가독성과 책임 분리를 중요하게 생각하며 지속 가능한 구조를 고민합니다.',
      bold: '코드의 가독성과 책임 분리',
    },
    {
      content:
        '일상에서 발견한 문제를 직접 서비스로 만들어 해결하는 것을 좋아합니다.',
      bold: '직접 서비스로 만들어 해결',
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
