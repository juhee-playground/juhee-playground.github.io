export type TImpactMetric = {
  readonly value: string;
  readonly label: string;
  readonly comparison: string;
};

export type TImpactContent = {
  readonly metrics: readonly TImpactMetric[];
  readonly notes: readonly string[];
};

const NUMBER = String.raw`\d+(?:,\d{3})*(?:\.\d+)?`;
const UNIT = String.raw`(?:%p|%|[A-Za-z]{1,4}|[가-힣]{1,2})`;
const METRIC_PATTERN = new RegExp(
  String.raw`^(.+?)\s+(${NUMBER})\s?(${UNIT})\s*(?:→|->)\s*(${NUMBER})\s?(${UNIT})$`,
);
const CHANGE_PATTERN = new RegExp(
  String.raw`^(?:약\s*)?[+-]?${NUMBER}\s?(?:%p|%|배)\s*(?:감소|증가|향상|개선|단축|절감|상승|하락|축소|확대)$`,
);
const SEGMENT_SEPARATOR = /,\s+/;
const LABEL_LETTER = /[A-Za-z가-힣]/;

const toMetric = (segment: string): TImpactMetric | null => {
  const matched = segment.match(METRIC_PATTERN);
  if (!matched) return null;

  const [, rawLabel, before, beforeUnit, after, afterUnit] = matched;
  const label = rawLabel.replace(/[:：]$/, '').trim();
  if (!LABEL_LETTER.test(label) || /→|->/.test(label) || beforeUnit !== afterUnit) return null;

  const value = `${after}${afterUnit}`;
  return { value, label, comparison: `${before}${beforeUnit} → ${value}` };
};

const appendChange = (metrics: readonly TImpactMetric[], change: string): readonly TImpactMetric[] => {
  const lastIndex = metrics.length - 1;
  const last = metrics[lastIndex];
  return [...metrics.slice(0, lastIndex), { ...last, comparison: `${last.comparison} · ${change}` }];
};

const appendSegment = (
  metrics: readonly TImpactMetric[] | null,
  segment: string,
): readonly TImpactMetric[] | null => {
  if (!metrics) return null;

  const metric = toMetric(segment);
  if (metric) return [...metrics, metric];
  if (metrics.length > 0 && CHANGE_PATTERN.test(segment)) return appendChange(metrics, segment);
  return null;
};

/** 한 줄 전체가 지표로 해석될 때만 지표 목록을 반환한다. */
const toMetrics = (item: string): readonly TImpactMetric[] =>
  item
    .split(SEGMENT_SEPARATOR)
    .map(segment => segment.trim())
    .reduce<readonly TImpactMetric[] | null>(appendSegment, []) ?? [];

/**
 * Impact 항목에서 `지표명 이전값 → 이후값` 형태의 정량 성과만 분리합니다.
 * 지표로 해석되지 않는 항목은 원문 그대로 notes에 남깁니다.
 */
export const parseImpactMetrics = (items: readonly string[]): TImpactContent =>
  items.reduce<TImpactContent>(
    (content, item) => {
      const metrics = toMetrics(item);
      return metrics.length > 0
        ? { ...content, metrics: [...content.metrics, ...metrics] }
        : { ...content, notes: [...content.notes, item] };
    },
    { metrics: [], notes: [] },
  );
