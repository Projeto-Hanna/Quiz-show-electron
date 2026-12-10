import { createContext } from 'react';

export type ThemeSettings = {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  surfaceColor: string;
  borderColor: string;
  textColor: string;
  borderRadius: number;
  logoDataUrl: string | null;
};

export const DEFAULT_THEME: ThemeSettings = {
  primaryColor: '#ff0a69',
  secondaryColor: '#51bddf',
  backgroundColor: '#e42c2c',
  surfaceColor: '#ffffff',
  borderColor: '#d0d0d0',
  textColor: '#212121',
  borderRadius: 12,
  logoDataUrl: null,
};

export const buildThemeGradient = ({
  backgroundColor,
  primaryColor,
  secondaryColor,
}: Pick<
  ThemeSettings,
  'backgroundColor' | 'primaryColor' | 'secondaryColor'
>): string => {
  const secondaryLight =
    secondaryColor.toLowerCase() === DEFAULT_THEME.secondaryColor
      ? '#afe1f1'
      : `color-mix(in srgb, ${secondaryColor} 46%, #ffffff)`;

  return `linear-gradient(135deg, ${backgroundColor}, ${primaryColor}, ${secondaryColor}, ${secondaryLight})`;
};

export type Settings = {
  timePerQuestionInSeconds: number;
  unansweredQuestionBehavior: 'next-question' | 'victory-screen';
  multiplayerAllAnsweredBehavior: 'next-question' | 'wait-timer';
  theme: ThemeSettings;
};

export type SettingsContextValue = {
  settings: Settings;
  updateSettings: (partial: Partial<Settings>) => void;
};

export const SettingsContext = createContext<SettingsContextValue | undefined>(
  undefined,
);
