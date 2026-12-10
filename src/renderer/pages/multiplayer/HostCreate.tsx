import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  ButtonBase,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { ArrowLeft, Play } from 'lucide-react';

import {
  Button,
  PageShell,
  Subtitle,
  Text,
  Title,
  QuestionSourceSelector,
  TimePerQuestionSelector,
  MaxPlayersSelector,
  ServerStatusBadge,
} from '../../components';
import type { QuestionSourceSelectorHandle } from '../../components/QuestionSourceSelector';
import { getSocket } from '../../services/socket';
import { saveHostToken } from '../../utils/hostSession';
import {
  getActionIconBadgeSx,
  getPrimaryActionSx,
  ghostActionSx,
} from '../../utils/glassStyles';

import { useSettings } from '../../context/useSettings';

export const HostCreate = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { settings } = useSettings();
  const [timePerQuestion, setTimePerQuestion] = useState<number>(
    settings.timePerQuestionInSeconds,
  );
  const [maxPlayers, setMaxPlayers] = useState<number>(10);
  const [isCreating, setIsCreating] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState<string>('');

  const isAbortedRef = useRef(false);
  const createTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const selectorRef = useRef<QuestionSourceSelectorHandle | null>(null);

  const handleCancelCreate = () => {
    isAbortedRef.current = true;
    if (createTimeoutRef.current) {
      clearTimeout(createTimeoutRef.current);
      createTimeoutRef.current = null;
    }
    setIsCreating(false);
  };

  const handleCreateRoom = () => {
    const validated = selectorRef.current?.validateAndFocus();
    if (!validated) {
      return;
    }

    isAbortedRef.current = false;
    setIsCreating(true);
    const socket = getSocket();
    if (!socket.connected) {
      socket.connect();
    }

    if (createTimeoutRef.current) {
      clearTimeout(createTimeoutRef.current);
    }

    createTimeoutRef.current = setTimeout(() => {
      isAbortedRef.current = true;
      setIsCreating(false);
      setErrorMessage(
        'O servidor demorou muito para responder (tempo limite de 15 segundos excedido). Verifique sua conexão e tente novamente.',
      );
    }, 15000);

    socket.emit(
      'host:create_room',
      { questions: validated, timePerQuestion, maxPlayers },
      (response: {
        success: boolean;
        roomId?: string;
        hostToken?: string;
        error?: string;
      }) => {
        if (isAbortedRef.current) {
          return;
        }

        if (createTimeoutRef.current) {
          clearTimeout(createTimeoutRef.current);
          createTimeoutRef.current = null;
        }
        setIsCreating(false);
        if (response.success && response.roomId) {
          if (response.hostToken) {
            saveHostToken(response.roomId, response.hostToken);
          }
          navigate(`/multiplayer/host/${response.roomId}`);
        } else {
          setErrorMessage(
            response.error || 'Não foi possível criar a sala no servidor.',
          );
        }
      },
    );
  };

  return (
    <>
      <Dialog
        open={isCreating}
        onClose={handleCancelCreate}
        aria-labelledby="creating-room-dialog-title"
        maxWidth="xs"
        fullWidth
        slotProps={{
          paper: {
            sx: {
              p: { xs: 3, sm: 4 },
              textAlign: 'center',
              borderRadius: 3,
            },
          },
        }}
      >
        <Stack spacing={2.5} alignItems="center" py={1}>
          <CircularProgress size={56} thickness={4.5} color="primary" />
          <Subtitle id="creating-room-dialog-title" textAlign="center">
            Criando Sala Multiplayer...
          </Subtitle>
          <Text variant="h5" color="text.secondary" textAlign="center">
            Conectando ao servidor e gerando o código de convite da sala. Por
            favor, aguarde alguns instantes...
          </Text>
          <Box pt={1}>
            <Button size="small" fitContent onClick={handleCancelCreate}>
              Cancelar
            </Button>
          </Box>
        </Stack>
      </Dialog>

      <Dialog
        open={Boolean(errorMessage)}
        onClose={() => setErrorMessage('')}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Text fontWeight="bold" textTransform="uppercase" variant="h5">
            Aviso
          </Text>
        </DialogTitle>
        <DialogContent dividers>
          <Text>{errorMessage}</Text>
        </DialogContent>
        <DialogActions>
          <Button size="small" fitContent onClick={() => setErrorMessage('')}>
            Fechar
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(successMessage)}
        autoHideDuration={4000}
        onClose={() => setSuccessMessage('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSuccessMessage('')}
          severity="success"
          variant="filled"
          sx={{ width: '100%' }}
        >
          {successMessage}
        </Alert>
      </Snackbar>

      <PageShell
        stickyBottomBar
        maxWidth={960}
        bottomActions={
          <>
            <ButtonBase
              component={Link}
              to="/multiplayer"
              disabled={isCreating}
              sx={ghostActionSx}
            >
              <ArrowLeft size={18} />
              <span>Voltar</span>
            </ButtonBase>

            <ButtonBase
              onClick={handleCreateRoom}
              disabled={isCreating}
              sx={getPrimaryActionSx(theme)}
            >
              <Box
                className="action-icon-badge"
                sx={getActionIconBadgeSx(theme)}
              >
                {isCreating ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <Play size={17} />
                )}
              </Box>
              <span>{isCreating ? 'Criando Sala...' : 'Gerar Sala'}</span>
            </ButtonBase>
          </>
        }
      >
        <Stack spacing={1.5} alignItems="center" textAlign="center">
          <Title variant="h2">Criar Sala Multiplayer (Host)</Title>
          <Typography
            variant="body1"
            sx={{
              color: 'rgba(255, 255, 255, 0.92)',
              fontWeight: 500,
              maxWidth: 640,
              textShadow: '0 1px 2px rgba(15, 23, 42, 0.22)',
            }}
          >
            Você será o apresentador da partida. Até {maxPlayers} jogadores
            poderão se conectar pelo código de convite!
          </Typography>
          <ServerStatusBadge />
        </Stack>

        <Stack spacing={3} sx={{ width: '100%' }}>
          <QuestionSourceSelector
            ref={selectorRef}
            onError={setErrorMessage}
            onSuccess={setSuccessMessage}
            disabled={isCreating}
          />

          <TimePerQuestionSelector
            value={timePerQuestion}
            onChange={setTimePerQuestion}
            disabled={isCreating}
          />

          <MaxPlayersSelector
            value={maxPlayers}
            onChange={setMaxPlayers}
            disabled={isCreating}
          />
        </Stack>
      </PageShell>
    </>
  );
};
