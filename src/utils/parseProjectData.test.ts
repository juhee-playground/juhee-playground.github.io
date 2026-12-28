import PROJECT_DATA from '@/data/DB_project.json';

import { parseProjectData } from './parser';

const DECISION = { title: '제목', description: '설명' };

const notionText = (...spans: readonly unknown[]) => ({
  id: 'text',
  type: 'rich_text',
  rich_text: spans,
});

const span = (plain_text: string) => ({ plain_text });

const parse = (properties: Record<string, unknown>) =>
  parseProjectData({ id: 'project-1', ...properties } as unknown as IProjectProperties);

describe('parseProjectData 상세 필드', () => {
  it('새 속성이 없으면 빈 값으로 채운다', () => {
    const project = parse({});

    expect(project.technicalDecisions).toEqual([]);
    expect(project.retrospective).toBe('');
    expect(project.screenshots).toEqual([]);
  });

  it('빈 속성은 빈 값으로 처리한다', () => {
    const project = parse({
      technicalDecisions: notionText(),
      retrospective: notionText(span('  \n ')),
      screenshots: notionText(),
    });

    expect(project.technicalDecisions).toEqual([]);
    expect(project.retrospective).toBe('');
    expect(project.screenshots).toEqual([]);
  });

  it('새 속성을 화면용 데이터로 변환한다', () => {
    const json = JSON.stringify([DECISION]);
    const project = parse({
      technicalDecisions: notionText(span(json.slice(0, 10)), span(json.slice(10))),
      retrospective: notionText(span(' 첫 문단\n\n'), span('둘째 문단 ')),
      slug: notionText(span('sample')),
      screenshots: notionText(span('sample-main.png')),
    });

    expect(project.technicalDecisions).toEqual([DECISION]);
    expect(project.retrospective).toBe('첫 문단\n\n둘째 문단');
    expect(project.screenshots).toEqual([{ src: '/assets/main-hash.png', name: 'sample-main.png' }]);
  });

  it('일반 문자열 값도 읽는다', () => {
    const project = parse({
      technicalDecisions: JSON.stringify([DECISION]),
      retrospective: '회고',
    });

    expect(project.technicalDecisions).toEqual([DECISION]);
    expect(project.retrospective).toBe('회고');
  });

  it('잘못된 데이터가 있어도 예외 없이 기존 필드를 유지한다', () => {
    const project = parse({
      impact: notionText(span('• LCP 2.7초 → 1.6초')),
      technicalDecisions: notionText(null, span('일반 텍스트')),
      retrospective: notionText(null, { plain_text: 1 }),
      screenshots: notionText(null, span('guide.pdf')),
    });

    expect(project.impact).toBe('• LCP 2.7초 → 1.6초');
    expect(project.technicalDecisions).toEqual([]);
    expect(project.retrospective).toBe('');
    expect(project.screenshots).toEqual([]);
  });

  it('기존 DB_project.json 데이터를 그대로 변환한다', () => {
    const sources = PROJECT_DATA as unknown as IProjectProperties[];

    sources.forEach(source => {
      const project = parseProjectData(source);
      const impact = (source.impact?.rich_text ?? []).map(item => item.plain_text).join('');

      expect(project.id).toBe(source.id);
      expect(project.impact).toBe(impact);
      expect(project.technicalDecisions).toEqual([]);
      expect(project.retrospective).toBe('');
      expect(project.screenshots).toEqual([]);
    });
  });
});
