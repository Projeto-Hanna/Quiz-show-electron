import { type ReactElement } from 'react';
import { Link } from 'react-router-dom';
import GroupsIcon from '@mui/icons-material/Groups';
import LoginIcon from '@mui/icons-material/Login';
import { Box, ButtonBase, Stack, Typography } from '@mui/material';
import { ArrowLeft } from 'lucide-react';

import { Logo, PageShell, ServerStatusBadge, Title } from '../../components';
import {
  CARD_RADIUS,
  ghostActionSx,
  glassSurfaceSx,
  PRIMARY_BADGE_GRADIENT,
  SECONDARY_BADGE_GRADIENT,
} from '../../utils/glassStyles';

type MultiplayerOption = {
  to: string;
  title: string;
  description: string;
  icon: ReactElement;
  badgeBackground: string;
};

const MULTIPLAYER_OPTIONS: MultiplayerOption[] = [
  {
    to: '/multiplayer/host/create',
    title: 'Criar Sala (Host)',
    description: 'Configure as perguntas, gere o código e apresente o quiz',
    icon: <GroupsIcon sx={{ fontSize: { xs: 32, sm: 38, md: 44 } }} />,
    badgeBackground: PRIMARY_BADGE_GRADIENT,
  },
  {
    to: '/multiplayer/join',
    title: 'Entrar em Sala',
    description: 'Digite o código da sala para competir com outros jogadores',
    icon: <LoginIcon sx={{ fontSize: { xs: 30, sm: 36, md: 42 } }} />,
    badgeBackground: SECONDARY_BADGE_GRADIENT,
  },
];

export const MultiplayerMenu = () => {
  return (
    <PageShell
      showFooter
      maxWidth={960}
      bottomActions={
        <ButtonBase component={Link} to="/" sx={ghostActionSx}>
          <ArrowLeft size={18} />
          <span>Voltar ao Menu</span>
        </ButtonBase>
      }
    >
      <Stack spacing={2} alignItems="center">
        <Logo
          sx={{
            flexShrink: 0,
            width: { xs: '120px', sm: '150px', md: '170px' },
            maxHeight: { xs: '120px', sm: '150px', md: '170px' },
            borderRadius: 'max(var(--app-radius, 12px), 12px)',
            filter: 'drop-shadow(0 12px 22px rgba(15, 23, 42, 0.28))',
          }}
        />
        <Title variant="h2">Multiplayer Online</Title>
        <ServerStatusBadge />
      </Stack>

      <Box
        sx={{
          width: '100%',
          maxWidth: { xs: 400, sm: 680 },
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2, minmax(0, 1fr))',
          },
          alignItems: 'stretch',
          gap: { xs: 2, sm: 3, md: 3.5 },
        }}
      >
        {MULTIPLAYER_OPTIONS.map(
          ({ to, title, description, icon, badgeBackground }) => (
            <ButtonBase
              key={to}
              component={Link}
              to={to}
              sx={{
                ...glassSurfaceSx,
                aspectRatio: '1 / 1',
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: { xs: 1.5, md: 2.25 },
                p: { xs: 2, sm: 3, md: 3.5 },
                textAlign: 'center',
                borderRadius: CARD_RADIUS,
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
                  width: { xs: 58, sm: 72, md: 88 },
                  height: { xs: 58, sm: 72, md: 88 },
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
                    fontSize: { xs: '0.92rem', sm: '1.08rem', md: '1.22rem' },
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
                    display: { xs: 'none', sm: 'block' },
                    mt: 1,
                    fontSize: '0.92rem',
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
    </PageShell>
  );
};
