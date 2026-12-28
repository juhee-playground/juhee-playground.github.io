import { SCREENSHOT_ASSETS } from '@/constants/screenshotAssets';

const SEPARATOR = /[\n,]+/;
const BULLET_PREFIX = /^[-•*]\s+/;

const toName = (value: string): string =>
  value.trim().replace(BULLET_PREFIX, '').replace(/^\/+/, '').trim().normalize('NFC');

/**
 * Notion `screenshots` 텍스트에 적힌 파일명을 `src/assets/screenshot/`의 이미지로 연결합니다.
 * 줄바꿈이나 쉼표로 구분하며, 폴더에 없는 파일명은 제외합니다.
 */
export const parseScreenshots = (
  text: string,
  assets: Readonly<Record<string, string>> = SCREENSHOT_ASSETS,
): readonly TScreenshot[] => {
  const names = [...new Set(text.split(SEPARATOR).map(toName))];

  return names
    .filter(name => Object.prototype.hasOwnProperty.call(assets, name))
    .map(name => ({ src: assets[name], name }));
};
