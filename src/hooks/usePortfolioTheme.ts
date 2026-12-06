import { PaletteMode } from '@mui/material';

import { CART_SHELL } from '@/components/portfolio/cartShell';
import { getGameBoyPalette } from '@/components/portfolio/gameboyPalette';
import { TShellStyle, useSettings } from '@/stores/useSettings';

/**
 * 포트폴리오 색은 앱 themeMode를 기준으로 한다.
 * dark → pocket, light → light(또는 dmg 스킨).
 */
export const resolvePortfolioShell = (
  themeMode: PaletteMode,
  shellStyle: TShellStyle,
): TShellStyle => {
  if (themeMode === 'dark') return 'pocket';
  return shellStyle === 'dmg' ? 'dmg' : 'light';
};

export const usePortfolioTheme = () => {
  const { themeMode, shellStyle, pointColor } = useSettings();
  const shell = resolvePortfolioShell(themeMode, shellStyle);
  const gb = getGameBoyPalette(shell, pointColor.hex);
  const cart = CART_SHELL[shell] ?? CART_SHELL.light;

  return {
    themeMode,
    shell,
    gb,
    cart,
    pointColor,
    isDark: themeMode === 'dark',
  };
};
