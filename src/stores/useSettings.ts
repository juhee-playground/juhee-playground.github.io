import { IColor } from 'react-color-palette';

import { PaletteMode } from '@mui/material';
import { create } from 'zustand';

/** 포트폴리오 게임보이 셸 스타일. pocket = 다크, dmg/light = 라이트 계열. */
export type TShellStyle = 'dmg' | 'light' | 'pocket';

interface ISettingsStore {
  themeMode: PaletteMode;
  shellStyle: TShellStyle;
  isPrintMode: boolean;
  pointColor: IColor;
  showSideProjects: boolean;
  isContactVisible: boolean;
  showPrintPhoto: boolean;
  showContribution: boolean;

  toggleThemeMode: () => void;
  setThemeMode: (mode: PaletteMode) => void;
  setShellStyle: (style: TShellStyle) => void;
  togglePrintMode: () => void;
  setPrintMode: (enabled: boolean) => void;
  setPointColor: (color: IColor) => void;
  toggleSideProjects: () => void;
  toggleContactVisible: () => void;
  togglePrintPhoto: () => void;
  setPrintPhoto: (enabled: boolean) => void;
  toggleContribution: () => void;
}

const defaultColor: IColor = {
  hex: '#3b9eff',
  rgb: { r: 59, g: 158, b: 255, a: 1 },
  hsv: { h: 210, s: 77, v: 100, a: 1 },
};

const shellForTheme = (mode: PaletteMode, current: TShellStyle): TShellStyle => {
  if (mode === 'dark') return 'pocket';
  return current === 'dmg' ? 'dmg' : 'light';
};

export const useSettings = create<ISettingsStore>(set => ({
  themeMode: 'light',
  shellStyle: 'light',
  isPrintMode: false,
  pointColor: defaultColor,
  showSideProjects: false,
  isContactVisible: false,
  showPrintPhoto: false,
  showContribution: false,

  toggleThemeMode: () =>
    set(state => {
      const themeMode = state.themeMode === 'light' ? 'dark' : 'light';
      return { themeMode, shellStyle: shellForTheme(themeMode, state.shellStyle) };
    }),
  setThemeMode: mode =>
    set(state => ({
      themeMode: mode,
      shellStyle: shellForTheme(mode, state.shellStyle),
    })),
  // 셸 스타일 변경 시 themeMode도 동기화 (pocket=dark, dmg/light=light)
  setShellStyle: style =>
    set({ shellStyle: style, themeMode: style === 'pocket' ? 'dark' : 'light' }),
  togglePrintMode: () => set(state => ({ isPrintMode: !state.isPrintMode })),
  setPrintMode: enabled => set({ isPrintMode: enabled }),
  setPointColor: color => set({ pointColor: color }),
  toggleSideProjects: () => set(state => ({ showSideProjects: !state.showSideProjects })),
  toggleContactVisible: () => set(state => ({ isContactVisible: !state.isContactVisible })),
  togglePrintPhoto: () => set(state => ({ showPrintPhoto: !state.showPrintPhoto })),
  setPrintPhoto: enabled => set({ showPrintPhoto: enabled }),
  toggleContribution: () => set(state => ({ showContribution: !state.showContribution })),
}));
