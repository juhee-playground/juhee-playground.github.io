const ASSET_PREFIX = '../assets/screenshot/';

const ASSETS = import.meta.glob<string>('../assets/screenshot/**/*.{png,jpg,jpeg,webp,gif,avif,PNG,JPG,JPEG,WEBP}', {
  eager: true,
  import: 'default',
});

/** `src/assets/screenshot/` 기준 상대 경로 → 빌드된 이미지 URL */
export const SCREENSHOT_ASSETS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(ASSETS).map(([path, src]) => [path.slice(ASSET_PREFIX.length).normalize('NFC'), src]),
);
