import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Box,
  ButtonBase,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { ArrowLeft, LogIn } from 'lucide-react';

import {
  Button,
  PageShell,
  Subtitle,
  Text,
  Title,
  ServerStatusBadge,
} from '../../components';
import { getSocket } from '../../services/socket';
import {
  CARD_RADIUS,
  getActionIconBadgeSx,
  getPrimaryActionSx,
  ghostActionSx,
  SECONDARY_BADGE_GRADIENT,
} from '../../utils/glassStyles';
import type {
  LobbySummary,
  MultiplayerPlayer,
  RoomSyncState,
} from '../../types';

export const PlayerJoin = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [roomId, setRoomId] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleJoin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const cleanRoomId = roomId.trim().toUpperCase();
    const cleanName = playerName.trim();

    if (!cleanRoomId) {
      setErrorMessage('Digite o código de 6 letras da sala.');
      return;
    }

    if (!cleanName) {
      setErrorMessage('Digite o seu nome para identificação no jogo.');
      return;
    }

    setIsLoading(true);
    const socket = getSocket();
    if (!socket.connected) {
      socket.connect();
    }

    const timeout = setTimeout(() => {
      setIsLoading(false);
      setErrorMessage(
        'O servidor demorou muito para responder. Verifique sua conexão e tente novamente.',
      );
    }, 12000);

    const savedRoomId = localStorage.getItem('quiz_room_id');
    const savedPlayerName = (localStorage.getItem('quiz_player_name') || '')
      .trim()
      .toLowerCase();
    const existingToken =
      savedRoomId === cleanRoomId && savedPlayerName === cleanName.toLowerCase()
        ? localStorage.getItem('quiz_player_token') || undefined
        : undefined;

    socket.emit(
      'player:join_room',
      {
        roomId: cleanRoomId,
        playerName: cleanName,
        playerToken: existingToken,
      },
      (res: {
        success: boolean;
        player?: MultiplayerPlayer;
        summary?: LobbySummary;
        sync?: RoomSyncState;
        error?: string;
      }) => {
        clearTimeout(timeout);
        setIsLoading(false);
        if (res.success && res.player) {
          // Save session info
          if (socket.id) {
            sessionStorage.setItem('quiz_socket_id', socket.id);
          }
          sessionStorage.setItem('quiz_player_id', res.player.id);
          localStorage.setItem('quiz_player_id', res.player.id);
          if (res.player.playerToken) {
            sessionStorage.setItem('quiz_player_token', res.player.playerToken);
            localStorage.setItem('quiz_player_token', res.player.playerToken);
          }
          sessionStorage.setItem('quiz_player_name', res.player.name);
          localStorage.setItem('quiz_player_name', res.player.name);
          sessionStorage.setItem('quiz_room_id', cleanRoomId);
          localStorage.setItem('quiz_room_id', cleanRoomId);
          navigate(`/multiplayer/room/${cleanRoomId}`, {
            state: { summary: res.summary, sync: res.sync },
          });
        } else {
          setErrorMessage(res.error || 'Não foi possível entrar na sala.');
        }
      },
    );
  };

  return (
    <>
      {/* Loading Dialog for Joining */}
      <Dialog
        open={isLoading}
        aria-labelledby="joining-room-dialog-title"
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
          <Typography
            id="joining-room-dialog-title"
            variant="h5"
            fontWeight="bold"
          >
            Entrando na Sala...
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Validando o código e conectando à partida. Por favor, aguarde...
          </Typography>
        </Stack>
      </Dialog>

      <Dialog
        open={Boolean(errorMessage)}
        onClose={() => setErrorMessage('')}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Text fontWeight="bold" variant="h5">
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

      <PageShell
        maxWidth={640}
        bottomActions={
          <>
            <ButtonBase
              component={Link}
              to="/multiplayer"
              disabled={isLoading}
              sx={ghostActionSx}
            >
              <ArrowLeft size={18} />
              <span>Voltar</span>
            </ButtonBase>

            <ButtonBase
              type="submit"
              form="player-join-form"
              disabled={isLoading || !roomId.trim() || !playerName.trim()}
              sx={getPrimaryActionSx(theme)}
            >
              <Box
                className="action-icon-badge"
                sx={getActionIconBadgeSx(theme)}
              >
                {isLoading ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <LogIn size={17} />
                )}
              </Box>
              <span>{isLoading ? 'Entrando...' : 'Entrar no Quiz'}</span>
            </ButtonBase>
          </>
        }
      >
        <Stack spacing={1.5} alignItems="center" textAlign="center">
          <Title variant="h2">Entrar em uma Sala</Title>
          <ServerStatusBadge />
        </Stack>

        <Paper
          elevation={4}
          sx={{
            p: { xs: 3, sm: 4 },
            width: '100%',
            borderRadius: CARD_RADIUS,
          }}
        >
          <form id="player-join-form" onSubmit={handleJoin}>
            <Stack spacing={3}>
              <Stack
                direction="row"
                spacing={1.5}
                alignItems="center"
                justifyContent="center"
              >
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    flexShrink: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '50%',
                    backgroundImage: SECONDARY_BADGE_GRADIENT,
                    border: '2px solid rgba(255, 255, 255, 0.5)',
                    color: '#ffffff',
                    boxShadow: '0 6px 14px rgba(15, 23, 42, 0.16)',
                  }}
                >
                  <LogIn size={22} />
                </Box>
                <Subtitle>Insira os dados da partida</Subtitle>
              </Stack>

              <TextField
                fullWidth
                label="Código da Sala"
                placeholder="Ex: ABCDEF"
                value={roomId}
                disabled={isLoading}
                onChange={(e) =>
                  setRoomId(e.target.value.toUpperCase().slice(0, 6))
                }
                inputProps={{
                  style: {
                    textTransform: 'uppercase',
                    letterSpacing: '4px',
                    fontSize: '1.4rem',
                    fontWeight: 'bold',
                    textAlign: 'center',
                  },
                }}
                autoFocus
              />

              <TextField
                fullWidth
                label="Seu Nome / Apelido"
                placeholder="Como você quer ser chamado?"
                value={playerName}
                disabled={isLoading}
                onChange={(e) => setPlayerName(e.target.value.slice(0, 20))}
                inputProps={{
                  style: {
                    fontSize: '1.1rem',
                    textAlign: 'center',
                  },
                }}
              />
            </Stack>
          </form>
        </Paper>
      </PageShell>
    </>
  );
};
