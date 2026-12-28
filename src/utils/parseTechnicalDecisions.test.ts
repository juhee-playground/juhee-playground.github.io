import { parseTechnicalDecisions } from './parseTechnicalDecisions';

const DECISION = {
  title: 'Polling에서 SSE 기반 실시간 통신으로 전환',
  description: '단방향 통신이 중심이므로 SSE를 적용했습니다.',
};

describe('parseTechnicalDecisions', () => {
  it('JSON 배열을 순서대로 변환한다', () => {
    const second = { title: '상태 소유권 분리', description: '서버 상태와 UI 상태를 분리했습니다.' };

    expect(parseTechnicalDecisions(JSON.stringify([DECISION, second]))).toEqual([DECISION, second]);
  });

  it('앞뒤 공백을 제거하고 필요한 필드만 남긴다', () => {
    const text = JSON.stringify([{ title: ' 제목 ', description: '\n설명\n', extra: true }]);

    expect(parseTechnicalDecisions(text)).toEqual([{ title: '제목', description: '설명' }]);
  });

  it.each([
    ['빈 문자열', ''],
    ['공백', '   '],
    ['빈 배열', '[]'],
    ['일반 텍스트', '• SSE 전환: 불필요한 조회 요청 제거'],
    ['깨진 JSON', '[{"title": "제목",'],
    ['객체', JSON.stringify(DECISION)],
    ['문자열 JSON', '"텍스트"'],
    ['null', 'null'],
  ])('%s이면 빈 배열을 반환한다', (_, text) => {
    expect(parseTechnicalDecisions(text)).toEqual([]);
  });

  it('title이나 description이 유효하지 않은 항목은 건너뛴다', () => {
    const text = JSON.stringify([
      { title: '설명 없음' },
      { description: '제목 없음' },
      { title: '  ', description: '설명' },
      { title: '제목', description: 1 },
      null,
      '문자열',
      [],
      DECISION,
    ]);

    expect(parseTechnicalDecisions(text)).toEqual([DECISION]);
  });
});
