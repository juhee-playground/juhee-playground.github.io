import { parseRetrospective } from './parseRetrospective';

const span = (plain_text: string, bold = false) => ({ plain_text, annotations: { bold } });
const field = (...spans: readonly unknown[]) => ({ rich_text: spans });

describe('parseRetrospective', () => {
  it('굵은 소제목과 번호 항목으로 나눈다', () => {
    const result = parseRetrospective(
      field(
        span('Lessons Learned', true),
        span('\n'),
        span('01. 첫 교훈', true),
        span('\n첫 설명\n'),
        span('02. 둘째 교훈', true),
        span('\n둘째 설명'),
        span('\nAreas for Improvement', true),
        span('\n개선 문단 1\n개선 문단 2'),
      ),
    );

    expect(result).toEqual([
      {
        title: 'Lessons Learned',
        entries: [
          { number: '01', title: '첫 교훈', paragraphs: ['첫 설명'] },
          { number: '02', title: '둘째 교훈', paragraphs: ['둘째 설명'] },
        ],
      },
      {
        title: 'Areas for Improvement',
        entries: [{ number: '', title: '', paragraphs: ['개선 문단 1', '개선 문단 2'] }],
      },
    ]);
  });

  it('일부만 굵은 줄은 문단으로 본다', () => {
    const result = parseRetrospective(field(span('강조', true), span(' 포함 문장\n다음 문장')));

    expect(result).toEqual([{ title: '', entries: [{ number: '', title: '', paragraphs: ['강조 포함 문장', '다음 문장'] }] }]);
  });

  it('일반 문자열도 문단으로 나눈다', () => {
    expect(parseRetrospective('첫 문단\n\n둘째 문단')[0].entries[0].paragraphs).toEqual(['첫 문단', '둘째 문단']);
  });

  it('연속된 번호 목록은 제목으로 보지 않는다', () => {
    const [group] = parseRetrospective('1. 하나\n2. 둘\n3. 셋');

    expect(group.entries).toEqual([{ number: '', title: '', paragraphs: ['1. 하나', '2. 둘', '3. 셋'] }]);
  });

  it.each([undefined, null, '', field(), field(null, { plain_text: 1 })])('내용이 없으면 빈 배열을 반환한다: %p', value => {
    expect(parseRetrospective(value)).toEqual([]);
  });
});
