import { type ReactElement, useState } from 'react';
import {
  Box,
  ButtonBase,
  Paper,
  Radio,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import {
  ArrowLeft,
  CheckCircle2,
  Gamepad2,
  Palette,
  Server,
  Sliders,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';

import {
  PageShell,
  ServerStatusBadge,
  Subtitle,
  Text,
  TimePerQuestionSelector,
  Title,
} from '../components';
import { ThemeCustomizer } from '../components/ThemeCustomizer';
import { useSettings } from '../context/useSettings';
import {
  APP_GRADIENT,
  CARD_RADIUS,
  ghostActionSx,
  glassSurfaceSx,
  PRIMARY_BADGE_GRADIENT,
  SAFE_RADIUS,
  SECONDARY_BADGE_GRADIENT,
} from '../utils/glassStyles';

type SettingsTab = 'appearance' | 'match' | 'server';

const TABS: { id: SettingsTab; label: string; icon: ReactElement }[] = [
  { id: 'appearance', label: 'Aparência', icon: <Palette size={18} /> },
  { id: 'match', label: 'Partida', icon: <Sliders size={18} /> },
  { id: 'server', label: 'Servidor', icon: <Server size={18} /> },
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

type OptionCardProps = {
  selected: boolean;
  title: string;
  description: string;
  onSelect: () => void;
};

const RuleOptionCard = ({
  selected,
  title,
  description,
  onSelect,
}: OptionCardProps) => (
  <ButtonBase
    onClick={onSelect}
    role="radio"
    aria-checked={selected}
    sx={{
      flex: 1,
      width: '100%',
      p: 2,
      borderRadius: SAFE_RADIUS,
      textAlign: 'left',
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'flex-start',
      gap: 1.5,
      border: '2px solid',
      borderColor: selected ? 'primary.main' : 'divider',
      bgcolor: selected
        ? 'color-mix(in srgb, var(--app-primary) 8%, var(--app-surface))'
        : 'background.paper',
      transition: 'border-color 160ms ease, background-color 160ms ease',
      '&:hover': {
        borderColor: 'primary.main',
      },
    }}
  >
    <Radio checked={selected} sx={{ p: 0, mt: 0.25 }} tabIndex={-1} />
    <Box>
      <Typography variant="body1" fontWeight={700} color="text.primary">
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
        {description}
      </Typography>
    </Box>
  </ButtonBase>
);

export const Settings = () => {
  const theme = useTheme();
  const {
    settings: {
      timePerQuestionInSeconds,
      unansweredQuestionBehavior,
      multiplayerAllAnsweredBehavior,
    },
    updateSettings,
  } = useSettings();

  const [activeTab, setActiveTab] = useState<SettingsTab>('appearance');

  const handleTimeChange = (value: number) => {
    updateSettings({ timePerQuestionInSeconds: value });
  };

  return (
    <PageShell
      stickyBottomBar
      maxWidth={1020}
      bottomActions={
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={{ xs: 1.25, sm: 2.5 }}
          alignItems="center"
          justifyContent="center"
        >
          <ButtonBase component={Link} to="/" sx={ghostActionSx}>
            <ArrowLeft size={18} />
            <span>Voltar</span>
          </ButtonBase>

          <Stack
            direction="row"
            spacing={0.75}
            alignItems="center"
            sx={{ color: 'rgba(255, 255, 255, 0.9)' }}
          >
            <CheckCircle2 size={16} />
            <Typography variant="body2" fontWeight={600}>
              Alterações salvas automaticamente
            </Typography>
          </Stack>
        </Stack>
      }
    >
      <Stack spacing={1} alignItems="center" textAlign="center">
        <Title variant="h2">Configurações</Title>
        <Typography
          variant="body1"
          sx={{
            color: 'rgba(255, 255, 255, 0.92)',
            fontWeight: 500,
            maxWidth: 620,
            textShadow: '0 1px 2px rgba(15, 23, 42, 0.22)',
          }}
        >
          Personalize a aparência, as regras da partida e a conexão com o
          servidor.
        </Typography>
      </Stack>

      <Box
        role="tablist"
        aria-label="Seções de configurações"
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

      {activeTab === 'appearance' && <ThemeCustomizer />}

      {activeTab === 'match' && (
        <Stack spacing={3} width="100%">
          <TimePerQuestionSelector
            value={timePerQuestionInSeconds}
            onChange={handleTimeChange}
          />

          <Paper
            elevation={4}
            sx={{ p: { xs: 2.5, sm: 3.5 }, borderRadius: CARD_RADIUS }}
          >
            <Stack spacing={2.5} textAlign="left">
              <Stack direction="row" spacing={1.5} alignItems="center">
                <SectionBadge
                  icon={<Gamepad2 size={22} />}
                  gradient={SECONDARY_BADGE_GRADIENT}
                />
                <Box>
                  <Subtitle sx={{ textAlign: 'left' }}>
                    Singleplayer: Tempo Esgotado
                  </Subtitle>
                  <Text variant="body2" color="text.secondary">
                    Escolha o que acontece quando o tempo acaba e nenhuma
                    alternativa foi marcada.
                  </Text>
                </Box>
              </Stack>

              <Stack
                role="radiogroup"
                aria-label="Comportamento ao esgotar o tempo no singleplayer"
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
              >
                <RuleOptionCard
                  selected={unansweredQuestionBehavior === 'next-question'}
                  title="Pular para a próxima pergunta"
                  description="Continua o quiz normalmente, somando 0 pontos na rodada."
                  onSelect={() =>
                    updateSettings({
                      unansweredQuestionBehavior: 'next-question',
                    })
                  }
                />
                <RuleOptionCard
                  selected={unansweredQuestionBehavior === 'victory-screen'}
                  title="Ir direto para o resultado"
                  description="Encerra a partida na hora e exibe a tela de revisão final."
                  onSelect={() =>
                    updateSettings({
                      unansweredQuestionBehavior: 'victory-screen',
                    })
                  }
                />
              </Stack>
            </Stack>
          </Paper>

          <Paper
            elevation={4}
            sx={{ p: { xs: 2.5, sm: 3.5 }, borderRadius: CARD_RADIUS }}
          >
            <Stack spacing={2.5} textAlign="left">
              <Stack direction="row" spacing={1.5} alignItems="center">
                <SectionBadge
                  icon={<Users size={22} />}
                  gradient={PRIMARY_BADGE_GRADIENT}
                />
                <Box>
                  <Subtitle sx={{ textAlign: 'left' }}>
                    Multiplayer: Todos Responderam
                  </Subtitle>
                  <Text variant="body2" color="text.secondary">
                    Defina o ritmo quando todos os participantes enviarem
                    resposta antes do cronômetro zerar.
                  </Text>
                </Box>
              </Stack>

              <Stack
                role="radiogroup"
                aria-label="Comportamento quando todos respondem no multiplayer"
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
              >
                <RuleOptionCard
                  selected={multiplayerAllAnsweredBehavior === 'wait-timer'}
                  title="Aguardar o tempo acabar"
                  description="Mantém o cronômetro correndo até o fim da rodada."
                  onSelect={() =>
                    updateSettings({
                      multiplayerAllAnsweredBehavior: 'wait-timer',
                    })
                  }
                />
                <RuleOptionCard
                  selected={multiplayerAllAnsweredBehavior === 'next-question'}
                  title="Avançar automaticamente"
                  description="Encerra a rodada assim que o último jogador responder."
                  onSelect={() =>
                    updateSettings({
                      multiplayerAllAnsweredBehavior: 'next-question',
                    })
                  }
                />
              </Stack>
            </Stack>
          </Paper>
        </Stack>
      )}

      {activeTab === 'server' && (
        <Paper
          elevation={4}
          sx={{
            p: { xs: 2.5, sm: 3.5 },
            borderRadius: CARD_RADIUS,
            width: '100%',
            maxWidth: 760,
          }}
        >
          <Stack spacing={2.5} textAlign="left">
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              justifyContent="space-between"
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <SectionBadge
                  icon={<Server size={22} />}
                  gradient={APP_GRADIENT}
                />
                <Box>
                  <Subtitle sx={{ textAlign: 'left' }}>
                    Servidor Multiplayer
                  </Subtitle>
                  <Text variant="body2" color="text.secondary">
                    Endereço do backend Socket.IO usado nas partidas online.
                  </Text>
                </Box>
              </Stack>

              <ServerStatusBadge />
            </Stack>

            <Text variant="body1" color="text.secondary">
              Se você hospedar o servidor na nuvem (Render, Railway, AWS etc.),
              insira a URL abaixo para conectar os jogadores.
            </Text>

            {import.meta.env.VITE_SERVER_URL ? (
              <Box
                sx={{
                  p: 2,
                  borderRadius: SAFE_RADIUS,
                  bgcolor: 'rgba(211, 47, 47, 0.06)',
                  border: '1px solid rgba(211, 47, 47, 0.25)',
                }}
              >
                <Text variant="body1" color="error" fontWeight="bold">
                  A URL oficial do servidor está fixada via variável de ambiente
                  e não pode ser alterada.
                </Text>
              </Box>
            ) : (
              <TextField
                fullWidth
                label="URL do Servidor"
                defaultValue={localStorage.getItem('quiz_server_url') || ''}
                placeholder="Padrão: http://localhost:3001"
                onChange={(e) => {
                  const val = e.target.value.trim();
                  if (val) {
                    localStorage.setItem('quiz_server_url', val);
                  } else {
                    localStorage.removeItem('quiz_server_url');
                  }
                }}
              />
            )}
          </Stack>
        </Paper>
      )}
    </PageShell>
  );
};
