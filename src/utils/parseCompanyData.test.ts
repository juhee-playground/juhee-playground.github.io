import { parseCompanyData } from './parser';

const RICH_TEXT_ANNOTATIONS = {
  bold: false,
  italic: false,
  strikethrough: false,
  underline: false,
  code: false,
  color: 'default',
} as const;

const notionText = (content: string): INotionText => ({
  id: 'text',
  type: 'rich_text',
  rich_text: content
    ? [
        {
          type: 'text',
          text: { content, link: null },
          annotations: RICH_TEXT_ANNOTATIONS,
          plain_text: content,
          href: null,
        },
      ]
    : [],
});

const notionTitle = (content: string): INotionTitleName => ({
  id: 'title',
  type: 'title',
  title: [
    {
      type: 'text',
      text: { content, link: null },
      annotations: RICH_TEXT_ANNOTATIONS,
      plain_text: content,
      href: null,
    },
  ],
});

const createCompany = (participationHistory?: INotionText): ICompanyProperties =>
  ({
    id: 'company-1',
    order: { id: 'order', type: 'number', number: 1 },
    period: {
      id: 'period',
      type: 'date',
      date: { start: '2025-10-01', end: null, time_zone: null },
    },
    type: notionText('C'),
    year: { id: 'year', type: 'number', number: 2025 },
    description: notionText('회사 소개'),
    scale: notionText('5'),
    role: {
      id: 'role',
      type: 'select',
      select: { id: 'role-1', name: '프런트 개발자', color: 'green' },
    },
    department: notionText('소프트웨어팀'),
    name: notionTitle('틴들로'),
    ...(participationHistory ? { participationHistory } : {}),
  }) as unknown as ICompanyProperties;

describe('parseCompanyData participationHistory', () => {
  it('정상 JSON을 파싱한다', () => {
    const parsed = parseCompanyData(
      createCompany(
        notionText(
          JSON.stringify([
            { type: '창업 초기 개발 참여', start: '2024-10', end: '2025-01' },
          ]),
        ),
      ),
    );

    expect(parsed.participationHistory).toEqual([
      { type: '창업 초기 개발 참여', start: '2024-10', end: '2025-01' },
    ]);
    expect(parsed.name).toBe('틴들로');
    expect(parsed.startDate).toBe('2025-10-01');
  });

  it('여러 항목을 시작일 오름차순으로 정렬한다', () => {
    const parsed = parseCompanyData(
      createCompany(
        notionText(
          JSON.stringify([
            { type: '프리랜서', start: '2025-02', end: '2025-09' },
            { type: '창업 초기 개발 참여', start: '2024-10', end: '2025-01' },
          ]),
        ),
      ),
    );

    expect(parsed.participationHistory.map(item => item.start)).toEqual(['2024-10', '2025-02']);
  });

  it('빈 문자열이면 빈 배열을 반환한다', () => {
    const parsed = parseCompanyData(createCompany(notionText('')));

    expect(parsed.participationHistory).toEqual([]);
  });

  it('잘못된 JSON이면 빈 배열을 반환한다', () => {
    const parsed = parseCompanyData(createCompany(notionText('{invalid')));

    expect(parsed.participationHistory).toEqual([]);
    expect(parsed.name).toBe('틴들로');
  });

  it('배열이 아닌 값이면 빈 배열을 반환한다', () => {
    const parsed = parseCompanyData(
      createCompany(notionText(JSON.stringify({ type: '프리랜서', start: '2025-02', end: '2025-09' }))),
    );

    expect(parsed.participationHistory).toEqual([]);
  });

  it('필수 필드가 누락된 항목은 제외한다', () => {
    const parsed = parseCompanyData(
      createCompany(
        notionText(
          JSON.stringify([
            { type: '프리랜서', start: '2025-02', end: '2025-09' },
            { type: '누락', start: '2024-10' },
            { start: '2024-01', end: '2024-02' },
            null,
          ]),
        ),
      ),
    );

    expect(parsed.participationHistory).toEqual([
      { type: '프리랜서', start: '2025-02', end: '2025-09' },
    ]);
  });

  it('속성이 없는 기존 회사 데이터도 빈 배열로 처리한다', () => {
    const parsed = parseCompanyData(createCompany());

    expect(parsed.participationHistory).toEqual([]);
    expect(parsed.role).toBe('프런트 개발자');
    expect(parsed.description).toEqual(['회사 소개']);
  });
});
