import { parseScreenshots } from './parseScreenshots';

const SLUG = 'company-saas-service';
const MAIN = 'company-saas-service-main.webp';
const ERP = 'company-saas-service-erp.png';

const ASSETS = {
  [MAIN]: '/assets/main-1.webp',
  [ERP]: '/assets/erp-2.png',
  'ohcoach-ultimate-main.webp': '/assets/ohcoach-3.webp',
  'company-saas-service-.png': '/assets/empty-4.png',
  'company-saas-service.png': '/assets/plain-5.png',
  'erp.png': '/assets/legacy-6.png',
};

const parse = (text: string, slug = SLUG) => parseScreenshots(text, slug, ASSETS);

describe('parseScreenshots', () => {
  it('slug prefix가 일치하는 파일명을 이미지 URL로 연결한다', () => {
    expect(parse(MAIN)).toEqual([{ src: '/assets/main-1.webp', name: MAIN }]);
  });

  it('줄바꿈으로 구분한 여러 이미지를 순서대로 반환한다', () => {
    expect(parse(`${ERP}\r\n  ${MAIN}  \n\n`).map(item => item.name)).toEqual([ERP, MAIN]);
  });

  it('중복된 파일명은 한 번만 넣는다', () => {
    expect(parse(`${MAIN}\n${MAIN}`)).toHaveLength(1);
  });

  it.each([
    ['빈 문자열', ''],
    ['공백', '  \n '],
    ['없는 파일', 'company-saas-service-missing.webp'],
    ['다른 프로젝트 파일', 'ohcoach-ultimate-main.webp'],
    ['prefix가 없는 파일', 'erp.png'],
    ['slug만 있는 파일', 'company-saas-service.png'],
    ['이름이 비어 있는 파일', 'company-saas-service-.png'],
    ['확장자 없음', 'company-saas-service-main'],
    ['다른 확장자', 'company-saas-service-main.png'],
    ['대소문자 불일치', 'Company-saas-service-main.webp'],
    ['확장자 대소문자 불일치', 'company-saas-service-main.WEBP'],
    ['하위 폴더 경로', 'company-saas-service/main.webp'],
    ['객체 기본 속성 이름', 'toString'],
  ])('%s이면 빈 배열을 반환한다', (_, text) => {
    expect(parse(text)).toEqual([]);
  });

  it('slug가 없으면 빈 배열을 반환한다', () => {
    expect(parse(MAIN, '')).toEqual([]);
  });

  it('slug 일부가 겹치는 다른 프로젝트와 구분한다', () => {
    expect(parseScreenshots('ohcoachx-main.png', 'ohcoach', { 'ohcoachx-main.png': '/x.png' })).toEqual([]);
  });

  it('잘못된 항목은 건너뛰고 정상 항목만 남긴다', () => {
    expect(parse(`erp.png\n${MAIN}`).map(item => item.name)).toEqual([MAIN]);
  });
});
