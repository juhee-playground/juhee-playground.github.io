import PROJECT_DATA from '@/data/DB_project.json';

import { parseImpactMetrics } from './parseImpactMetrics';

describe('parseImpactMetrics', () => {
  it('이전값과 이후값을 지표로 변환한다', () => {
    expect(parseImpactMetrics(['전환 전후 3개월 Google 검색 노출 470회 → 42,368회'])).toEqual({
      metrics: [{ value: '42,368회', label: '전환 전후 3개월 Google 검색 노출', comparison: '470회 → 42,368회' }],
      notes: [],
    });
  });

  it('원문에 있는 변화량을 비교 수치에 붙인다', () => {
    expect(parseImpactMetrics(['초기 번들 gzip 669KB → 327KB, 약 51% 감소']).metrics).toEqual([
      { value: '327KB', label: '초기 번들 gzip', comparison: '669KB → 327KB · 약 51% 감소' },
    ]);
  });

  it('한 줄에 있는 여러 지표를 나눈다', () => {
    expect(parseImpactMetrics(['Lighthouse Performance 79점 → 93점, LCP 2.7초 → 1.6초']).metrics).toEqual([
      { value: '93점', label: 'Lighthouse Performance', comparison: '79점 → 93점' },
      { value: '1.6초', label: 'LCP', comparison: '2.7초 → 1.6초' },
    ]);
  });

  it('수치 — 설명 형태를 지표로 변환한다', () => {
    expect(
      parseImpactMetrics(['208경기 — FK리그 시즌별 경기 일정 및 결과 통합 제공', '445명 선수 · 21개 팀 — 순위 정보 제공']),
    ).toEqual({
      metrics: [
        {
          value: '208경기',
          label: 'FK리그 시즌별 경기 일정 및 결과 통합 제공',
          comparison: '',
          parts: [{ amount: '208', text: '경기' }],
        },
        {
          value: '445명 선수 · 21개 팀',
          label: '순위 정보 제공',
          comparison: '',
          parts: [
            { amount: '445', text: '명 선수' },
            { amount: '21', text: '개 팀' },
          ],
        },
      ],
      notes: [],
    });
  });

  it.each([
    '성능 개선 — 번들 크기 축소',
    '3년 동안 여러 구단에서 꾸준히 사용해 온 분석 서비스 — 만족도 향상',
    '변경이 없을 때도 발생하던 시간당 최대 720회의 조회 요청 제거',
    '블로그 콘텐츠 118개를 Git으로 관리 가능한 구조 구성',
    '영웅 목록 → 상세 정보 → 스킬 탭으로 이어지는 도감 탐색 UI 구현.',
    '응답 시간 900ms → 1초',
    'LCP 2.7초 → 1.6초, 사용자 만족도 개선',
    '10개 → 20개',
    '작업 속도가 빨라짐.',
  ])('지표로 보기 어려운 문장은 원문으로 남긴다: %s', item => {
    expect(parseImpactMetrics([item])).toEqual({ metrics: [], notes: [item] });
  });

  it('지표와 일반 문장을 함께 분리한다', () => {
    const result = parseImpactMetrics(['칸반 페이지 기능을 3일 안에 구현', 'LCP 2.7초 → 1.6초']);

    expect(result.metrics).toHaveLength(1);
    expect(result.notes).toEqual(['칸반 페이지 기능을 3일 안에 구현']);
  });

  it('기존 프로젝트 데이터에서는 명확한 비교 수치만 지표로 만든다', () => {
    const readText = (field?: INotionText) => (field?.rich_text ?? []).map(item => item.plain_text).join('');
    const counts = (PROJECT_DATA as unknown as IProjectProperties[])
      .map(project => ({
        slug: readText(project.slug),
        count: parseImpactMetrics(
          readText(project.impact)
            .split(/\n+/)
            .map(line => line.trim().replace(/^[-•*]\s+/, ''))
            .filter(Boolean),
        ).metrics.length,
      }))
      .filter(project => project.count > 0);

    expect(counts).toEqual([
      { slug: 'company-homepage', count: 1 },
      { slug: 'company-saas-service', count: 3 },
    ]);
  });
});
