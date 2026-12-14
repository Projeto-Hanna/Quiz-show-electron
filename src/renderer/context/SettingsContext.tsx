import { alpha, createTheme, GlobalStyles, ThemeProvider } from '@mui/material';
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  buildThemeGradient,
  DEFAULT_THEME,
  SettingsContext,
  type Settings,
  type SettingsContextValue,
  type ThemeSettings,
} from './internalSettingsContext';

const DEFAULT_SETTINGS: Settings = {
  timePerQuestionInSeconds: 30,
  unansweredQuestionBehavior: 'next-question',
  multiplayerAllAnsweredBehavior: 'wait-timer',
  theme: DEFAULT_THEME,
};

const STORAGE_KEY = 'quiz-show-settings';
const isColor = (value: unknown): value is string =>
  typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value);
const isLogoDataUrl = (value: unknown): value is string =>
  typeof value === 'string' &&
  value.length <= 2_500_000 &&
  /^data:image\/(png|jpeg|webp|gif);base64,/.test(value);

const readSettings = (): Settings => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;

    const parsed = JSON.parse(raw) as Partial<Settings>;
    const storedTheme = parsed.theme as Partial<ThemeSettings> | undefined;

    return {
      timePerQuestionInSeconds:
        typeof parsed.timePerQuestionInSeconds === 'number' &&
        Number.isFinite(parsed.timePerQuestionInSeconds)
          ? parsed.timePerQuestionInSeconds
          : DEFAULT_SETTINGS.timePerQuestionInSeconds,
      unansweredQuestionBehavior:
        parsed.unansweredQuestionBehavior === 'victory-screen'
          ? 'victory-screen'
          : DEFAULT_SETTINGS.unansweredQuestionBehavior,
      multiplayerAllAnsweredBehavior:
        parsed.multiplayerAllAnsweredBehavior === 'next-question'
          ? 'next-question'
          : DEFAULT_SETTINGS.multiplayerAllAnsweredBehavior,
      theme: {
        primaryColor: isColor(storedTheme?.primaryColor)
          ? storedTheme.primaryColor
          : DEFAULT_THEME.primaryColor,
        secondaryColor: isColor(storedTheme?.secondaryColor)
          ? storedTheme.secondaryColor
          : DEFAULT_THEME.secondaryColor,
        backgroundColor: isColor(storedTheme?.backgroundColor)
          ? storedTheme.backgroundColor
          : DEFAULT_THEME.backgroundColor,
        surfaceColor: isColor(storedTheme?.surfaceColor)
          ? storedTheme.surfaceColor
          : DEFAULT_THEME.surfaceColor,
        borderColor: isColor(storedTheme?.borderColor)
          ? storedTheme.borderColor
          : DEFAULT_THEME.borderColor,
        textColor: isColor(storedTheme?.textColor)
          ? storedTheme.textColor
          : DEFAULT_THEME.textColor,
        borderRadius:
          typeof storedTheme?.borderRadius === 'number' &&
          Number.isFinite(storedTheme.borderRadius)
            ? Math.min(32, Math.max(0, storedTheme.borderRadius))
            : DEFAULT_THEME.borderRadius,
        logoDataUrl: isLogoDataUrl(storedTheme?.logoDataUrl)
          ? storedTheme.logoDataUrl
          : null,
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
};

type Props = {
  children: ReactNode;
};

export const SettingsProvider = ({ children }: Props) => {
  const [settings, setSettings] = useState<Settings>(readSettings);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {}
  }, [settings]);

  const updateSettings = useCallback((partial: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const value = useMemo<SettingsContextValue>(
    () => ({ settings, updateSettings }),
    [settings, updateSettings],
  );

  const theme = useMemo(
    () =>
      createTheme({
        shape: { borderRadius: settings.theme.borderRadius },
        palette: {
          primary: { main: settings.theme.primaryColor },
          secondary: { main: settings.theme.secondaryColor },
          background: {
            default: settings.theme.backgroundColor,
            paper: settings.theme.surfaceColor,
          },
          text: {
            primary: settings.theme.textColor,
            secondary: alpha(settings.theme.textColor, 0.72),
            disabled: alpha(settings.theme.textColor, 0.45),
          },
          divider: settings.theme.borderColor,
        },
        components: {
          MuiTableContainer: {
            styleOverrides: {
              root: {
                borderRadius: `${settings.theme.borderRadius}px`,
                border: `1px solid color-mix(in srgb, ${settings.theme.borderColor} 70%, transparent)`,
                backgroundColor: settings.theme.surfaceColor,
              },
            },
          },
          MuiTableCell: {
            styleOverrides: {
              head: {
                backgroundColor: `color-mix(in srgb, ${settings.theme.primaryColor} 8%, ${settings.theme.surfaceColor})`,
                color: alpha(settings.theme.textColor, 0.78),
                fontSize: '0.75rem',
                fontWeight: 700,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                borderBottom: `2px solid color-mix(in srgb, ${settings.theme.primaryColor} 22%, ${settings.theme.borderColor})`,
                paddingTop: 12,
                paddingBottom: 12,
                whiteSpace: 'nowrap',
              },
              stickyHeader: {
                backgroundColor: `color-mix(in srgb, ${settings.theme.primaryColor} 8%, ${settings.theme.surfaceColor})`,
              },
              body: {
                color: settings.theme.textColor,
                borderBottom: `1px solid color-mix(in srgb, ${settings.theme.borderColor} 45%, transparent)`,
                fontVariantNumeric: 'tabular-nums',
              },
            },
          },
          MuiTableRow: {
            styleOverrides: {
              root: {
                transition: 'background-color 140ms ease',
                '&:last-of-type td': {
                  borderBottom: 'none',
                },
                '&.MuiTableRow-hover:hover': {
                  backgroundColor: `color-mix(in srgb, ${settings.theme.primaryColor} 5%, transparent)`,
                },
              },
            },
          },
        },
      }),
    [settings.theme],
  );

  const themeGradient = useMemo(
    () => buildThemeGradient(settings.theme),
    [settings.theme],
  );

  return (
    <SettingsContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <GlobalStyles
          styles={{
            ':root': {
              '--app-background': settings.theme.backgroundColor,
              '--app-primary': settings.theme.primaryColor,
              '--app-secondary': settings.theme.secondaryColor,
              '--app-surface': settings.theme.surfaceColor,
              '--app-border': settings.theme.borderColor,
              '--app-text': settings.theme.textColor,
              '--app-radius': `${settings.theme.borderRadius}px`,
              '--app-gradient': themeGradient,
            },
            '.MuiPaper-root, .MuiButton-root, .MuiChip-root, .MuiOutlinedInput-root, .MuiAccordion-root, .MuiAccordionSummary-root, .glass':
              {
                borderRadius: `${settings.theme.borderRadius}px !important`,
              },
            body: {
              background: themeGradient,
              color: settings.theme.textColor,
            },
            '#root': { minHeight: '100vh' },
          }}
        />
        {children}
      </ThemeProvider>
    </SettingsContext.Provider>
  );
};
