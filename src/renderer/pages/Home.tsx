import { type ReactElement } from 'react';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import EditSquareIcon from '@mui/icons-material/EditSquare';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import GroupsIcon from '@mui/icons-material/Groups';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import SettingsIcon from '@mui/icons-material/Settings';
import { Box, ButtonBase, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { Link } from 'react-router-dom';

import { Footer, Logo, Menu, Title } from '../components';

const APP_GRADIENT =
  'var(--app-gradient, linear-gradient(135deg, #e42c2c, #ff0a69, #51bddf, #afe1f1))';

type GameModeOption = {
  to: string;
  title: string;
  description: string;
  icon: ReactElement;
  featured?: boolean;
};

const GAME_MODES: GameModeOption[] = [
  {
    to: '/test',
    title: 'Partida teste',
    description: 'Experimente rapidamente com perguntas padrão',
    icon: <PlayArrowIcon sx={{ fontSize: 26 }} />,
  },
  {
    to: '/play',
    title: 'Partida personalizada',
    description: 'Jogue com suas próprias perguntas e regras',
    icon: <EditSquareIcon sx={{ fontSize: 24 }} />,
  },
  {
    to: '/multiplayer',
    title: 'Multiplayer',
    description: 'Crie uma sala ou entre para competir em tempo real',
    icon: <GroupsIcon sx={{ fontSize: 26 }} />,
    featured: true,
  },
];

export const Home = () => {
  const theme = useTheme();
  const isElectron = Boolean(window.electron?.exitApp);

  const exitApp = () => {
    window.electron?.exitApp();
  };

  const utilitySurface = `color-mix(in srgb, ${theme.palette.background.paper} 92%, transparent)`;
  const utilityButtonSx = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
    width: 'auto',
    px: 2.25,
    py: 0.95,
    borderRadius: 'var(--app-radius, 12px)',
    color: theme.palette.primary.main,
    backgroundColor: 'transparent',
    backgroundOrigin: 'border-box',
    backgroundClip: 'padding-box, border-box',
    backgroundImage: `linear-gradient(${utilitySurface}, ${utilitySurface}), ${APP_GRADIENT}`,
    border: '2px solid transparent',
    fontSize: '0.9rem',
    fontWeight: 700,
    letterSpacing: '0.03em',
    textTransform: 'uppercase',
    boxShadow: '0 6px 16px rgba(15, 23, 42, 0.12)',
    transition:
      'transform 180ms ease, color 180ms ease, background-image 180ms ease, box-shadow 180ms ease',
    '&:hover': {
      color: '#ffffff',
      backgroundClip: 'border-box',
      backgroundImage: APP_GRADIENT,
      transform: 'translateY(-2px)',
      boxShadow: '0 10px 22px rgba(15, 23, 42, 0.2)',
    },
    '&:focus-visible': {
      outline: '2px solid #ffffff',
      outlineOffset: 2,
    },
  };

  return (
    <main>
      <Menu
        direction="column"
        gap="28px"
        sx={{
          width: 'min(960px, 100%)',
          padding: { xs: '24px 18px', sm: '34px 40px' },
        }}
      >
        <Title>Quiz Show</Title>

        <Box
          display="flex"
          flexDirection={{ xs: 'column', md: 'row' }}
          gap={{ xs: 3, md: 5 }}
          alignItems="center"
          justifyContent="center"
          width="100%"
        >
          <Logo
            sx={{
              flexShrink: 0,
              width: { xs: '156px', sm: '210px', md: '260px' },
              maxHeight: { xs: '156px', sm: '220px', md: '270px' },
              filter: 'drop-shadow(0 10px 18px rgba(15, 23, 42, 0.24))',
              transition: 'transform 220ms ease',
              '&:hover': {
                transform: 'translateY(-3px) scale(1.02)',
              },
            }}
          />

          <Box
            display="flex"
            flexDirection="column"
            gap={1.75}
            width="100%"
            maxWidth={{ xs: '100%', md: 480 }}
          >
            {GAME_MODES.map(({ to, title, description, icon, featured }) => (
              <ButtonBase
                key={to}
                component={Link}
                to={to}
                sx={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 2,
                  px: { xs: 2, sm: 2.5 },
                  py: { xs: 1.6, sm: 2 },
                  textAlign: 'left',
                  borderRadius: 'var(--app-radius, 12px)',
                  transition:
                    'transform 200ms ease, box-shadow 200ms ease, filter 200ms ease, background-image 200ms ease',
                  ...(featured
                    ? {
                        color: '#ffffff',
                        backgroundImage: APP_GRADIENT,
                        border: '1px solid rgba(255, 255, 255, 0.42)',
                        boxShadow:
                          '0 12px 28px rgba(15, 23, 42, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.4)',
                        '&:hover': {
                          color: '#ffffff',
                          transform: 'translateY(-3px)',
                          filter: 'brightness(1.04)',
                          boxShadow:
                            '0 16px 34px rgba(15, 23, 42, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.5)',
                          '& .mode-chevron': {
                            transform: 'translateX(4px)',
                          },
                        },
                      }
                    : {
                        color: theme.palette.primary.main,
                        backgroundColor: 'transparent',
                        backgroundOrigin: 'border-box',
                        backgroundClip: 'padding-box, border-box',
                        backgroundImage: `linear-gradient(${theme.palette.background.paper}, ${theme.palette.background.paper}), ${APP_GRADIENT}`,
                        border: '3px solid transparent',
                        boxShadow: '0 8px 22px rgba(15, 23, 42, 0.14)',
                        '&:hover': {
                          color: '#ffffff',
                          backgroundClip: 'border-box',
                          backgroundImage: APP_GRADIENT,
                          transform: 'translateY(-3px)',
                          boxShadow: '0 14px 30px rgba(15, 23, 42, 0.22)',
                          '& .mode-icon-badge': {
                            backgroundColor: 'rgba(255, 255, 255, 0.22)',
                            borderColor: 'rgba(255, 255, 255, 0.35)',
                            color: '#ffffff',
                          },
                          '& .mode-desc': {
                            color: 'rgba(255, 255, 255, 0.92)',
                          },
                          '& .mode-chevron': {
                            color: '#ffffff',
                            transform: 'translateX(4px)',
                          },
                        },
                      }),
                  '&:focus-visible': {
                    outline: '2px solid #ffffff',
                    outlineOffset: 3,
                  },
                }}
              >
                <Box
                  display="flex"
                  alignItems="center"
                  gap={{ xs: 1.5, sm: 2 }}
                  minWidth={0}
                >
                  <Box
                    className="mode-icon-badge"
                    sx={{
                      width: 46,
                      height: 46,
                      flexShrink: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: 'calc(var(--app-radius, 12px) * 0.75)',
                      transition:
                        'background-color 200ms ease, border-color 200ms ease, color 200ms ease',
                      ...(featured
                        ? {
                            backgroundColor: 'rgba(255, 255, 255, 0.22)',
                            border: '1px solid rgba(255, 255, 255, 0.36)',
                            color: '#ffffff',
                          }
                        : {
                            backgroundColor:
                              'color-mix(in srgb, var(--app-primary, #ff0a69) 12%, transparent)',
                            border:
                              '1px solid color-mix(in srgb, var(--app-primary, #ff0a69) 24%, transparent)',
                            color: theme.palette.primary.main,
                          }),
                    }}
                  >
                    {icon}
                  </Box>

                  <Box minWidth={0}>
                    <Typography
                      variant="h6"
                      component="span"
                      sx={{
                        display: 'block',
                        fontWeight: 800,
                        fontSize: { xs: '1.02rem', sm: '1.15rem' },
                        lineHeight: 1.2,
                        letterSpacing: '0.03em',
                        textTransform: 'uppercase',
                      }}
                    >
                      {title}
                    </Typography>
                    <Typography
                      className="mode-desc"
                      variant="body2"
                      component="span"
                      sx={{
                        display: 'block',
                        mt: 0.35,
                        fontSize: { xs: '0.82rem', sm: '0.88rem' },
                        lineHeight: 1.35,
                        color: featured
                          ? 'rgba(255, 255, 255, 0.92)'
                          : theme.palette.text.primary,
                        opacity: featured ? 1 : 0.78,
                        transition: 'color 200ms ease',
                      }}
                    >
                      {description}
                    </Typography>
                  </Box>
                </Box>

                <ChevronRightIcon
                  className="mode-chevron"
                  sx={{
                    flexShrink: 0,
                    fontSize: 26,
                    color: featured
                      ? 'rgba(255, 255, 255, 0.9)'
                      : theme.palette.primary.main,
                    transition: 'transform 200ms ease, color 200ms ease',
                  }}
                />
              </ButtonBase>
            ))}
          </Box>
        </Box>

        <Box
          width="100%"
          display="flex"
          flexDirection="column"
          alignItems="center"
          gap={2}
          pt={2.5}
          sx={{
            borderTop: '1px solid rgba(255, 255, 255, 0.26)',
          }}
        >
          <Box
            display="flex"
            flexWrap="wrap"
            alignItems="center"
            justifyContent="center"
            gap={1.5}
          >
            <ButtonBase component={Link} to="/how-to-play" sx={utilityButtonSx}>
              <LibraryBooksIcon sx={{ fontSize: 19 }} />
              <span>Como jogar</span>
            </ButtonBase>

            <ButtonBase component={Link} to="/settings" sx={utilityButtonSx}>
              <SettingsIcon sx={{ fontSize: 19 }} />
              <span>Configurações</span>
            </ButtonBase>

            {isElectron && (
              <ButtonBase onClick={exitApp} sx={utilityButtonSx}>
                <ExitToAppIcon sx={{ fontSize: 19 }} />
                <span>Sair</span>
              </ButtonBase>
            )}
          </Box>

          <Footer variant="subtle" />
        </Box>
      </Menu>
    </main>
  );
};
