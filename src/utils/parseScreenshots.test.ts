import { parseScreenshots } from './parseScreenshots';

const ASSETS = {
  'main.webp': '/assets/main-1.webp',
  'kanban.png': '/assets/kanban-2.png',
  'tindlo/detail.webp': '/assets/detail-3.webp',
  '메인 화면.png': '/assets/korean-4.png',
};

const parse = (text: string) => parseScreenshots(text, ASSETS);

describe('parseScreenshots', () => {
  it('파일명을 assets/screenshot 이미지 URL로 연결한다', () => {
    expect(parse('main.webp')).toEqual([{ src: '/assets/main-1.webp', name: 'main.webp' }]);
  });

  it('줄바꿈과 쉼표로 구분한 여러 이미지를 순서대로 반환한다', () => {
    const result = parse('kanban.png\r\n- main.webp, tindlo/detail.webp\n\n');

    expect(result.map(item => item.name)).toEqual(['kanban.png', 'main.webp', 'tindlo/detail.webp']);
  });

  it('하위 폴더 경로를 지원한다', () => {
    expect(parse('/tindlo/detail.webp')[0].src).toBe('/assets/detail-3.webp');
  });

  it('한글 파일명의 유니코드 정규화 차이를 맞춘다', () => {
    expect(parse('메인 화면.png'.normalize('NFD'))[0].src).toBe('/assets/korean-4.png');
  });

  it('중복된 파일명은 한 번만 넣는다', () => {
    expect(parse('main.webp\nmain.webp')).toHaveLength(1);
  });

  it.each([
    ['빈 문자열', ''],
    ['공백', '  \n '],
    ['없는 파일', 'missing.webp'],
    ['확장자 없음', 'main'],
    ['객체 기본 속성 이름', 'toString'],
  ])('%s이면 빈 배열을 반환한다', (_, text) => {
    expect(parse(text)).toEqual([]);
  });

  it('없는 파일은 건너뛰고 있는 파일만 남긴다', () => {
    expect(parse('missing.webp\nmain.webp').map(item => item.name)).toEqual(['main.webp']);
  });
});
