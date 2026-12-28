import { SCREENSHOT_ASSETS } from '@/constants/screenshotAssets';

const LINE_BREAK = /\r?\n/;

const hasSlugPrefix = (name: string, slug: string): boolean => {
  const prefix = `${slug}-`;
  const suffix = name.slice(prefix.length, name.lastIndexOf('.'));
  return name.startsWith(prefix) && suffix.length > 0;
};

/**
 * Notion `screenshots` 텍스트에 줄바꿈으로 적힌 파일명을 `src/assets/screenshot/`의 이미지로 연결합니다.
 * `{slug}-이름.확장자` 형식이며 실제로 존재하는 파일만 남깁니다.
 */
export const parseScreenshots = (
  text: string,
  slug: string,
  assets: Readonly<Record<string, string>> = SCREENSHOT_ASSETS,
): readonly TScreenshot[] => {
  const projectSlug = slug.trim().normalize('NFC');
  if (!projectSlug) return [];

  const names = [...new Set(text.split(LINE_BREAK).map(line => line.trim().normalize('NFC')))];

  return names
    .filter(name => Object.prototype.hasOwnProperty.call(assets, name) && hasSlugPrefix(name, projectSlug))
    .map(name => ({ src: assets[name], name }));
};
