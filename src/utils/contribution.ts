type TCriteriaKey = keyof IContributionScores;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const safeJsonParse = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

const readScore = (source: Record<string, unknown>, key: TCriteriaKey): number | null =>
  typeof source[key] === 'number' ? (source[key] as number) : null;

const averageScore = (scores: IContributionScores): number | null => {
  const values = Object.values(scores).filter((value): value is number => value !== null);
  return values.length > 0 ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : null;
};

/**
 * Notion `contribution` 텍스트(JSON)를 기여도 구조로 변환합니다.
 * 전체 기여도는 관점별 점수의 평균(정수 반올림)이며, 점수가 없으면 기존 participationRate를 씁니다.
 *
 * @param text `{ "decisionMaking": 60, "implementation": 70, "ownership": 80, "participation": 90 }`
 * @param fallbackPercentage 기존 participationRate
 */
export const parseContribution = (text: string, fallbackPercentage: number | null): IContribution | null => {
  const parsed = text.trim() ? safeJsonParse(text) : null;
  const source = isRecord(parsed) ? parsed : {};
  const scores: IContributionScores = {
    decisionMaking: readScore(source, 'decisionMaking'),
    implementation: readScore(source, 'implementation'),
    ownership: readScore(source, 'ownership'),
    participation: readScore(source, 'participation'),
  };
  const percentage = averageScore(scores) ?? fallbackPercentage;

  return percentage === null ? null : { percentage, scores };
};
