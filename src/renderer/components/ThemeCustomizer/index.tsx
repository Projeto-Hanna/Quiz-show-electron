import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  Box,
  Button as MUIButton,
  Grid,
  IconButton,
  Paper,
  Slider,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Trash2 } from 'lucide-react';

import {
  DEFAULT_THEME,
  type ThemeSettings,
} from '../../context/internalSettingsContext';
import { useSettings } from '../../context/useSettings';
import { Subtitle } from '../Subtitle';
import { Text } from '../Text';

const colorOptions = [
  { key: 'primaryColor', label: 'Cor principal / botões' },
  { key: 'secondaryColor', label: 'Cor de destaque' },
  { key: 'backgroundColor', label: 'Cor de fundo' },
  { key: 'surfaceColor', label: 'Cor dos cartões' },
  { key: 'borderColor', label: 'Cor de bordas' },
  { key: 'textColor', label: 'Cor do texto' },
] as const;

type ColorKey = (typeof colorOptions)[number]['key'];
type SavedTheme = { id: string; name: string; theme: ThemeSettings };

const SAVED_THEMES_KEY = 'quiz-show-saved-themes';
const MAX_SAVED_THEMES = 3;

const isThemeSettings = (value: unknown): value is ThemeSettings => {
  if (!value || typeof value !== 'object') return false;

  const theme = value as Partial<ThemeSettings>;
  const isColor = (color: unknown) =>
    typeof color === 'string' && /^#[0-9a-fA-F]{6}$/.test(color);

  return (
    isColor(theme.primaryColor) &&
    isColor(theme.secondaryColor) &&
    isColor(theme.backgroundColor) &&
    isColor(theme.surfaceColor) &&
    isColor(theme.borderColor) &&
    isColor(theme.textColor) &&
    typeof theme.borderRadius === 'number' &&
    theme.borderRadius >= 0 &&
    theme.borderRadius <= 32 &&
    (theme.logoDataUrl === null ||
      (typeof theme.logoDataUrl === 'string' &&
        theme.logoDataUrl.length <= 2_500_000 &&
        theme.logoDataUrl.startsWith('data:image/')))
  );
};

const readSavedThemes = (): SavedTheme[] => {
  try {
    const raw = window.localStorage.getItem(SAVED_THEMES_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(
        (item): item is SavedTheme =>
          typeof item?.id === 'string' &&
          typeof item?.name === 'string' &&
          Boolean(item?.theme) &&
          typeof item.theme === 'object',
      )
      .map((item) => ({
        ...item,
        theme: {
          ...item.theme,
          borderColor:
            typeof item.theme.borderColor === 'string'
              ? item.theme.borderColor
              : DEFAULT_THEME.borderColor,
          borderRadius:
            typeof item.theme.borderRadius === 'number'
              ? item.theme.borderRadius
              : DEFAULT_THEME.borderRadius,
        },
      }))
      .filter((item) => isThemeSettings(item.theme))
      .slice(0, MAX_SAVED_THEMES);
  } catch {
    return [];
  }
};

export const ThemeCustomizer = () => {
  const { settings, updateSettings } = useSettings();
  const fileInput = useRef<HTMLInputElement>(null);
  const [logoError, setLogoError] = useState('');
  const [themeName, setThemeName] = useState('');
  const [saveError, setSaveError] = useState('');
  const [savedThemes, setSavedThemes] = useState<SavedTheme[]>(readSavedThemes);
  const { theme: appliedTheme } = settings;
  const [theme, setTheme] = useState(appliedTheme);

  useEffect(() => {
    if (theme === appliedTheme) return;

    const timeout = window.setTimeout(() => {
      updateSettings({ theme });
    }, 250);

    return () => window.clearTimeout(timeout);
  }, [theme, appliedTheme, updateSettings]);

  const handleColorChange = (key: ColorKey, value: string) => {
    setTheme((current) => ({ ...current, [key]: value }));
  };

  const handleLogoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (
      !['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(
        file.type,
      )
    ) {
      setLogoError('Use uma imagem PNG, JPG, WEBP ou GIF.');
      event.target.value = '';
      return;
    }
    if (file.size > 1_800_000) {
      setLogoError('A imagem deve ter no máximo 1,8 MB.');
      event.target.value = '';
      return;
    }

    event.target.value = '';

    const reader = new FileReader();
    reader.onload = () => {
      const logoDataUrl = reader.result;
      if (typeof logoDataUrl === 'string') {
        setTheme((current) => ({ ...current, logoDataUrl }));
        setLogoError('');
      }
    };
    reader.onerror = () => setLogoError('Não foi possível carregar a imagem.');
    reader.readAsDataURL(file);
  };

  const resetTheme = () => {
    setTheme(DEFAULT_THEME);
    setLogoError('');
    if (fileInput.current) fileInput.current.value = '';
  };

  const saveCurrentTheme = () => {
    const name = themeName.trim();
    if (!name || savedThemes.length >= MAX_SAVED_THEMES) return;

    const next = [
      ...savedThemes,
      {
        id: `${Date.now()}-${Math.random()}`,
        name,
        theme: { ...theme },
      },
    ];

    try {
      window.localStorage.setItem(SAVED_THEMES_KEY, JSON.stringify(next));
      setSavedThemes(next);
      setThemeName('');
      setSaveError('');
    } catch {
      setSaveError(
        'Não foi possível salvar. O armazenamento local pode estar cheio.',
      );
    }
  };

  const deleteSavedTheme = (id: string) => {
    const next = savedThemes.filter((savedTheme) => savedTheme.id !== id);

    try {
      window.localStorage.setItem(SAVED_THEMES_KEY, JSON.stringify(next));
      setSavedThemes(next);
      setSaveError('');
    } catch {
      setSaveError('Não foi possível atualizar os temas salvos.');
    }
  };

  const updateSavedTheme = (id: string) => {
    const next = savedThemes.map((savedTheme) =>
      savedTheme.id === id
        ? { ...savedTheme, theme: { ...theme } }
        : savedTheme,
    );

    try {
      window.localStorage.setItem(SAVED_THEMES_KEY, JSON.stringify(next));
      setSavedThemes(next);
      setSaveError('');
    } catch {
      setSaveError('Não foi possível atualizar os temas salvos.');
    }
  };

  return (
    <Paper
      elevation={0}
      variant="outlined"
      sx={{ p: { xs: 2, sm: 3 }, borderColor: 'rgba(0,0,0,0.1)' }}
    >
      <Stack spacing={2}>
        <Box>
          <Subtitle>Personalizar tema</Subtitle>
          <Text variant="body1" color="text.secondary">
            Ajuste as cores para combinar com o evento e escolha a logo exibida
            na tela inicial.
          </Text>
        </Box>

        <Grid container spacing={2}>
          {colorOptions.map(({ key, label }) => (
            <Grid key={key} size={{ xs: 12, sm: 6 }}>
              <Paper
                variant="outlined"
                sx={{ p: 1.5, height: '100%', borderColor: 'divider' }}
              >
                <Stack spacing={1.25}>
                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="baseline"
                    justifyContent="space-between"
                  >
                    <Typography variant="body2" fontWeight="bold">
                      {label}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ fontFamily: 'monospace', flexShrink: 0 }}
                    >
                      {theme[key].toUpperCase()}
                    </Typography>
                  </Stack>
                  <Box
                    component="label"
                    sx={{
                      display: 'block',
                      position: 'relative',
                      height: 44,
                      overflow: 'hidden',
                      borderRadius: `${theme.borderRadius}px`,
                      border: '1px solid rgba(0,0,0,0.18)',
                      backgroundColor: theme[key],
                      cursor: 'pointer',
                      transition: 'filter 120ms ease, outline-color 120ms ease',
                      '&:hover': { filter: 'brightness(0.94)' },
                      '&:focus-within': {
                        outline: '2px solid',
                        outlineColor: 'primary.main',
                        outlineOffset: 2,
                      },
                    }}
                  >
                    <input
                      aria-label={`Alterar ${label}`}
                      title={`Alterar ${label}`}
                      type="color"
                      value={theme[key]}
                      onChange={(event) =>
                        handleColorChange(key, event.target.value)
                      }
                      style={{
                        position: 'absolute',
                        inset: 0,
                        width: '100%',
                        height: '100%',
                        opacity: 0,
                        cursor: 'pointer',
                      }}
                    />
                  </Box>
                </Stack>
              </Paper>
            </Grid>
          ))}
        </Grid>

        <Box>
          <Stack direction="row" justifyContent="space-between" spacing={2}>
            <Typography variant="body2" fontWeight="bold">
              Arredondamento dos componentes
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {theme.borderRadius}px
            </Typography>
          </Stack>
          <Slider
            aria-label="Arredondamento dos componentes"
            value={theme.borderRadius}
            min={0}
            max={32}
            step={2}
            valueLabelDisplay="auto"
            onChange={(_, value) => {
              if (typeof value === 'number') {
                setTheme((current) => ({ ...current, borderRadius: value }));
              }
            }}
          />
        </Box>

        <Box
          aria-label="Prévia do tema"
          sx={{
            p: { xs: 1.5, sm: 2 },
            borderRadius: `${theme.borderRadius}px`,
            background: `linear-gradient(135deg, ${theme.backgroundColor}, ${theme.secondaryColor})`,
          }}
        >
          <Typography
            variant="subtitle2"
            fontWeight="bold"
            color="white"
            sx={{ mb: 1.5 }}
          >
            Prévia
          </Typography>
          <Paper
            elevation={2}
            sx={{
              p: 2,
              color: theme.textColor,
              backgroundColor: theme.surfaceColor,
              border: `1px solid ${theme.borderColor}`,
            }}
          >
            <Stack spacing={1.5}>
              <Box>
                <Typography variant="h6" fontWeight="bold">
                  Pergunta de exemplo
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  Qual cor representa melhor o seu evento?
                </Typography>
              </Box>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <MUIButton
                  variant="contained"
                  sx={{
                    backgroundColor: theme.primaryColor,
                    '&:hover': { backgroundColor: theme.secondaryColor },
                  }}
                >
                  Resposta selecionada
                </MUIButton>
                <MUIButton
                  variant="outlined"
                  sx={{
                    color: theme.primaryColor,
                    borderColor: theme.primaryColor,
                  }}
                >
                  Outra resposta
                </MUIButton>
              </Stack>
            </Stack>
          </Paper>
        </Box>

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          alignItems={{ xs: 'stretch', sm: 'center' }}
        >
          <Box
            component="img"
            src={theme.logoDataUrl || '/logo.png'}
            alt="Prévia da logo"
            sx={{
              width: 110,
              height: 72,
              objectFit: 'contain',
              bgcolor: 'rgba(0,0,0,0.04)',
              borderRadius: `${theme.borderRadius}px`,
              p: 1,
            }}
          />
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <input
              ref={fileInput}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleLogoChange}
              hidden
            />
            <MUIButton
              variant="outlined"
              onClick={() => fileInput.current?.click()}
            >
              Escolher logo
            </MUIButton>
            {theme.logoDataUrl && (
              <MUIButton
                variant="text"
                onClick={() =>
                  updateSettings({ theme: { ...theme, logoDataUrl: null } })
                }
              >
                Usar logo padrão
              </MUIButton>
            )}
          </Stack>
        </Stack>
        {logoError && (
          <Typography role="alert" variant="body2" color="error">
            {logoError}
          </Typography>
        )}

        <Box>
          <MUIButton variant="text" onClick={resetTheme}>
            Restaurar tema padrão
          </MUIButton>
        </Box>

        <Stack spacing={1.5}>
          <Typography variant="h6" fontWeight="bold">
            Temas salvos ({savedThemes.length}/{MAX_SAVED_THEMES})
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
            <TextField
              label="Nome do tema atual"
              value={themeName}
              onChange={(event) => setThemeName(event.target.value)}
              inputProps={{ maxLength: 40 }}
              size="small"
              fullWidth
              disabled={savedThemes.length >= MAX_SAVED_THEMES}
            />
            <MUIButton
              variant="contained"
              onClick={saveCurrentTheme}
              disabled={
                !themeName.trim() || savedThemes.length >= MAX_SAVED_THEMES
              }
              sx={{ whiteSpace: 'nowrap' }}
            >
              Salvar tema
            </MUIButton>
          </Stack>
          {savedThemes.length >= MAX_SAVED_THEMES && (
            <Typography variant="body2" color="text.secondary">
              Limite atingido. Remova um tema salvo para adicionar outro.
            </Typography>
          )}
          {savedThemes.map((savedTheme) => (
            <Paper
              key={savedTheme.id}
              variant="outlined"
              sx={{ p: 1, px: 1.5 }}
            >
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                justifyContent="space-between"
              >
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  minWidth={0}
                >
                  <Box
                    aria-hidden="true"
                    sx={{
                      width: 28,
                      height: 28,
                      flexShrink: 0,
                      borderRadius: '50%',
                      background: `linear-gradient(135deg, ${savedTheme.theme.primaryColor}, ${savedTheme.theme.secondaryColor})`,
                    }}
                  />
                  <Typography variant="body1" fontWeight="medium" noWrap>
                    {savedTheme.name}
                  </Typography>
                </Stack>
                <Stack direction="row" spacing={0.5} flexShrink={0}>
                  <MUIButton
                    size="small"
                    onClick={() => {
                      setTheme(savedTheme.theme);
                      updateSettings({ theme: savedTheme.theme });
                    }}
                  >
                    Aplicar
                  </MUIButton>
                  <MUIButton
                    size="small"
                    onClick={() => updateSavedTheme(savedTheme.id)}
                  >
                    Atualizar
                  </MUIButton>
                  <IconButton
                    size="small"
                    aria-label={`Remover tema ${savedTheme.name}`}
                    onClick={() => deleteSavedTheme(savedTheme.id)}
                  >
                    <Trash2 size={18} />
                  </IconButton>
                </Stack>
              </Stack>
            </Paper>
          ))}
          {saveError && (
            <Typography role="alert" variant="body2" color="error">
              {saveError}
            </Typography>
          )}
        </Stack>
      </Stack>
    </Paper>
  );
};
