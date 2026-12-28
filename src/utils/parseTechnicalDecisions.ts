const parseJson = (value: string): unknown => {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

const readText = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

const toDecision = (value: unknown): readonly TTechnicalDecision[] => {
  if (typeof value !== 'object' || value === null) return [];

  const source = value as Record<string, unknown>;
  const title = readText(source.title);
  const description = readText(source.description);

  return title && description ? [{ title, description }] : [];
};

/**
 * Notion `technicalDecisions` 텍스트(JSON 배열)를 변환합니다.
 * JSON 배열이 아니면 빈 배열을 반환하고, title과 description이 모두 있는 항목만 남깁니다.
 */
export const parseTechnicalDecisions = (text: string): readonly TTechnicalDecision[] => {
  const source = text.trim();
  if (!source) return [];

  const parsed = parseJson(source);
  return Array.isArray(parsed) ? parsed.flatMap(toDecision) : [];
};
