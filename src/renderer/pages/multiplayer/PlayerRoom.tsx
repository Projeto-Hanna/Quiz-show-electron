import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Avatar,
  Box,
  Button as MuiButton,
  ButtonBase,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import {
  ArrowLeft,
  CheckCircle2,
  Hourglass,
  Users,
  XCircle,
} from 'lucide-react';

import {
  Button,
  PageShell,
  Text,
  Title,
  CountdownScreen,
  QuestionHeader,
  OptionsGrid,
  ScoreboardTable,
} from '../../components';
import {
  CARD_RADIUS,
  getActionIconBadgeSx,
  getPrimaryActionSx,
  ghostActionSx,
  glassSurfaceSx,
  SECONDARY_BADGE_GRADIENT,
} from '../../utils/glassStyles';
import { getSocket } from '../../services/socket';
import { getSyncCountdown } from '../../utils/syncTimer';
import { useLobbyRoster, type RosterEvent } from '../../utils/lobbyRoster';
import { useAutoRedirect } from '../../utils/useAutoRedirect';
import type {
  LobbyCounts,
  LobbySummary,
  MultiplayerPlayer,
  MultiplayerQuestion,
  RoomSyncState,
  RoundResult,
  ScoreboardEntry,
} from '../../types';

type PlayerPhase =
  | 'LOBBY'
  | 'COUNTDOWN'
  | 'QUESTION'
  | 'ROUND_RESULT'
  | 'SCOREBOARD'
  | 'FINISHED';

const getSessionValue = (key: string): string | null =>
  sessionStorage.getItem(key) || localStorage.getItem(key);

const setSessionValue = (key: string, value: string): void => {
  sessionStorage.setItem(key, value);
  localStorage.setItem(key, value);
};

const clearPlayerSession = (): void => {
  sessionStorage.removeItem('quiz_socket_id');
  [
    'quiz_player_id',
    'quiz_player_token',
    'quiz_player_name',
    'quiz_room_id',
  ].forEach((key) => {
    sessionStorage.removeItem(key);
    localStorage.removeItem(key);
  });
};

type RoomExitReason = 'unavailable' | 'closed' | 'kicked';

const ROOM_EXIT_TITLES: Record<RoomExitReason, string> = {
  unavailable: 'Sala Indisponível',
  closed: 'Sala Encerrada',
  kicked: 'Removido da Sala',
};

const ROOM_CLOSED_REDIRECT_SECONDS = 5;
// Longer when the game already ended, so players can still look at the podium.
const FINISHED_ROOM_CLOSED_REDIRECT_SECONDS = 15;

export const PlayerRoom = () => {
  const theme = useTheme();
  const { roomId } = useParams<{ roomId: string }>();
  const [confirmLeaveOpen, setConfirmLeaveOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as {
    summary?: LobbySummary;
    sync?: RoomSyncState;
  } | null;
  const initialSummary = locationState?.summary;
  const hasInitialSummaryRef = useRef(Boolean(initialSummary));
  const initialSyncRef = useRef<RoomSyncState | undefined>(locationState?.sync);
  const hasLocationStateRef = useRef(Boolean(locationState));
  const deadlineRef = useRef<number>(0);
  const isRoomTerminatedRef = useRef(false);

  const [playerName, setPlayerName] = useState<string>(
    () => getSessionValue('quiz_player_name') || 'Jogador',
  );
  const [playerId, setPlayerId] = useState<string>(
    () => getSessionValue('quiz_player_id') || '',
  );

  const [phase, setPhase] = useState<PlayerPhase>('LOBBY');
  const [countdownValue, setCountdownValue] = useState<number>(3);
  const {
    players,
    replacePlayers: setPlayers,
    applyEvent: applyRosterEvent,
  } = useLobbyRoster(initialSummary?.players || []);
  const [maxPlayers, setMaxPlayers] = useState<number>(
    () => initialSummary?.maxPlayers || 10,
  );
  const [currentQuestion, setCurrentQuestion] =
    useState<MultiplayerQuestion | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [remainingTime, setRemainingTime] = useState(15);
  const [roundResult, setRoundResult] = useState<RoundResult | null>(null);
  const [scoreboard, setScoreboard] = useState<ScoreboardEntry[]>([]);
  const [roomExit, setRoomExit] = useState<{
    reason: RoomExitReason;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!roomId) return;
    const socket = getSocket();

    const applySyncState = (sync: RoomSyncState) => {
      if (sync.status === 'LOBBY') {
        setPhase('LOBBY');
      } else if (sync.status === 'COUNTDOWN') {
        setPhase('COUNTDOWN');
      } else if (sync.status === 'QUESTION') {
        if (sync.currentQuestion) {
          const { deadline, remainingSeconds } = getSyncCountdown(sync);
          deadlineRef.current = deadline;
          setCurrentQuestion(sync.currentQuestion);
          setRemainingTime(remainingSeconds);
          setHasSubmitted(Boolean(sync.playerAnswered));
          setSelectedOption(sync.playerSelectedOption ?? null);
        }
        setPhase('QUESTION');
      } else if (sync.status === 'ROUND_RESULT') {
        if (sync.currentQuestion) {
          setCurrentQuestion(sync.currentQuestion);
        }
        if (sync.roundResult) {
          setRoundResult(sync.roundResult);
        }
        setHasSubmitted(Boolean(sync.playerAnswered));
        setSelectedOption(sync.playerSelectedOption ?? null);
        setPhase('ROUND_RESULT');
      } else if (sync.status === 'SCOREBOARD') {
        if (sync.scoreboard) {
          setScoreboard(sync.scoreboard);
        }
        setPhase('SCOREBOARD');
      } else if (sync.status === 'FINISHED') {
        if (sync.scoreboard) {
          setScoreboard(sync.scoreboard);
        }
        setPhase('FINISHED');
      }
    };

    const rejoinRoom = () => {
      if (isRoomTerminatedRef.current) return;

      const storedName = getSessionValue('quiz_player_name');
      const storedToken = getSessionValue('quiz_player_token');
      if (!storedName) {
        navigate('/multiplayer/join');
        return;
      }

      socket.emit(
        'player:join_room',
        {
          roomId,
          playerName: storedName,
          playerToken: storedToken || undefined,
        },
        (res: {
          success: boolean;
          player?: MultiplayerPlayer;
          summary?: LobbySummary;
          sync?: RoomSyncState;
          error?: string;
          code?: 'KICKED';
        }) => {
          if (res.success) {
            if (socket.id) {
              sessionStorage.setItem('quiz_socket_id', socket.id);
            }
            if (res.player) {
              setSessionValue('quiz_player_id', res.player.id);
              setPlayerId(res.player.id);
              if (res.player.playerToken) {
                setSessionValue('quiz_player_token', res.player.playerToken);
              }
              setSessionValue('quiz_player_name', res.player.name);
              setPlayerName(res.player.name);
              setSessionValue('quiz_room_id', roomId);
            }
            if (res.summary) {
              setPlayers(res.summary.players);
              if (res.summary.maxPlayers) {
                setMaxPlayers(res.summary.maxPlayers);
              }
            }

            if (res.sync) {
              applySyncState(res.sync);
            } else if (res.summary?.status === 'LOBBY') {
              setPhase('LOBBY');
            }
          } else {
            // The room no longer exists (or can't be rejoined): show why and
            // leave to the menu automatically.
            isRoomTerminatedRef.current = true;
            clearPlayerSession();
            setRoomExit({
              reason: res.code === 'KICKED' ? 'kicked' : 'unavailable',
              message: res.error || 'Não foi possível reconectar à sala.',
            });
          }
        },
      );
    };

    // Auto-rejoin if this is a fresh connection, page refresh, or missing initial summary
    const lastSocketId = sessionStorage.getItem('quiz_socket_id');
    if (
      socket.connected &&
      (!lastSocketId ||
        socket.id !== lastSocketId ||
        !hasInitialSummaryRef.current)
    ) {
      rejoinRoom();
    } else if (socket.connected && initialSyncRef.current) {
      // Only trust the sync handed over by PlayerJoin while still on that same
      // connection. After a page reload the router state survives but is stale,
      // so we wait for the 'connect' handler to rejoin and fetch a fresh sync.
      applySyncState(initialSyncRef.current);
    }
    initialSyncRef.current = undefined;

    // Drop the navigation state so a later reload can't replay this snapshot.
    if (hasLocationStateRef.current) {
      hasLocationStateRef.current = false;
      navigate(`/multiplayer/room/${roomId}`, { replace: true, state: null });
    }

    const handleConnect = () => {
      if (isRoomTerminatedRef.current) return;
      const activeSocketId = sessionStorage.getItem('quiz_socket_id');
      if (socket.id && socket.id !== activeSocketId) {
        rejoinRoom();
      }
    };

    // If an incremental roster event was missed (e.g. while this page was still
    // mounting after PlayerJoin), rejoin to fetch the full list again.
    let resyncTimer: ReturnType<typeof setTimeout> | undefined;
    const handleRosterEvent = (event: RosterEvent) => {
      const consistent = applyRosterEvent(event);
      if (event.summary?.maxPlayers) {
        setMaxPlayers(event.summary.maxPlayers);
      }
      if (!consistent && !resyncTimer && !isRoomTerminatedRef.current) {
        resyncTimer = setTimeout(() => {
          resyncTimer = undefined;
          rejoinRoom();
        }, 500);
      }
    };

    const handlePlayerJoined = (data: {
      player: MultiplayerPlayer;
      summary: LobbyCounts;
    }) => handleRosterEvent({ type: 'joined', ...data });

    const handlePlayerLeft = (data: {
      player: MultiplayerPlayer;
      summary: LobbyCounts;
    }) => handleRosterEvent({ type: 'left', ...data });

    const handlePlayerConnection = (data: {
      playerId: string;
      connected: boolean;
      summary: LobbyCounts;
    }) => handleRosterEvent({ type: 'connection', ...data });

    const handleCountdown = (data?: { seconds?: number }) => {
      setCountdownValue(typeof data?.seconds === 'number' ? data.seconds : 3);
      setPhase('COUNTDOWN');
    };

    const handleQuestionStarted = (data: { question: MultiplayerQuestion }) => {
      const limit = data.question.timeLimit || 15;
      deadlineRef.current = Date.now() + limit * 1000;
      setCurrentQuestion(data.question);
      setSelectedOption(null);
      setHasSubmitted(false);
      setRemainingTime(limit);
      setPhase('QUESTION');
    };

    const handleRoundResult = (data: RoundResult) => {
      setRoundResult(data);
      setPhase('ROUND_RESULT');
    };

    const handleScoreboard = (data: { scoreboard: ScoreboardEntry[] }) => {
      setScoreboard(data.scoreboard);
      setPhase('SCOREBOARD');
    };

    const handleFinished = (data: { scoreboard: ScoreboardEntry[] }) => {
      setScoreboard(data.scoreboard);
      setPhase('FINISHED');
    };

    const handleResetToLobby = (data: { summary: LobbySummary }) => {
      setPhase('LOBBY');
      setPlayers(data.summary.players);
      if (data.summary?.maxPlayers) {
        setMaxPlayers(data.summary.maxPlayers);
      }
      setCurrentQuestion(null);
      setSelectedOption(null);
      setHasSubmitted(false);
      setRoundResult(null);
      setScoreboard([]);
      setCountdownValue(3);
    };

    const handleRoomClosed = (data: { reason?: string }) => {
      isRoomTerminatedRef.current = true;
      clearPlayerSession();
      setRoomExit({
        reason: 'closed',
        message: data?.reason || 'A sala foi encerrada pelo Host.',
      });
    };

    const handleKicked = (data: { reason?: string }) => {
      isRoomTerminatedRef.current = true;
      clearPlayerSession();
      setRoomExit({
        reason: 'kicked',
        message: data?.reason || 'Você foi removido da sala pelo Host.',
      });
    };

    socket.on('connect', handleConnect);
    socket.on('room:player_joined', handlePlayerJoined);
    socket.on('room:player_left', handlePlayerLeft);
    socket.on('room:player_connection', handlePlayerConnection);
    socket.on('game:countdown', handleCountdown);
    socket.on('game:question_started', handleQuestionStarted);
    socket.on('game:round_result', handleRoundResult);
    socket.on('game:scoreboard', handleScoreboard);
    socket.on('game:finished', handleFinished);
    socket.on('game:reset_to_lobby', handleResetToLobby);
    socket.on('room:closed', handleRoomClosed);
    socket.on('room:kicked', handleKicked);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('room:player_joined', handlePlayerJoined);
      socket.off('room:player_left', handlePlayerLeft);
      socket.off('room:player_connection', handlePlayerConnection);
      socket.off('game:countdown', handleCountdown);
      socket.off('game:question_started', handleQuestionStarted);
      socket.off('game:round_result', handleRoundResult);
      socket.off('game:scoreboard', handleScoreboard);
      socket.off('game:finished', handleFinished);
      socket.off('game:reset_to_lobby', handleResetToLobby);
      socket.off('room:closed', handleRoomClosed);
      socket.off('room:kicked', handleKicked);
      if (resyncTimer) clearTimeout(resyncTimer);
    };
  }, [roomId, navigate, setPlayers, applyRosterEvent]);

  // Countdown effect
  useEffect(() => {
    if (phase !== 'COUNTDOWN') return;

    if (countdownValue <= 0) return;

    const timer = setTimeout(() => {
      setCountdownValue((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [phase, countdownValue]);

  // Synchronized countdown for player
  useEffect(() => {
    if (phase !== 'QUESTION' || !currentQuestion) return;

    const timer = setInterval(() => {
      const remaining = Math.max(
        0,
        Math.ceil((deadlineRef.current - Date.now()) / 1000),
      );
      setRemainingTime(remaining);
      if (remaining <= 0) {
        clearInterval(timer);
      }
    }, 250);

    return () => clearInterval(timer);
  }, [phase, currentQuestion]);

  const handleSelectOption = (optionIndex: number) => {
    if (hasSubmitted || !currentQuestion || remainingTime <= 0) return;

    setSelectedOption(optionIndex);
    setHasSubmitted(true);

    const socket = getSocket();
    const playerToken = getSessionValue('quiz_player_token');

    socket.emit(
      'player:submit_answer',
      {
        roomId,
        playerToken,
        optionIndex,
        questionIndex: currentQuestion.index,
      },
      (res: {
        success: boolean;
        pointsEarned?: number;
        isCorrect?: boolean;
        error?: string;
      }) => {
        if (!res?.success && res?.error !== 'Resposta já enviada.') {
          setHasSubmitted(false);
          setSelectedOption(null);
        }
      },
    );
  };

  const myResult = roundResult?.playerResults.find((p) => p.id === playerId);
  const myScoreEntry = scoreboard.find((p) => p.id === playerId);

  const redirectSeconds =
    phase === 'FINISHED'
      ? FINISHED_ROOM_CLOSED_REDIRECT_SECONDS
      : ROOM_CLOSED_REDIRECT_SECONDS;

  const handleLeaveAfterExit = () => {
    clearPlayerSession();
    navigate('/', { replace: true });
  };

  // Leave automatically shortly after showing why the player is out of the room
  // (room unavailable on rejoin, closed by the Host, or player kicked).
  const {
    remainingSeconds: exitRemaining,
    isCancelled: isExitRedirectCancelled,
    cancel: cancelExitRedirect,
  } = useAutoRedirect(Boolean(roomExit), redirectSeconds, handleLeaveAfterExit);

  const canStayOnResults =
    roomExit?.reason === 'closed' && phase === 'FINISHED';

  const handleLeaveRoom = () => {
    const socket = getSocket();
    const playerToken = getSessionValue('quiz_player_token');
    if (roomId && socket.connected && !isRoomTerminatedRef.current) {
      socket.emit('player:leave_room', {
        roomId,
        playerToken: playerToken || undefined,
      });
    }
    clearPlayerSession();
    navigate('/');
  };

  const handleLeaveClick = () => {
    if (phase === 'LOBBY' || phase === 'FINISHED') {
      handleLeaveRoom();
      return;
    }
    setConfirmLeaveOpen(true);
  };

  const bottomActions =
    phase === 'FINISHED' ? (
      <ButtonBase onClick={handleLeaveRoom} sx={getPrimaryActionSx(theme)}>
        <Box className="action-icon-badge" sx={getActionIconBadgeSx(theme)}>
          <ArrowLeft size={17} />
        </Box>
        <span>Voltar ao Menu Principal</span>
      </ButtonBase>
    ) : (
      <ButtonBase onClick={handleLeaveClick} sx={ghostActionSx}>
        <ArrowLeft size={18} />
        <span>Sair da Sala</span>
      </ButtonBase>
    );

  const isStickyBottom = phase === 'SCOREBOARD' || phase === 'FINISHED';

  return (
    <>
      {/* Dialog shown when the player is out of the room */}
      <Dialog
        open={Boolean(roomExit) && !isExitRedirectCancelled}
        onClose={canStayOnResults ? cancelExitRedirect : handleLeaveAfterExit}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Text fontWeight="bold" variant="h5">
            {roomExit && ROOM_EXIT_TITLES[roomExit.reason]}
          </Text>
        </DialogTitle>
        <DialogContent dividers>
          <Text>{roomExit?.message}</Text>
          <Text variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Você será levado ao menu principal em {exitRemaining}{' '}
            {exitRemaining === 1 ? 'segundo' : 'segundos'}.
          </Text>
        </DialogContent>
        <DialogActions>
          {canStayOnResults && (
            <Button size="small" fitContent onClick={cancelExitRedirect}>
              Continuar Vendo o Resultado
            </Button>
          )}
          <Button size="small" fitContent onClick={handleLeaveAfterExit}>
            Ir para o Início
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={confirmLeaveOpen}
        onClose={() => setConfirmLeaveOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Sair da sala?</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body1">
            A partida está em andamento. Se você sair agora, deixará de pontuar
            nesta sala.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <MuiButton
            onClick={() => setConfirmLeaveOpen(false)}
            variant="outlined"
          >
            Continuar jogando
          </MuiButton>
          <MuiButton
            onClick={() => {
              setConfirmLeaveOpen(false);
              handleLeaveRoom();
            }}
            variant="contained"
            color="error"
          >
            Sair
          </MuiButton>
        </DialogActions>
      </Dialog>

      <PageShell
        stickyBottomBar={isStickyBottom}
        bottomActions={bottomActions}
        maxWidth={960}
      >
        {/* --- PHASE 1: LOBBY --- */}
        {phase === 'LOBBY' && (
          <Stack
            spacing={3}
            sx={{ width: '100%', maxWidth: '780px', alignItems: 'center' }}
          >
            <Title variant="h2">Sala de Espera</Title>

            <Box
              sx={{
                ...glassSurfaceSx,
                p: { xs: 2.5, sm: 4 },
                width: '100%',
                textAlign: 'center',
              }}
            >
              <Stack spacing={2} alignItems="center">
                <Typography
                  variant="overline"
                  sx={{
                    color: 'rgba(255, 255, 255, 0.88)',
                    fontWeight: 800,
                    letterSpacing: '0.1em',
                  }}
                >
                  Você está jogando como
                </Typography>

                <Typography
                  variant="h3"
                  sx={{
                    fontWeight: 900,
                    color: '#ffffff',
                    textShadow: '0 2px 6px rgba(15, 23, 42, 0.3)',
                    fontSize: 'clamp(1.75rem, 4vw, 2.75rem)',
                  }}
                >
                  {playerName}
                </Typography>

                <Chip
                  label={`Sala: ${roomId}`}
                  sx={{
                    backgroundColor: 'rgba(255, 255, 255, 0.22)',
                    border: '1px solid rgba(255, 255, 255, 0.45)',
                    color: '#ffffff',
                    fontSize: '1.05rem',
                    fontWeight: 800,
                    letterSpacing: '0.08em',
                    py: 2,
                    px: 1.5,
                  }}
                />

                <Stack direction="row" spacing={1.5} alignItems="center" pt={1}>
                  <CircularProgress size={20} sx={{ color: '#ffffff' }} />
                  <Typography
                    variant="body1"
                    sx={{ color: 'rgba(255, 255, 255, 0.92)', fontWeight: 600 }}
                  >
                    Aguardando o Host iniciar a partida...
                  </Typography>
                </Stack>
              </Stack>
            </Box>

            <Paper
              elevation={4}
              sx={{
                p: { xs: 2, sm: 3 },
                width: '100%',
                borderRadius: CARD_RADIUS,
              }}
            >
              <Stack spacing={2} alignItems="center">
                <Box display="flex" alignItems="center" gap={1}>
                  <Users size={20} color="var(--app-primary)" />
                  <Typography variant="h6" fontWeight={700}>
                    Jogadores na sala ({players.length}/{maxPlayers})
                  </Typography>
                </Box>

                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 1.25,
                    justifyContent: 'center',
                    alignContent: 'flex-start',
                    maxHeight: 260,
                    overflowY: 'auto',
                    p: 1,
                    width: '100%',
                  }}
                >
                  {players.map((p) => (
                    <Chip
                      key={p.id}
                      avatar={
                        <Avatar
                          sx={{
                            bgcolor:
                              p.id === playerId
                                ? 'primary.main'
                                : 'secondary.main',
                            color: '#fff',
                          }}
                        >
                          {p.name[0]}
                        </Avatar>
                      }
                      label={
                        p.name +
                        (p.id === playerId
                          ? ' (Você)'
                          : p.connected === false
                            ? ' (desconectado)'
                            : '')
                      }
                      variant={p.id === playerId ? 'filled' : 'outlined'}
                      color={p.id === playerId ? 'primary' : 'default'}
                      sx={{
                        fontSize: '1rem',
                        py: 2,
                        opacity:
                          p.id !== playerId && p.connected === false ? 0.55 : 1,
                      }}
                    />
                  ))}
                </Box>
              </Stack>
            </Paper>
          </Stack>
        )}

        {/* --- PHASE 2: COUNTDOWN --- */}
        {phase === 'COUNTDOWN' && (
          <CountdownScreen countdownValue={countdownValue} />
        )}

        {/* --- PHASE 3: QUESTION --- */}
        {phase === 'QUESTION' && currentQuestion && (
          <Stack
            spacing={{ xs: 2.5, sm: 3.5 }}
            alignItems="center"
            width="100%"
          >
            <QuestionHeader
              currentQuestionIndex={currentQuestion.index}
              totalQuestions={currentQuestion.total}
              remainingTime={remainingTime}
              timeLimit={currentQuestion.timeLimit}
            />

            <Box
              sx={{
                ...glassSurfaceSx,
                width: '100%',
                px: { xs: 2.5, sm: 4.5 },
                py: { xs: 2.5, sm: 3.5 },
                textAlign: 'center',
              }}
            >
              <Stack spacing={1.5} alignItems="center">
                <Chip
                  size="small"
                  label={`Pergunta ${currentQuestion.index + 1} de ${currentQuestion.total}`}
                  sx={{
                    backgroundColor: 'rgba(255, 255, 255, 0.2)',
                    border: '1px solid rgba(255, 255, 255, 0.42)',
                    color: '#ffffff',
                    fontWeight: 800,
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                  }}
                />
                <Typography
                  variant="h3"
                  sx={{
                    fontWeight: 800,
                    fontSize: 'clamp(1.35rem, 2.6vw, 2.25rem)',
                    lineHeight: 1.25,
                    color: '#ffffff',
                    textShadow: '0 2px 6px rgba(15, 23, 42, 0.28)',
                    wordBreak: 'break-word',
                  }}
                >
                  {currentQuestion.question}
                </Typography>
              </Stack>
            </Box>

            {hasSubmitted && (
              <Box
                sx={{
                  ...glassSurfaceSx,
                  p: 2,
                  width: '100%',
                  border: '1px solid rgba(255, 255, 255, 0.5)',
                }}
              >
                <Stack
                  direction="row"
                  spacing={1.5}
                  alignItems="center"
                  justifyContent="center"
                >
                  <CheckCircle2 color="#ffffff" size={24} />
                  <Typography
                    variant="h6"
                    fontWeight={800}
                    sx={{
                      color: '#ffffff',
                      fontSize: { xs: '1rem', sm: '1.15rem' },
                    }}
                  >
                    Resposta computada! Aguardando o término do tempo...
                  </Typography>
                </Stack>
              </Box>
            )}

            <OptionsGrid
              options={currentQuestion.options}
              disabled={hasSubmitted || remainingTime <= 0}
              onSelect={handleSelectOption}
              selectedOption={selectedOption}
            />
          </Stack>
        )}

        {/* --- PHASE 4: ROUND RESULT --- */}
        {phase === 'ROUND_RESULT' && roundResult && (
          <Stack
            spacing={3}
            sx={{ width: '100%', maxWidth: '680px', alignItems: 'center' }}
          >
            <Title variant="h2">Fim do Tempo!</Title>

            <Box
              sx={{
                ...glassSurfaceSx,
                p: { xs: 3, sm: 4.5 },
                width: '100%',
                textAlign: 'center',
              }}
            >
              {myResult ? (
                myResult.isCorrect ? (
                  <Stack spacing={2} alignItems="center">
                    <Box
                      sx={{
                        width: 84,
                        height: 84,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundImage:
                          'linear-gradient(135deg, #22c55e, #15803d)',
                        border: '3px solid rgba(255, 255, 255, 0.65)',
                        color: '#ffffff',
                        boxShadow: '0 12px 26px rgba(21, 128, 61, 0.4)',
                      }}
                    >
                      <CheckCircle2 size={44} />
                    </Box>

                    <Typography
                      variant="h3"
                      sx={{
                        fontWeight: 900,
                        color: '#ffffff',
                        textShadow: '0 2px 6px rgba(15, 23, 42, 0.28)',
                        fontSize: { xs: '1.75rem', sm: '2.25rem' },
                      }}
                    >
                      Você Acertou!
                    </Typography>

                    <Chip
                      label={`+${myResult.pointsEarned} pontos`}
                      color="success"
                      sx={{
                        fontSize: '1.25rem',
                        py: 2.5,
                        px: 2,
                        fontWeight: 800,
                      }}
                    />

                    <Typography
                      variant="h6"
                      sx={{ color: 'rgba(255, 255, 255, 0.92)' }}
                    >
                      Pontuação acumulada:{' '}
                      <strong>{myResult.totalScore} pts</strong>
                    </Typography>
                  </Stack>
                ) : (
                  <Stack spacing={2} alignItems="center">
                    <Box
                      sx={{
                        width: 84,
                        height: 84,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundImage:
                          'linear-gradient(135deg, #ef4444, #b91c1c)',
                        border: '3px solid rgba(255, 255, 255, 0.65)',
                        color: '#ffffff',
                        boxShadow: '0 12px 26px rgba(185, 28, 28, 0.4)',
                      }}
                    >
                      <XCircle size={44} />
                    </Box>

                    <Typography
                      variant="h3"
                      sx={{
                        fontWeight: 900,
                        color: '#ffffff',
                        textShadow: '0 2px 6px rgba(15, 23, 42, 0.28)',
                        fontSize: { xs: '1.75rem', sm: '2.25rem' },
                      }}
                    >
                      {!myResult.answered
                        ? 'Tempo Esgotado!'
                        : 'Que Pena, Você Errou!'}
                    </Typography>

                    <Typography
                      variant="h6"
                      sx={{ color: 'rgba(255, 255, 255, 0.9)' }}
                    >
                      {!myResult.answered
                        ? 'Você não selecionou nenhuma resposta a tempo.'
                        : 'Mais sorte na próxima pergunta!'}
                    </Typography>

                    <Typography
                      variant="h6"
                      sx={{ color: 'rgba(255, 255, 255, 0.92)' }}
                    >
                      Pontuação acumulada:{' '}
                      <strong>{myResult.totalScore} pts</strong>
                    </Typography>
                  </Stack>
                )
              ) : null}

              <Box
                mt={3.5}
                pt={2.5}
                sx={{ borderTop: '1px solid rgba(255, 255, 255, 0.26)' }}
              >
                <Typography
                  variant="body1"
                  sx={{
                    color: 'rgba(255, 255, 255, 0.86)',
                    fontStyle: 'italic',
                  }}
                >
                  Aguarde o Host prosseguir com o placar ou próxima pergunta...
                </Typography>
              </Box>
            </Box>
          </Stack>
        )}

        {/* --- PHASE 5: SCOREBOARD --- */}
        {phase === 'SCOREBOARD' && (
          <Stack
            spacing={3}
            sx={{ width: '100%', maxWidth: '860px', alignItems: 'center' }}
          >
            <Title variant="h2">Placar Geral</Title>

            {myScoreEntry && (
              <Box
                sx={{
                  ...glassSurfaceSx,
                  p: { xs: 2.5, sm: 3 },
                  width: '100%',
                  textAlign: 'center',
                }}
              >
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 900,
                    color: '#ffffff',
                    textShadow: '0 2px 4px rgba(15, 23, 42, 0.25)',
                    fontSize: { xs: '1.5rem', sm: '2rem' },
                  }}
                >
                  Sua Posição: {myScoreEntry.rank}º Lugar
                </Typography>
                <Typography
                  variant="h6"
                  sx={{
                    color: 'rgba(255, 255, 255, 0.92)',
                    fontWeight: 700,
                    mt: 0.5,
                  }}
                >
                  com {myScoreEntry.score} pontos!
                </Typography>
              </Box>
            )}

            <Paper
              elevation={4}
              sx={{
                p: { xs: 2, sm: 3 },
                width: '100%',
                borderRadius: CARD_RADIUS,
              }}
            >
              <ScoreboardTable scoreboard={scoreboard} playerId={playerId} />

              <Box mt={3} textAlign="center">
                <Stack
                  direction="row"
                  spacing={1.5}
                  justifyContent="center"
                  alignItems="center"
                >
                  <Hourglass color="var(--app-primary)" size={22} />
                  <Typography variant="body1" color="text.secondary">
                    Aguardando o Host avançar para a próxima pergunta...
                  </Typography>
                </Stack>
              </Box>
            </Paper>
          </Stack>
        )}

        {/* --- PHASE 6: FINISHED (PODIUM) --- */}
        {phase === 'FINISHED' && (
          <Stack
            spacing={3}
            sx={{ width: '100%', maxWidth: '880px', alignItems: 'center' }}
          >
            <Title variant="h2">Fim de Jogo! 🏆</Title>

            {myScoreEntry && (
              <Box
                sx={{
                  ...glassSurfaceSx,
                  p: { xs: 2.5, sm: 3.5 },
                  width: '100%',
                  textAlign: 'center',
                }}
              >
                <Stack spacing={1} alignItems="center">
                  <Box
                    sx={{
                      width: 52,
                      height: 52,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundImage: SECONDARY_BADGE_GRADIENT,
                      border: '2px solid rgba(255, 255, 255, 0.55)',
                      color: '#ffffff',
                      fontWeight: 900,
                      fontSize: '1.2rem',
                    }}
                  >
                    {myScoreEntry.rank}º
                  </Box>
                  <Typography
                    variant="h4"
                    sx={{
                      fontWeight: 900,
                      color: '#ffffff',
                      textShadow: '0 2px 4px rgba(15, 23, 42, 0.25)',
                      fontSize: { xs: '1.5rem', sm: '2rem' },
                    }}
                  >
                    Você terminou em {myScoreEntry.rank}º Lugar!
                  </Typography>
                  <Typography
                    variant="h6"
                    sx={{ color: 'rgba(255, 255, 255, 0.92)' }}
                  >
                    Total de {myScoreEntry.score} pontos acumulados
                  </Typography>
                </Stack>
              </Box>
            )}

            <Grid
              container
              spacing={2.5}
              justifyContent="center"
              sx={{ width: '100%' }}
            >
              {scoreboard.slice(0, 3).map((winner) => (
                <Grid size={{ xs: 12, sm: 4 }} key={winner.id}>
                  <Box
                    sx={{
                      ...glassSurfaceSx,
                      p: 2.5,
                      textAlign: 'center',
                      borderTop:
                        winner.rank === 1
                          ? '5px solid #ffd700'
                          : winner.rank === 2
                            ? '5px solid #e2e8f0'
                            : '5px solid #d97706',
                    }}
                  >
                    <Typography variant="h2">
                      {winner.rank === 1
                        ? '👑'
                        : winner.rank === 2
                          ? '🥈'
                          : '🥉'}
                    </Typography>
                    <Typography
                      variant="h5"
                      fontWeight={800}
                      sx={{ color: '#ffffff', mt: 1 }}
                    >
                      {winner.name}
                    </Typography>
                    <Typography
                      variant="h6"
                      sx={{ color: 'rgba(255, 255, 255, 0.9)', mb: 1.5 }}
                    >
                      {winner.score} pts
                    </Typography>
                    <Chip
                      label={`${winner.rank}º Lugar`}
                      color={winner.rank === 1 ? 'warning' : 'default'}
                      sx={{
                        fontWeight: 800,
                        ...(winner.rank !== 1 && {
                          bgcolor: 'rgba(255, 255, 255, 0.22)',
                          color: '#ffffff',
                        }),
                      }}
                    />
                  </Box>
                </Grid>
              ))}
            </Grid>

            <Typography
              variant="body2"
              sx={{
                color: 'rgba(255, 255, 255, 0.88)',
                fontStyle: 'italic',
                textAlign: 'center',
              }}
            >
              {roomExit
                ? 'A sala foi encerrada. Obrigado por jogar!'
                : 'Aguardando o anfitrião reiniciar a partida...'}
            </Typography>
          </Stack>
        )}
      </PageShell>
    </>
  );
};
