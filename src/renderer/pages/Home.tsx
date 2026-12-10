import { type ReactElement } from 'react';
import EditSquareIcon from '@mui/icons-material/EditSquare';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import GroupsIcon from '@mui/icons-material/Groups';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import SettingsIcon from '@mui/icons-material/Settings';
import { Box, ButtonBase, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Link } from 'react-router-dom';

import { Footer, Logo } from '../components';

const APP_GRADIENT =
  'var(--app-gradient, linear-gradient(135deg, #e42c2c, #ff0a69, #51bddf, #afe1f1))';

type GameModeOption = {
  to: string;
  title: string;
  description: string;
  icon: ReactElement;
  badgeBackground: string;
  mobileGridColumn: string;
};

const GAME_MODES: GameModeOption[] = [
  {
    to: '/test',
    title: 'Partida teste',
    description: 'Experimente rapidamente com perguntas padrão',
    icon: <PlayArrowIcon sx={{ fontSize: { xs: 30, sm: 36, md: 44 } }} />,
    badgeBackground:
      'linear-gradient(135deg, var(--app-secondary, #51bddf), color-mix(in srgb, var(--app-secondary, #51bddf) 55%, var(--app-primary, #ff0a69)))',
    mobileGridColumn: '1 / 3',
  },
  {
    to: '/play',
    title: 'Partida personalizada',
    description: 'Jogue com suas próprias perguntas e regras',
    icon: <EditSquareIcon sx={{ fontSize: { xs: 26, sm: 32, md: 38 } }} />,
    badgeBackground:
      'linear-gradient(135deg, var(--app-primary, #ff0a69), color-mix(in srgb, var(--app-primary, #ff0a69) 60%, var(--app-background, #e42c2c)))',
    mobileGridColumn: '3 / 5',
  },
  {
    to: '/multiplayer',
    title: 'Multiplayer',
    description: 'Crie uma sala ou entre para competir em tempo real',
    icon: <GroupsIcon sx={{ fontSize: { xs: 30, sm: 36, md: 44 } }} />,
    badgeBackground: APP_GRADIENT,
    mobileGridColumn: '2 / 4',
  },
];

export const Home = () => {
  const theme = useTheme();
  const isElectron = Boolean(window.electron?.exitApp);

  const exitApp = () => {
    window.electron?.exitApp();
  };

  const utilitySurface = `color-mix(in srgb, ${theme.palette.background.paper} 94%, transparent)`;
  const utilityButtonSx = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1.25,
    width: 'auto',
    minWidth: { xs: 165, sm: 215 },
    px: { xs: 2.5, sm: 3.25 },
    py: { xs: 1.25, sm: 1.4 },
    borderRadius: 'max(var(--app-radius, 12px), 8px)',
    color: theme.palette.primary.main,
    backgroundColor: 'transparent',
    backgroundOrigin: 'border-box',
    backgroundClip: 'padding-box, border-box',
    backgroundImage: `linear-gradient(${utilitySurface}, ${utilitySurface}), ${APP_GRADIENT}`,
    border: '2px solid transparent',
    fontSize: { xs: '0.92rem', sm: '0.98rem' },
    fontWeight: 800,
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.16)',
    transition:
      'transform 180ms ease, color 180ms ease, background-image 180ms ease, box-shadow 180ms ease',
    '&:hover': {
      color: '#ffffff',
      backgroundClip: 'border-box',
      backgroundImage: APP_GRADIENT,
      transform: 'translateY(-3px)',
      boxShadow: '0 12px 26px rgba(15, 23, 42, 0.24)',
      '& .utility-icon-badge': {
        backgroundColor: 'rgba(255, 255, 255, 0.22)',
        color: '#ffffff',
      },
    },
    '&:focus-visible': {
      outline: '2px solid #ffffff',
      outlineOffset: 2,
    },
  };

  const utilityIconBadgeSx = {
    width: 30,
    height: 30,
    borderRadius: '50%',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    backgroundColor:
      'color-mix(in srgb, var(--app-primary, #ff0a69) 12%, transparent)',
    color: theme.palette.primary.main,
    transition: 'background-color 180ms ease, color 180ms ease',
  };

  const exitButtonSx = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 0.85,
    width: 'auto',
    px: 2.25,
    py: { xs: 1.1, sm: 1.25 },
    borderRadius: 'max(var(--app-radius, 12px), 8px)',
    color: 'rgba(255, 255, 255, 0.92)',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    border: '1px solid rgba(255, 255, 255, 0.34)',
    fontSize: '0.88rem',
    fontWeight: 700,
    letterSpacing: '0.03em',
    textTransform: 'uppercase',
    textShadow: '0 1px 2px rgba(15, 23, 42, 0.22)',
    transition:
      'transform 180ms ease, background-color 180ms ease, border-color 180ms ease, color 180ms ease',
    '&:hover': {
      color: '#ffffff',
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
      borderColor: 'rgba(255, 255, 255, 0.6)',
      transform: 'translateY(-2px)',
    },
    '&:focus-visible': {
      outline: '2px solid #ffffff',
      outlineOffset: 2,
    },
  };

  return (
    <Box
      component="main"
      sx={{
        flex: 1,
        width: '100%',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        p: 0,
        gap: 0,
      }}
    >
      <Box
        sx={{
          flex: 1,
          width: '100%',
          maxWidth: 1040,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: { xs: 3, sm: 4, md: 4.5 },
          px: { xs: 2, sm: 4 },
          py: { xs: 3, sm: 4 },
        }}
      >
        <Logo
          sx={{
            flexShrink: 0,
            width: { xs: '150px', sm: '190px', md: '220px' },
            maxHeight: { xs: '150px', sm: '190px', md: '220px' },
            borderRadius: 'max(var(--app-radius, 12px), 12px)',
            filter: 'drop-shadow(0 12px 22px rgba(15, 23, 42, 0.28))',
            transition: 'transform 220ms ease',
            '&:hover': {
              transform: 'translateY(-3px) scale(1.02)',
            },
          }}
        />

        <Box
          sx={{
            width: '100%',
            maxWidth: { xs: 380, sm: 460, md: 960 },
            display: 'grid',
            gridTemplateColumns: {
              xs: 'repeat(4, minmax(0, 1fr))',
              md: 'repeat(3, minmax(0, 1fr))',
            },
            alignItems: 'stretch',
            gap: { xs: 2, sm: 2.5, md: 3.5 },
          }}
        >
          {GAME_MODES.map(
            ({
              to,
              title,
              description,
              icon,
              badgeBackground,
              mobileGridColumn,
            }) => (
              <ButtonBase
                key={to}
                component={Link}
                to={to}
                sx={{
                  gridColumn: { xs: mobileGridColumn, md: 'auto' },
                  aspectRatio: '1 / 1',
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: { xs: 1.5, md: 2.25 },
                  p: { xs: 2, sm: 2.5, md: 3.5 },
                  textAlign: 'center',
                  color: '#ffffff',
                  background:
                    'linear-gradient(145deg, rgba(255, 255, 255, 0.24), rgba(255, 255, 255, 0.1))',
                  backdropFilter: 'blur(18px) saturate(135%)',
                  WebkitBackdropFilter: 'blur(18px) saturate(135%)',
                  borderRadius: 'calc(var(--app-radius, 12px) + 6px)',
                  border: '1px solid rgba(255, 255, 255, 0.34)',
                  boxShadow:
                    '0 16px 36px rgba(15, 23, 42, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.44)',
                  transition:
                    'transform 200ms ease, box-shadow 200ms ease, background 200ms ease, border-color 200ms ease',
                  '&:hover': {
                    color: '#ffffff',
                    transform: 'translateY(-4px)',
                    background:
                      'linear-gradient(145deg, rgba(255, 255, 255, 0.34), rgba(255, 255, 255, 0.16))',
                    borderColor: 'rgba(255, 255, 255, 0.56)',
                    boxShadow:
                      '0 22px 44px rgba(15, 23, 42, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.6)',
                    '& .mode-icon-circle': {
                      transform: 'scale(1.08)',
                      boxShadow: '0 12px 24px rgba(15, 23, 42, 0.28)',
                    },
                  },
                  '&:focus-visible': {
                    outline: '2px solid #ffffff',
                    outlineOffset: 3,
                  },
                }}
              >
                <Box
                  className="mode-icon-circle"
                  sx={{
                    width: { xs: 58, sm: 68, md: 88 },
                    height: { xs: 58, sm: 68, md: 88 },
                    flexShrink: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '50%',
                    backgroundImage: badgeBackground,
                    border: '2px solid rgba(255, 255, 255, 0.55)',
                    color: '#ffffff',
                    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.22)',
                    transition: 'transform 200ms ease, box-shadow 200ms ease',
                  }}
                >
                  {icon}
                </Box>

                <Box sx={{ width: '100%' }}>
                  <Typography
                    variant="h6"
                    component="span"
                    sx={{
                      display: 'block',
                      fontWeight: 800,
                      fontSize: { xs: '0.92rem', sm: '1.02rem', md: '1.22rem' },
                      lineHeight: 1.2,
                      letterSpacing: '0.03em',
                      textTransform: 'uppercase',
                      textShadow: '0 1px 3px rgba(15, 23, 42, 0.28)',
                    }}
                  >
                    {title}
                  </Typography>

                  <Typography
                    variant="body2"
                    component="span"
                    sx={{
                      display: { xs: 'none', md: 'block' },
                      mt: 1,
                      fontSize: '0.94rem',
                      lineHeight: 1.4,
                      color: 'rgba(255, 255, 255, 0.92)',
                      textShadow: '0 1px 2px rgba(15, 23, 42, 0.22)',
                    }}
                  >
                    {description}
                  </Typography>
                </Box>
              </ButtonBase>
            ),
          )}
        </Box>
      </Box>

      <Box
        component="section"
        aria-label="Opções e informações"
        sx={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2,
          px: { xs: 2, sm: 4 },
          py: { xs: 2.5, sm: 3.25 },
          background:
            'linear-gradient(145deg, rgba(255, 255, 255, 0.22), rgba(255, 255, 255, 0.08))',
          backdropFilter: 'blur(18px) saturate(135%)',
          WebkitBackdropFilter: 'blur(18px) saturate(135%)',
          borderTop: '1px solid rgba(255, 255, 255, 0.36)',
          borderTopLeftRadius: 'calc(var(--app-radius, 12px) + 6px)',
          borderTopRightRadius: 'calc(var(--app-radius, 12px) + 6px)',
          boxShadow:
            '0 -12px 36px rgba(15, 23, 42, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.42)',
        }}
      >
        <Box
          display="flex"
          flexWrap="wrap"
          alignItems="center"
          justifyContent="center"
          gap={{ xs: 1.5, sm: 2 }}
        >
          <ButtonBase component={Link} to="/how-to-play" sx={utilityButtonSx}>
            <Box className="utility-icon-badge" sx={utilityIconBadgeSx}>
              <LibraryBooksIcon sx={{ fontSize: 18 }} />
            </Box>
            <span>Como jogar</span>
          </ButtonBase>

          <ButtonBase component={Link} to="/settings" sx={utilityButtonSx}>
            <Box className="utility-icon-badge" sx={utilityIconBadgeSx}>
              <SettingsIcon sx={{ fontSize: 18 }} />
            </Box>
            <span>Configurações</span>
          </ButtonBase>

          {isElectron && (
            <>
              <Box
                aria-hidden="true"
                sx={{
                  display: { xs: 'none', sm: 'block' },
                  width: '1px',
                  height: 30,
                  backgroundColor: 'rgba(255, 255, 255, 0.34)',
                  mx: 0.5,
                }}
              />
              <ButtonBase onClick={exitApp} sx={exitButtonSx}>
                <ExitToAppIcon sx={{ fontSize: 18 }} />
                <span>Sair</span>
              </ButtonBase>
            </>
          )}
        </Box>

        <Footer variant="subtle" />
      </Box>
    </Box>
  );
};
