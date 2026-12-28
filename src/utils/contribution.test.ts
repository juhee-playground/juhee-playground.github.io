import { parseContribution } from './contribution';

describe('parseContribution', () => {
  it('관점별 점수를 읽고 평균을 전체 기여도로 쓴다', () => {
    const text = JSON.stringify({ decisionMaking: 60, implementation: 70, ownership: 80, participation: 90 });

    expect(parseContribution(text, 70)).toEqual({
      percentage: 75,
      scores: { decisionMaking: 60, implementation: 70, ownership: 80, participation: 90 },
    });
  });

  it('평균은 소수점 없이 반올림한다', () => {
    const text = JSON.stringify({ decisionMaking: 60, implementation: 65, ownership: 65 });
    expect(parseContribution(text, null)?.percentage).toBe(63);
  });

  it('점수가 없거나 JSON이 깨지면 기존 participationRate를 쓴다', () => {
    expect(parseContribution('', 50)?.percentage).toBe(50);
    expect(parseContribution('{broken', 50)?.scores.decisionMaking).toBeNull();
  });

  it('수치가 전혀 없으면 null을 반환한다', () => {
    expect(parseContribution('', null)).toBeNull();
  });
});
