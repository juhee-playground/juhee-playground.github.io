type TLine = {
  readonly text: string;
  readonly isBold: boolean;
};

type TSpan = {
  readonly text: string;
  readonly isBold: boolean;
};

const NUMBERED_TITLE = /^(\d+)[.)]\s+(.+)$/;
const MAX_TITLE_LENGTH = 80;

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const toSpan = (value: unknown): TSpan => {
  if (!isRecord(value)) return { text: '', isBold: false };
  const annotations = isRecord(value.annotations) ? value.annotations : {};
  return {
    text: typeof value.plain_text === 'string' ? value.plain_text : '',
    isBold: annotations.bold === true,
  };
};

const readSpans = (field: unknown): readonly TSpan[] => {
  if (typeof field === 'string') return [{ text: field, isBold: false }];
  if (!isRecord(field) || !Array.isArray(field.rich_text)) return [];
  return field.rich_text.map(toSpan);
};

const appendPart = (lines: readonly TLine[], part: TLine, isNewLine: boolean): readonly TLine[] => {
  if (isNewLine) return [...lines, part];

  const lastIndex = lines.length - 1;
  const last = lines[lastIndex];
  const isBold = (last.isBold || !last.text.trim()) && (part.isBold || !part.text.trim());
  return [...lines.slice(0, lastIndex), { text: last.text + part.text, isBold }];
};

const appendSpan = (lines: readonly TLine[], span: TSpan): readonly TLine[] =>
  span.text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .reduce((acc, text, index) => appendPart(acc, { text, isBold: span.isBold }, index > 0), lines);

const readLines = (field: unknown): readonly TLine[] =>
  readSpans(field)
    .reduce<readonly TLine[]>(appendSpan, [{ text: '', isBold: true }])
    .map(line => ({ ...line, text: line.text.trim() }))
    .filter(line => line.text);

const isTitleLine = (line: TLine, next: TLine | undefined): boolean =>
  line.isBold && Boolean(next) && line.text.length <= MAX_TITLE_LENGTH;

const createGroup = (title: string): TRetrospectiveGroup => ({ title, entries: [] });
const createEntry = (number: string, title: string): TRetrospectiveEntry => ({ number, title, paragraphs: [] });

const replaceLast = <T>(items: readonly T[], next: T): readonly T[] => [...items.slice(0, items.length - 1), next];

const appendLine = (
  groups: readonly TRetrospectiveGroup[],
  line: TLine,
  next: TLine | undefined,
): readonly TRetrospectiveGroup[] => {
  const numbered = line.text.match(NUMBERED_TITLE);
  const isNumberedTitle =
    Boolean(numbered && next) && line.text.length <= MAX_TITLE_LENGTH && !NUMBERED_TITLE.test(next?.text ?? '');
  const isTitle = isTitleLine(line, next) || isNumberedTitle;

  if (isTitle && !numbered) return [...groups, createGroup(line.text)];

  const source = groups.length > 0 ? groups : [createGroup('')];
  const group = source[source.length - 1];

  if (isTitle && numbered) {
    return replaceLast(source, { ...group, entries: [...group.entries, createEntry(numbered[1], numbered[2])] });
  }

  const entries = group.entries.length > 0 ? group.entries : [createEntry('', '')];
  const entry = entries[entries.length - 1];
  return replaceLast(source, {
    ...group,
    entries: replaceLast(entries, { ...entry, paragraphs: [...entry.paragraphs, line.text] }),
  });
};

/**
 * Notion `retrospective` 텍스트를 소제목과 문단 묶음으로 나눕니다.
 * 굵게 표시된 줄은 소제목, `01. 제목` 형태의 줄은 번호가 있는 항목 제목으로 봅니다.
 */
export const parseRetrospective = (field: unknown): readonly TRetrospectiveGroup[] => {
  const lines = readLines(field);
  return lines.reduce<readonly TRetrospectiveGroup[]>(
    (groups, line, index) => appendLine(groups, line, lines[index + 1]),
    [],
  );
};
