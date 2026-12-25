import { parseResumeDisplayLevel } from './parser';

describe('parseResumeDisplayLevel', () => {
  it('reads Notion select values', () => {
    expect(parseResumeDisplayLevel({ select: { name: 'compact' } })).toBe('compact');
  });

  it('reads the first Notion multi_select value', () => {
    expect(parseResumeDisplayLevel({ multi_select: [{ name: 'Compact' }] })).toBe('compact');
    expect(parseResumeDisplayLevel({ multi_select: [] })).toBe('primary');
  });

  it('reads rich_text and plain string values case-insensitively', () => {
    expect(parseResumeDisplayLevel({ rich_text: [{ plain_text: ' Standard ' }] })).toBe('standard');
    expect(parseResumeDisplayLevel('PRIMARY')).toBe('primary');
  });

  it('falls back to primary for missing or unknown values', () => {
    expect(parseResumeDisplayLevel(undefined)).toBe('primary');
    expect(parseResumeDisplayLevel({ select: null })).toBe('primary');
    expect(parseResumeDisplayLevel('featured')).toBe('primary');
  });
});
