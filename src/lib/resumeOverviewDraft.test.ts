import {
  clearOverviewDraft,
  getDefaultOverviewDraft,
  isSameOverviewDraft,
  readOverviewDraft,
  writeOverviewDraft,
} from './resumeOverviewDraft';

describe('resumeOverviewDraft', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it('기본 Overview draft를 반환한다', () => {
    const draft = getDefaultOverviewDraft();
    expect(draft.title).toBe(
      '사용자의 불편함을 발견하고, 더 나은 제품 경험으로 개선하는 프런트엔드 개발자.',
    );
    expect(draft.summary).toBe('');
    expect(draft.items.map(item => item.content)).toEqual([
      '사용자 불편 발견 및 개선',
      '복잡한 UI와 기술적 문제 해결',
      'UX 중심의 제품 개발',
    ]);
  });

  it('sessionStorage에 저장하고 복구한다', () => {
    const draft = {
      ...getDefaultOverviewDraft(),
      title: 'Temporary Title',
    };
    writeOverviewDraft(draft);
    expect(readOverviewDraft()?.title).toBe('Temporary Title');
  });

  it('초기화 시 sessionStorage를 비운다', () => {
    writeOverviewDraft(getDefaultOverviewDraft());
    clearOverviewDraft();
    expect(readOverviewDraft()).toBeNull();
  });

  it('동일 draft 여부를 비교한다', () => {
    const a = getDefaultOverviewDraft();
    const b = getDefaultOverviewDraft();
    expect(isSameOverviewDraft(a, b)).toBe(true);
    expect(isSameOverviewDraft(a, { ...b, title: 'Other' })).toBe(false);
  });
});
