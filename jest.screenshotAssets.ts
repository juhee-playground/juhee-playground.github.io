/** Jest는 Vite의 import.meta.glob을 실행할 수 없어 테스트용 목록으로 대체한다. */
export const SCREENSHOT_ASSETS: Readonly<Record<string, string>> = {
  'sample-main.png': '/assets/main-hash.png',
};
