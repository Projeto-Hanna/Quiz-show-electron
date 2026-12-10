import { type ReactElement, useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, ButtonBase, Chip, Paper, Stack, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import {
  ArrowLeft,
  Clock,
  FileJson,
  Gamepad2,
  Play,
  Settings,
  Sliders,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import GroupsIcon from '@mui/icons-material/Groups';

import { PageShell, Subtitle, Title } from '../components';
import {
  APP_GRADIENT,
  CARD_RADIUS,
  getActionIconBadgeSx,
  getPrimaryActionSx,
  ghostActionSx,
  glassSurfaceSx,
  PRIMARY_BADGE_GRADIENT,
  SAFE_RADIUS,
  SECONDARY_BADGE_GRADIENT,
} from '../utils/glassStyles';

type GuideTab = 'local' | 'multiplayer' | 'setup';

const TABS: { id: GuideTab; label: string; icon: ReactElement }[] = [
  { id: 'local', label: 'Modo Local', icon: <Gamepad2 size={18} /> },
  {
    id: 'multiplayer',
    label: 'Multiplayer',
    icon: <GroupsIcon sx={{ fontSize: 19 }} />,
  },
  { id: 'setup', label: 'Criar e Configurar', icon: <Sliders size={18} /> },
];

const SectionBadge = ({
  icon,
  gradient,
}: {
  icon: ReactElement;
  gradient: string;
}) => (
  <Box
    sx={{
      width: 44,
      height: 44,
      flexShrink: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: '50%',
      backgroundImage: gradient,
      border: '2px solid rgba(255, 255, 255, 0.5)',
      color: '#ffffff',
      boxShadow: '0 6px 14px rgba(15, 23, 42, 0.16)',
    }}
  >
    {icon}
  </Box>
);

export const HowToPlay = () => {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState<GuideTab>('local');

  return (
    <PageShell
      stickyBottomBar
      maxWidth={920}
      bottomActions={
        <>
          <ButtonBase component={Link} to="/" sx={ghostActionSx}>
            <ArrowLeft size={18} />
            <span>Voltar</span>
          </ButtonBase>

          <ButtonBase
            component={Link}
            to="/test"
            sx={getPrimaryActionSx(theme)}
          >
            <Box className="action-icon-badge" sx={getActionIconBadgeSx(theme)}>
              <Play size={17} />
            </Box>
            <span>Jogar Partida Teste</span>
          </ButtonBase>
        </>
      }
    >
      <Stack spacing={1} alignItems="center" textAlign="center">
        <Title variant="h2">Como Jogar</Title>
        <Typography
          variant="body1"
          sx={{
            color: 'rgba(255, 255, 255, 0.92)',
            fontWeight: 500,
            maxWidth: 620,
            textShadow: '0 1px 2px rgba(15, 23, 42, 0.22)',
          }}
        >
          Entenda rapidamente as regras de cada modo e como preparar suas
          próprias perguntas.
        </Typography>
      </Stack>

      <Box
        role="tablist"
        aria-label="Seções do guia"
        sx={{
          ...glassSurfaceSx,
          p: 0.75,
          display: 'inline-flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: 0.75,
          borderRadius: '9999px',
        }}
      >
        {TABS.map(({ id, label, icon }) => {
          const isActive = activeTab === id;
          return (
            <ButtonBase
              key={id}
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(id)}
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                px: { xs: 2, sm: 2.75 },
                py: 1.1,
                borderRadius: '9999px',
                fontWeight: 800,
                fontSize: { xs: '0.85rem', sm: '0.94rem' },
                letterSpacing: '0.02em',
                transition: 'all 180ms ease',
                ...(isActive
                  ? {
                      bgcolor: theme.palette.background.paper,
                      color: theme.palette.primary.main,
                      boxShadow: '0 6px 16px rgba(15, 23, 42, 0.2)',
                    }
                  : {
                      color: 'rgba(255, 255, 255, 0.92)',
                      '&:hover': {
                        bgcolor: 'rgba(255, 255, 255, 0.16)',
                      },
                    }),
              }}
            >
              {icon}
              <span>{label}</span>
            </ButtonBase>
          );
        })}
      </Box>

      {activeTab === 'local' && (
        <Stack spacing={2.5} width="100%">
          <Paper
            elevation={4}
            sx={{ p: { xs: 2.5, sm: 4 }, borderRadius: CARD_RADIUS }}
          >
            <Stack spacing={2.5} textAlign="left">
              <Stack direction="row" spacing={1.5} alignItems="center">
                <SectionBadge
                  icon={<Gamepad2 size={22} />}
                  gradient={SECONDARY_BADGE_GRADIENT}
                />
                <Subtitle sx={{ textAlign: 'left' }}>
                  Regras da Partida Local
                </Subtitle>
              </Stack>

              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Chip
                  icon={<Trophy size={15} />}
                  label="100 pontos fixos por acerto"
                  color="primary"
                  variant="outlined"
                  sx={{ fontWeight: 700 }}
                />
                <Chip
                  icon={<Clock size={15} />}
                  label="Tempo configurável"
                  color="secondary"
                  variant="outlined"
                  sx={{ fontWeight: 700 }}
                />
              </Stack>

              <Stack spacing={1.5}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: SAFE_RADIUS,
                    bgcolor:
                      'color-mix(in srgb, var(--app-text) 4%, var(--app-surface))',
                  }}
                >
                  <Typography fontWeight={800} gutterBottom>
                    1. Escolha rápida de modo
                  </Typography>
                  <Typography color="text.secondary">
                    Na <strong>Partida Teste</strong> você joga imediatamente
                    com perguntas padrão. Na{' '}
                    <strong>Partida Personalizada</strong> você usa seu próprio
                    questionário.
                  </Typography>
                </Box>

                <Box
                  sx={{
                    p: 2,
                    borderRadius: SAFE_RADIUS,
                    bgcolor:
                      'color-mix(in srgb, var(--app-text) 4%, var(--app-surface))',
                  }}
                >
                  <Typography fontWeight={800} gutterBottom>
                    2. Pontuação e avanço
                  </Typography>
                  <Typography color="text.secondary">
                    Cada resposta correta soma <strong>100 pontos</strong> e
                    respostas erradas somam 0. Ao responder, o jogo avança para
                    a próxima pergunta até a tela de revisão do gabarito.
                  </Typography>
                </Box>

                <Box
                  sx={{
                    p: 2,
                    borderRadius: SAFE_RADIUS,
                    bgcolor:
                      'color-mix(in srgb, var(--app-text) 4%, var(--app-surface))',
                  }}
                >
                  <Typography fontWeight={800} gutterBottom>
                    3. Quando o tempo acaba
                  </Typography>
                  <Typography color="text.secondary">
                    Se você não responder dentro do tempo limite, o jogo pode
                    seguir para a próxima pergunta ou encerrar direto na tela de
                    resultado — conforme definido nas{' '}
                    <Link
                      to="/settings"
                      style={{
                        display: 'inline',
                        color: 'var(--app-primary)',
                        fontWeight: 700,
                        textDecoration: 'underline',
                      }}
                    >
                      Configurações
                    </Link>
                    .
                  </Typography>
                </Box>
              </Stack>
            </Stack>
          </Paper>
        </Stack>
      )}

      {activeTab === 'multiplayer' && (
        <Stack spacing={2.5} width="100%">
          <Paper
            elevation={4}
            sx={{ p: { xs: 2.5, sm: 4 }, borderRadius: CARD_RADIUS }}
          >
            <Stack spacing={2.5} textAlign="left">
              <Stack direction="row" spacing={1.5} alignItems="center">
                <SectionBadge
                  icon={<Users size={22} />}
                  gradient={PRIMARY_BADGE_GRADIENT}
                />
                <Subtitle sx={{ textAlign: 'left' }}>
                  Como Funciona o Multiplayer
                </Subtitle>
              </Stack>

              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Chip
                  icon={<Users size={15} />}
                  label="Até 150 jogadores por sala"
                  color="primary"
                  variant="outlined"
                  sx={{ fontWeight: 700 }}
                />
                <Chip
                  icon={<Zap size={15} />}
                  label="1000 + até 500 pts de bônus"
                  color="secondary"
                  variant="outlined"
                  sx={{ fontWeight: 700 }}
                />
              </Stack>

              <Stack spacing={1.5}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: SAFE_RADIUS,
                    bgcolor:
                      'color-mix(in srgb, var(--app-text) 4%, var(--app-surface))',
                  }}
                >
                  <Typography fontWeight={800} gutterBottom>
                    Host (Apresentador) vs. Jogadores
                  </Typography>
                  <Typography color="text.secondary">
                    O Host cria a sala (até 100 perguntas e até 150
                    participantes) e controla o ritmo da partida. Os jogadores
                    entram pelo celular ou computador usando o{' '}
                    <strong>código de 6 letras</strong>.
                  </Typography>
                </Box>

                <Box
                  sx={{
                    p: 2,
                    borderRadius: SAFE_RADIUS,
                    bgcolor:
                      'color-mix(in srgb, var(--app-text) 4%, var(--app-surface))',
                  }}
                >
                  <Typography fontWeight={800} gutterBottom>
                    Bônus de Velocidade
                  </Typography>
                  <Typography color="text.secondary">
                    Diferente do modo local, acertar uma pergunta no Multiplayer
                    rende <strong>1000 pontos base</strong> + até{' '}
                    <strong>500 pontos de bônus</strong> proporcionais à rapidez
                    da resposta.
                  </Typography>
                </Box>
              </Stack>
            </Stack>
          </Paper>
        </Stack>
      )}

      {activeTab === 'setup' && (
        <Stack spacing={2.5} width="100%">
          <Paper
            elevation={4}
            sx={{ p: { xs: 2.5, sm: 4 }, borderRadius: CARD_RADIUS }}
          >
            <Stack spacing={2.5} textAlign="left">
              <Stack direction="row" spacing={1.5} alignItems="center">
                <SectionBadge
                  icon={<FileJson size={22} />}
                  gradient={APP_GRADIENT}
                />
                <Subtitle sx={{ textAlign: 'left' }}>
                  Criando Perguntas e Personalizando
                </Subtitle>
              </Stack>

              <Stack spacing={1.5}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: SAFE_RADIUS,
                    bgcolor:
                      'color-mix(in srgb, var(--app-text) 4%, var(--app-surface))',
                  }}
                >
                  <Typography fontWeight={800} gutterBottom>
                    Editor visual e JSON
                  </Typography>
                  <Typography color="text.secondary">
                    Cadastre perguntas direto no formulário (mínimo de 2 opções
                    e até 6 opções por pergunta) marcando o botão circular ao
                    lado da alternativa correta. Você também pode{' '}
                    <strong>importar ou exportar JSON</strong> para reaproveitar
                    seus quizzes.
                  </Typography>
                </Box>

                <Box
                  sx={{
                    p: 2,
                    borderRadius: SAFE_RADIUS,
                    bgcolor:
                      'color-mix(in srgb, var(--app-text) 4%, var(--app-surface))',
                  }}
                >
                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="center"
                    mb={0.5}
                  >
                    <Settings size={18} color="var(--app-primary)" />
                    <Typography fontWeight={800}>
                      Tema, Logo e Regras Globais
                    </Typography>
                  </Stack>
                  <Typography color="text.secondary">
                    Na página de{' '}
                    <Link
                      to="/settings"
                      style={{
                        display: 'inline',
                        color: 'var(--app-primary)',
                        fontWeight: 700,
                        textDecoration: 'underline',
                      }}
                    >
                      Configurações
                    </Link>
                    , você ajusta o tempo padrão, comportamento ao esgotar o
                    tempo e pode customizar cores, cantos e a logo exibida na
                    Home.
                  </Typography>
                </Box>
              </Stack>
            </Stack>
          </Paper>
        </Stack>
      )}
    </PageShell>
  );
};
