import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Avatar,
  Box,
  Button as MuiButton,
  ButtonBase,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  Play,
  RotateCcw,
  SkipForward,
  Trophy,
  Users,
  XCircle,
} from 'lucide-react';

import {
  Button,
  PageShell,
  Subtitle,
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
  PRIMARY_BADGE_GRADIENT,
  SAFE_RADIUS,
} from '../../utils/glassStyles';
import { getSocket } from '../../services/socket';
import { getSyncCountdown } from '../../utils/syncTimer';
import { useLobbyRoster, type RosterEvent } from '../../utils/lobbyRoster';
import { clearHostToken, getHostToken } from '../../utils/hostSession';
import { useAutoRedirect } from '../../utils/useAutoRedirect';
import { useSettings } from '../../context/useSettings';
import type {
  LobbyCounts,
  LobbySummary,
  MultiplayerPlayer,
  MultiplayerQuestion,
  RoomSyncState,
  RoundResult,
  ScoreboardEntry,
} from '../../types';

type HostPhase =
  | 'LOBBY'
  | 'COUNTDOWN'
  | 'QUESTION'
  | 'ROUND_RESULT'
  | 'SCOREBOARD'
  | 'FINISHED';

const SESSION_LOST_REDIRECT_SECONDS = 5;

export const HostDashboard = () => {
  const theme = useTheme();
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();

  const [phase, setPhase] = useState<HostPhase>('LOBBY');
  const [confirmAction, setConfirmAction] = useState<'cancel' | 'end' | null>(
    null,
  );
  const [countdownValue, setCountdownValue] = useState<number>(3);
  const {
    players,
    playersRef,
    replacePlayers: setPlayers,
    applyEvent: applyRosterEvent,
  } = useLobbyRoster();
  const [maxPlayers, setMaxPlayers] = useState<number>(10);
  const [currentQuestion, setCurrentQuestion] =
    useState<MultiplayerQuestion | null>(null);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [activePlayersCount, setActivePlayersCount] = useState(0);
  const [remainingTime, setRemainingTime] = useState(15);
  const [roundResult, setRoundResult] = useState<RoundResult | null>(null);
  const [scoreboard, setScoreboard] = useState<ScoreboardEntry[]>([]);
  const [copiedNotification, setCopiedNotification] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [sessionLost, setSessionLost] = useState<{
    title: string;
    message: string;
  } | null>(null);
  const isSessionLostRef = useRef(false);
  const [isAnswerRevealed, setIsAnswerRevealed] = useState(false);
  const [isStartingGame, setIsStartingGame] = useState(false);

  const { settings } = useSettings();
  const allAnsweredBehaviorRef = useRef(
    settings.multiplayerAllAnsweredBehavior,
  );

  useEffect(() => {
    allAnsweredBehaviorRef.current = settings.multiplayerAllAnsweredBehavior;
  }, [settings.multiplayerAllAnsweredBehavior]);

  const hasEndedRoundRef = useRef(false);
  const deadlineRef = useRef<number>(0);

  const getStoredHostToken = () => getHostToken(roomId);

  useEffect(() => {
    if (!roomId) return;
    const socket = getSocket();

    const rejoinHost = () => {
      if (isSessionLostRef.current) return;
      const hostToken = getHostToken(roomId);
      if (!hostToken) {
        // Without a host token there is nothing to recover: go back to the menu.
        navigate('/', { replace: true });
        return;
      }

      socket.emit(
        'host:rejoin_room',
        { roomId, hostToken },
        (res: {
          success: boolean;
          summary?: LobbySummary;
          sync?: RoomSyncState;
          error?: string;
        }) => {
          if (res.success && res.summary) {
            setPlayers(res.summary.players);
            if (res.summary.maxPlayers) {
              setMaxPlayers(res.summary.maxPlayers);
            }

            const sync = res.sync;
            if (sync) {
              if (sync.status === 'LOBBY') {
                // A start request may have been lost with the old connection
                setIsStartingGame(false);
                setPhase('LOBBY');
              } else if (sync.status === 'COUNTDOWN') {
                setPhase('COUNTDOWN');
              } else if (sync.status === 'QUESTION') {
                if (sync.currentQuestion) {
                  const { deadline, remainingSeconds } = getSyncCountdown(sync);
                  deadlineRef.current = deadline;
                  setCurrentQuestion(sync.currentQuestion);
                  setRemainingTime(remainingSeconds);
                  setAnsweredCount(sync.answeredCount ?? 0);
                  const connectedCount = res.summary.players.filter(
                    (p) => p.connected !== false,
                  ).length;
                  setActivePlayersCount(
                    connectedCount || res.summary.players.length,
                  );
                  hasEndedRoundRef.current = false;
                }
                setPhase('QUESTION');
              } else if (sync.status === 'ROUND_RESULT') {
                if (sync.currentQuestion) {
                  setCurrentQuestion(sync.currentQuestion);
                }
                if (sync.roundResult) {
                  setRoundResult(sync.roundResult);
                }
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
            } else if (res.summary.status === 'LOBBY') {
              setIsStartingGame(false);
              setPhase('LOBBY');
            }
          } else {
            // The room no longer exists (expired, server restarted) or the token
            // is invalid: nothing to recover, so show why and leave to the menu.
            // Only this room's token is cleared; other rooms stay untouched.
            isSessionLostRef.current = true;
            clearHostToken(roomId);
            setSessionLost({
              title: 'Sala Indisponível',
              message:
                res.error || 'Não foi possível reconectar à sala como host.',
            });
          }
        },
      );
    };

    const handleConnect = () => {
      rejoinHost();
    };

    if (socket.connected) {
      rejoinHost();
    }

    // If an incremental roster event was missed, fetch the full list again.
    let resyncTimer: ReturnType<typeof setTimeout> | undefined;
    const handleRosterEvent = (event: RosterEvent) => {
      const consistent = applyRosterEvent(event);
      if (event.summary?.maxPlayers) {
        setMaxPlayers(event.summary.maxPlayers);
      }
      if (!consistent && !resyncTimer) {
        resyncTimer = setTimeout(() => {
          resyncTimer = undefined;
          rejoinHost();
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
      setIsStartingGame(false);
      setCountdownValue(typeof data?.seconds === 'number' ? data.seconds : 3);
      setPhase('COUNTDOWN');
    };

    const handleQuestionStarted = (data: { question: MultiplayerQuestion }) => {
      const limit = data.question.timeLimit || 15;
      deadlineRef.current = Date.now() + limit * 1000;
      setCurrentQuestion(data.question);
      setAnsweredCount(0);
      const connectedCount = playersRef.current.filter(
        (p) => p.connected !== false,
      ).length;
      setActivePlayersCount(connectedCount || playersRef.current.length);
      setRemainingTime(limit);
      hasEndedRoundRef.current = false;
      setIsAnswerRevealed(false);
      setPhase('QUESTION');
    };

    const handleAnswerProgress = (data: {
      totalAnswered: number;
      totalPlayers: number;
      allAnswered: boolean;
    }) => {
      setAnsweredCount(data.totalAnswered);
      setActivePlayersCount(data.totalPlayers);

      if (
        data.allAnswered &&
        allAnsweredBehaviorRef.current === 'next-question' &&
        !hasEndedRoundRef.current
      ) {
        hasEndedRoundRef.current = true;
        const socket = getSocket();
        const hostToken = getHostToken(roomId);
        socket.emit('host:end_round', { roomId, hostToken });
      }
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
      setIsStartingGame(false);
      setPlayers(data.summary.players);
      if (data.summary?.maxPlayers) {
        setMaxPlayers(data.summary.maxPlayers);
      }
      setCurrentQuestion(null);
      setRoundResult(null);
      setScoreboard([]);
      setCountdownValue(3);
      setAnsweredCount(0);
      hasEndedRoundRef.current = false;
    };

    // The server closed the room on its own (e.g. inactivity cleanup).
    const handleRoomClosed = (data: { reason?: string }) => {
      if (isSessionLostRef.current) return;
      isSessionLostRef.current = true;
      clearHostToken(roomId);
      setSessionLost({
        title: 'Sala Encerrada',
        message: data?.reason || 'A sala foi encerrada pelo servidor.',
      });
    };

    socket.on('connect', handleConnect);
    socket.on('room:closed', handleRoomClosed);
    socket.on('room:player_joined', handlePlayerJoined);
    socket.on('room:player_left', handlePlayerLeft);
    socket.on('room:player_connection', handlePlayerConnection);
    socket.on('game:countdown', handleCountdown);
    socket.on('game:question_started', handleQuestionStarted);
    socket.on('game:answer_progress', handleAnswerProgress);
    socket.on('game:round_result', handleRoundResult);
    socket.on('game:scoreboard', handleScoreboard);
    socket.on('game:finished', handleFinished);
    socket.on('game:reset_to_lobby', handleResetToLobby);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('room:closed', handleRoomClosed);
      socket.off('room:player_joined', handlePlayerJoined);
      socket.off('room:player_left', handlePlayerLeft);
      socket.off('room:player_connection', handlePlayerConnection);
      socket.off('game:countdown', handleCountdown);
      socket.off('game:question_started', handleQuestionStarted);
      socket.off('game:answer_progress', handleAnswerProgress);
      socket.off('game:round_result', handleRoundResult);
      socket.off('game:scoreboard', handleScoreboard);
      socket.off('game:finished', handleFinished);
      socket.off('game:reset_to_lobby', handleResetToLobby);
      if (resyncTimer) clearTimeout(resyncTimer);
    };
  }, [roomId, navigate, setPlayers, applyRosterEvent, playersRef]);

  // Host countdown effect
  useEffect(() => {
    if (phase !== 'COUNTDOWN') return;

    if (countdownValue <= 0) return;

    const timer = setTimeout(() => {
      setCountdownValue((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [phase, countdownValue]);

  // Host question timer countdown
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

  const handleLeaveLostSession = () => {
    navigate('/', { replace: true });
  };

  // Leave automatically shortly after showing why the room is unavailable
  const { remainingSeconds: sessionLostRemaining } = useAutoRedirect(
    Boolean(sessionLost),
    SESSION_LOST_REDIRECT_SECONDS,
    handleLeaveLostSession,
  );

  const handleCopyCode = () => {
    if (roomId) {
      navigator.clipboard.writeText(roomId);
      setCopiedNotification(true);
      setTimeout(() => setCopiedNotification(false), 2500);
    }
  };

  const handleKickPlayer = (playerId: string) => {
    const socket = getSocket();
    const hostToken = getStoredHostToken();
    socket.emit(
      'host:kick_player',
      { roomId, hostToken, playerId },
      (res: { success: boolean; summary?: LobbySummary; error?: string }) => {
        if (res?.success && res.summary) {
          setPlayers(res.summary.players);
          if (res.summary.maxPlayers) {
            setMaxPlayers(res.summary.maxPlayers);
          }
        } else if (res?.error) {
          setErrorMessage(res.error);
        }
      },
    );
  };

  const connectedPlayersCount = players.filter(
    (p) => p.connected !== false,
  ).length;
  const disconnectedPlayersCount = players.length - connectedPlayersCount;

  const handleStartGame = () => {
    if (isStartingGame) return;

    if (connectedPlayersCount === 0) {
      setErrorMessage(
        'Aguarde ao menos 1 participante conectado para iniciar a partida.',
      );
      return;
    }

    setIsStartingGame(true);
    const socket = getSocket();
    const hostToken = getStoredHostToken();
    socket.emit(
      'host:start_game',
      { roomId, hostToken },
      (res: { success: boolean; error?: string }) => {
        if (!res?.success) {
          setIsStartingGame(false);
          setErrorMessage(res?.error || 'Erro ao iniciar partida.');
        }
      },
    );
  };

  const handleEndRoundNow = () => {
    hasEndedRoundRef.current = true;
    const socket = getSocket();
    const hostToken = getStoredHostToken();
    socket.emit('host:end_round', { roomId, hostToken });
  };

  const handleShowScoreboard = () => {
    const socket = getSocket();
    const hostToken = getStoredHostToken();
    socket.emit('host:show_scoreboard', { roomId, hostToken });
  };

  const handleNextQuestion = () => {
    const socket = getSocket();
    const hostToken = getStoredHostToken();
    socket.emit(
      'host:next_question',
      { roomId, hostToken },
      (res: { success: boolean; finished?: boolean }) => {
        if (res?.finished) {
          setPhase('FINISHED');
        }
      },
    );
  };

  const handleEndGameEarly = () => {
    const socket = getSocket();
    const hostToken = getStoredHostToken();
    socket.emit('host:end_game', { roomId, hostToken });
  };

  const closeRoomAndNavigate = (path: string) => {
    const socket = getSocket();
    const hostToken = getStoredHostToken();
    socket.emit('host:cancel_room', { roomId, hostToken });
    clearHostToken(roomId);
    navigate(path);
  };

  const handleCancelRoom = () => closeRoomAndNavigate('/multiplayer');

  // Leaving after the game ends must close the room on the server too; otherwise
  // it lingers for an hour with this socket still registered as its Host.
  const handleLeaveFinishedRoom = () => closeRoomAndNavigate('/');

  const handleRestartGame = () => {
    const socket = getSocket();
    const hostToken = getStoredHostToken();
    socket.emit(
      'host:restart_game',
      { roomId, hostToken },
      (res: { success: boolean; summary?: LobbySummary; error?: string }) => {
        if (!res?.success) {
          setErrorMessage(res?.error || 'Erro ao reiniciar partida.');
        }
      },
    );
  };

  const primaryActionSx = getPrimaryActionSx(theme);
  const actionBadgeSx = getActionIconBadgeSx(theme);

  const renderBottomActions = () => {
    switch (phase) {
      case 'LOBBY':
        return (
          <>
            <ButtonBase onClick={handleCancelRoom} sx={ghostActionSx}>
              <ArrowLeft size={18} />
              <span>Cancelar Sala</span>
            </ButtonBase>

            <ButtonBase
              onClick={handleStartGame}
              disabled={connectedPlayersCount === 0 || isStartingGame}
              sx={primaryActionSx}
            >
              <Box className="action-icon-badge" sx={actionBadgeSx}>
                <Play size={17} />
              </Box>
              <span>
                {`Iniciar (${connectedPlayersCount} ${connectedPlayersCount === 1 ? 'Jogador' : 'Jogadores'})`}
              </span>
            </ButtonBase>
          </>
        );
      case 'COUNTDOWN':
        return (
          <ButtonBase
            onClick={() => setConfirmAction('cancel')}
            sx={ghostActionSx}
          >
            <ArrowLeft size={18} />
            <span>Cancelar Sala</span>
          </ButtonBase>
        );
      case 'QUESTION':
        return (
          <>
            <ButtonBase
              onClick={() => setIsAnswerRevealed((prev) => !prev)}
              sx={ghostActionSx}
            >
              {isAnswerRevealed ? <EyeOff size={18} /> : <Eye size={18} />}
              <span>
                {isAnswerRevealed ? 'Ocultar Resposta' : 'Revelar Resposta'}
              </span>
            </ButtonBase>

            <ButtonBase onClick={handleEndRoundNow} sx={primaryActionSx}>
              <Box className="action-icon-badge" sx={actionBadgeSx}>
                <SkipForward size={17} />
              </Box>
              <span>Encerrar Tempo</span>
            </ButtonBase>
          </>
        );
      case 'ROUND_RESULT':
        return (
          <>
            <ButtonBase onClick={handleShowScoreboard} sx={ghostActionSx}>
              <Trophy size={18} />
              <span>Ver Placar Geral</span>
            </ButtonBase>

            <ButtonBase onClick={handleNextQuestion} sx={primaryActionSx}>
              <Box className="action-icon-badge" sx={actionBadgeSx}>
                <SkipForward size={17} />
              </Box>
              <span>
                {roundResult?.hasMoreQuestions
                  ? 'Próxima Pergunta'
                  : 'Finalizar Jogo'}
              </span>
            </ButtonBase>
          </>
        );
      case 'SCOREBOARD':
        return (
          <>
            <ButtonBase
              onClick={() => setConfirmAction('end')}
              sx={ghostActionSx}
            >
              <ArrowLeft size={18} />
              <span>Encerrar Partida</span>
            </ButtonBase>

            <ButtonBase onClick={handleNextQuestion} sx={primaryActionSx}>
              <Box className="action-icon-badge" sx={actionBadgeSx}>
                <SkipForward size={17} />
              </Box>
              <span>Próxima Pergunta</span>
            </ButtonBase>
          </>
        );
      case 'FINISHED':
        return (
          <>
            <ButtonBase onClick={handleLeaveFinishedRoom} sx={ghostActionSx}>
              <ArrowLeft size={18} />
              <span>Voltar ao Menu</span>
            </ButtonBase>

            <ButtonBase onClick={handleRestartGame} sx={primaryActionSx}>
              <Box className="action-icon-badge" sx={actionBadgeSx}>
                <RotateCcw size={17} />
              </Box>
              <span>Reiniciar Partida</span>
            </ButtonBase>
          </>
        );
    }
  };

  const isStickyBottom =
    phase === 'ROUND_RESULT' || phase === 'SCOREBOARD' || phase === 'FINISHED';

  return (
    <>
      <Dialog
        open={Boolean(sessionLost)}
        onClose={handleLeaveLostSession}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Text fontWeight="bold" variant="h5">
            {sessionLost?.title}
          </Text>
        </DialogTitle>
        <DialogContent dividers>
          <Text>{sessionLost?.message}</Text>
          <Text variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Você será levado ao menu principal em {sessionLostRemaining}{' '}
            {sessionLostRemaining === 1 ? 'segundo' : 'segundos'}.
          </Text>
        </DialogContent>
        <DialogActions>
          <Button size="small" fitContent onClick={handleLeaveLostSession}>
            Ir para o Menu
          </Button>
        </DialogActions>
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

      <Dialog
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 800 }}>
          {confirmAction === 'cancel' ? 'Cancelar sala?' : 'Encerrar partida?'}
        </DialogTitle>
        <DialogContent dividers>
          <Typography variant="body1">
            {confirmAction === 'cancel'
              ? 'A sala será fechada e todos os jogadores serão desconectados.'
              : 'A partida será finalizada agora e exibirá o pódio com a pontuação atual.'}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <MuiButton onClick={() => setConfirmAction(null)} variant="outlined">
            Continuar
          </MuiButton>
          <MuiButton
            onClick={() => {
              const action = confirmAction;
              setConfirmAction(null);
              if (action === 'cancel') {
                handleCancelRoom();
              } else {
                handleEndGameEarly();
              }
            }}
            variant="contained"
            color="error"
          >
            {confirmAction === 'cancel' ? 'Cancelar Sala' : 'Encerrar'}
          </MuiButton>
        </DialogActions>
      </Dialog>

      <PageShell
        stickyBottomBar={isStickyBottom}
        bottomActions={renderBottomActions()}
        maxWidth={1020}
      >
        {/* --- PHASE 1: LOBBY --- */}
        {phase === 'LOBBY' && (
          <Stack spacing={3} sx={{ width: '100%', alignItems: 'center' }}>
            <Title variant="h2">Painel do Host</Title>

            <Box
              sx={{
                ...glassSurfaceSx,
                width: '100%',
                p: { xs: 2.5, sm: 4 },
                textAlign: 'center',
              }}
            >
              <Stack spacing={2.5} alignItems="center">
                <Typography
                  variant="overline"
                  sx={{
                    color: 'rgba(255, 255, 255, 0.88)',
                    fontWeight: 800,
                    fontSize: '0.88rem',
                    letterSpacing: '0.1em',
                  }}
                >
                  Código de Convite da Sala
                </Typography>

                <Box
                  onClick={handleCopyCode}
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 2,
                    bgcolor: 'rgba(255, 255, 255, 0.94)',
                    border: '3px dashed rgba(255, 255, 255, 0.85)',
                    borderRadius: SAFE_RADIUS,
                    px: { xs: 3, sm: 4.5 },
                    py: 1.25,
                    cursor: 'pointer',
                    boxShadow: '0 10px 26px rgba(15, 23, 42, 0.22)',
                    transition: 'transform 180ms ease',
                    '&:hover': { transform: 'scale(1.04)' },
                  }}
                >
                  <Typography
                    variant="h1"
                    fontWeight="bold"
                    sx={{
                      fontFamily: 'Anton, sans-serif',
                      letterSpacing: '8px',
                      color: 'primary.main',
                      fontSize: 'clamp(40px, 7vw, 68px)',
                      lineHeight: 1.05,
                    }}
                  >
                    {roomId}
                  </Typography>
                  {copiedNotification ? (
                    <Check size={32} color="#2e7d32" />
                  ) : (
                    <Copy size={32} color="var(--app-primary)" />
                  )}
                </Box>

                <Typography
                  variant="body1"
                  sx={{
                    color: 'rgba(255, 255, 255, 0.92)',
                    fontWeight: 500,
                  }}
                >
                  {copiedNotification
                    ? 'Código copiado para a área de transferência!'
                    : 'Clique no código para copiar e enviar aos participantes'}
                </Typography>

                <Stack direction="row" spacing={1.25} alignItems="center">
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundImage: PRIMARY_BADGE_GRADIENT,
                      border: '2px solid rgba(255, 255, 255, 0.5)',
                      color: '#ffffff',
                    }}
                  >
                    <Users size={18} />
                  </Box>
                  <Typography
                    variant="h6"
                    sx={{ fontWeight: 800, color: '#ffffff' }}
                  >
                    Conectados: {connectedPlayersCount} / {maxPlayers}
                  </Typography>
                  {disconnectedPlayersCount > 0 && (
                    <Typography
                      variant="body2"
                      sx={{ color: 'rgba(255, 255, 255, 0.8)' }}
                    >
                      ({disconnectedPlayersCount} reconectando…)
                    </Typography>
                  )}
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
              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 1.5,
                  justifyContent: 'center',
                  alignContent: 'flex-start',
                  minHeight: 88,
                  maxHeight: 280,
                  overflowY: 'auto',
                  p: 1,
                  width: '100%',
                }}
              >
                {players.length === 0 ? (
                  <Typography
                    variant="body1"
                    color="text.secondary"
                    sx={{ fontStyle: 'italic', my: 'auto' }}
                  >
                    Aguardando jogadores entrarem com o código...
                  </Typography>
                ) : (
                  players.map((p, idx) => (
                    <Chip
                      key={p.id}
                      avatar={
                        <Avatar sx={{ bgcolor: 'primary.main', color: '#fff' }}>
                          {idx + 1}
                        </Avatar>
                      }
                      label={
                        p.connected === false
                          ? `${p.name} (desconectado)`
                          : p.name
                      }
                      color={p.connected === false ? 'default' : 'primary'}
                      variant="outlined"
                      onDelete={() => handleKickPlayer(p.id)}
                      title="Expulsar jogador"
                      sx={{
                        fontSize: '1.05rem',
                        py: 2.3,
                        px: 0.75,
                        opacity: p.connected === false ? 0.55 : 1,
                      }}
                    />
                  ))
                )}
              </Box>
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
              answeredCount={answeredCount}
              playersCount={activePlayersCount || players.length}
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

            <OptionsGrid
              options={currentQuestion.options}
              correctAnswer={
                isAnswerRevealed ? currentQuestion.answer : undefined
              }
              disabled={true}
            />
          </Stack>
        )}

        {/* --- PHASE 4: ROUND RESULT --- */}
        {phase === 'ROUND_RESULT' && roundResult && (
          <Stack spacing={3} sx={{ width: '100%' }} alignItems="center">
            <Title variant="h2">Fim da Rodada!</Title>

            <Paper
              elevation={4}
              sx={{
                p: { xs: 2, sm: 3.5 },
                borderRadius: CARD_RADIUS,
                width: '100%',
              }}
            >
              <Subtitle>Resumo das Respostas</Subtitle>

              {currentQuestion && (
                <Box
                  mt={2.5}
                  mb={3}
                  p={{ xs: 2, sm: 3 }}
                  sx={{
                    bgcolor:
                      'color-mix(in srgb, var(--app-text) 4%, var(--app-surface))',
                    borderRadius: SAFE_RADIUS,
                    border: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <Text
                    variant="h5"
                    fontWeight="bold"
                    textAlign="center"
                    sx={{ mb: 2 }}
                  >
                    {currentQuestion.question}
                  </Text>
                  <Grid container spacing={2} justifyContent="center">
                    {currentQuestion.options.map((option, idx) => {
                      const isCorrect = idx === roundResult.correctAnswerIndex;
                      const letter = String.fromCharCode(65 + idx);

                      const totalVotes = roundResult.playerResults.filter(
                        (pr) => pr.answered,
                      ).length;
                      const optionVotes = roundResult.playerResults.filter(
                        (pr) => pr.optionIndex === idx,
                      ).length;
                      const percentage =
                        totalVotes > 0
                          ? Math.round((optionVotes / totalVotes) * 100)
                          : 0;

                      return (
                        <Grid size={{ xs: 12, sm: 6 }} key={idx}>
                          <Box
                            sx={{
                              p: 1.5,
                              borderRadius: SAFE_RADIUS,
                              bgcolor: isCorrect
                                ? 'color-mix(in srgb, #4caf50 14%, var(--app-surface))'
                                : 'background.paper',
                              border: '1px solid',
                              borderColor: isCorrect ? '#4caf50' : 'divider',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 1.5,
                            }}
                          >
                            <Box display="flex" alignItems="center" gap={1.5}>
                              {isCorrect ? (
                                <CheckCircle2 size={20} color="#4caf50" />
                              ) : (
                                <Box
                                  sx={{
                                    width: 20,
                                    height: 20,
                                    borderRadius: '50%',
                                    border: '2px solid var(--app-border)',
                                  }}
                                />
                              )}
                              <Text
                                variant="h6"
                                fontWeight={isCorrect ? 'bold' : 'regular'}
                                color={isCorrect ? '#2e7d32' : 'text.primary'}
                              >
                                <strong>{letter}.</strong> {option}
                              </Text>
                            </Box>

                            <Text
                              variant="body1"
                              fontWeight="bold"
                              color={isCorrect ? '#2e7d32' : 'text.secondary'}
                            >
                              {percentage}% ({optionVotes})
                            </Text>
                          </Box>
                        </Grid>
                      );
                    })}
                  </Grid>
                </Box>
              )}

              <TableContainer
                sx={{
                  maxHeight: 360,
                  overflowX: 'auto',
                  overflowY: 'auto',
                }}
              >
                <Table stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell>Jogador</TableCell>
                      <TableCell align="center">Resultado</TableCell>
                      <TableCell align="right">Pontos na Rodada</TableCell>
                      <TableCell align="right">Pontuação Total</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {roundResult.playerResults.map((pr) => (
                      <TableRow key={pr.id} hover sx={{ '& td': { py: 1.5 } }}>
                        <TableCell>
                          <Typography
                            variant="body1"
                            sx={{
                              fontSize: { xs: '0.95rem', sm: '1.05rem' },
                              fontWeight: 600,
                            }}
                          >
                            {pr.name}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          {pr.isCorrect ? (
                            <Chip
                              icon={<CheckCircle2 size={16} />}
                              label="Acertou!"
                              color="success"
                              size="small"
                            />
                          ) : (
                            <Chip
                              icon={<XCircle size={16} />}
                              label={pr.answered ? 'Errou' : 'Não respondeu'}
                              color="error"
                              size="small"
                            />
                          )}
                        </TableCell>
                        <TableCell align="right">
                          <Typography
                            variant="body1"
                            sx={{
                              fontWeight: pr.pointsEarned > 0 ? 700 : 500,
                              color:
                                pr.pointsEarned > 0
                                  ? 'text.primary'
                                  : 'text.secondary',
                            }}
                          >
                            +{pr.pointsEarned}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography
                            variant="body1"
                            sx={{
                              fontSize: { xs: '0.95rem', sm: '1.05rem' },
                              fontWeight: 800,
                              color: 'primary.main',
                            }}
                          >
                            {pr.totalScore} pts
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Stack>
        )}

        {/* --- PHASE 5: SCOREBOARD --- */}
        {phase === 'SCOREBOARD' && (
          <Stack spacing={3} sx={{ width: '100%' }} alignItems="center">
            <Title variant="h2">Placar Geral</Title>

            <Paper
              elevation={4}
              sx={{
                p: { xs: 2, sm: 3.5 },
                borderRadius: CARD_RADIUS,
                width: '100%',
              }}
            >
              <ScoreboardTable scoreboard={scoreboard} />
            </Paper>
          </Stack>
        )}

        {/* --- PHASE 6: FINISHED (PODIUM) --- */}
        {phase === 'FINISHED' && (
          <Stack spacing={3.5} sx={{ width: '100%', alignItems: 'center' }}>
            <Title variant="h2">Fim de Jogo! 🏆</Title>

            <Grid
              container
              spacing={3}
              justifyContent="center"
              alignItems="flex-end"
              sx={{ width: '100%' }}
            >
              {/* 2nd Place */}
              {scoreboard[1] && (
                <Grid size={{ xs: 12, sm: 4 }} order={{ xs: 2, sm: 1 }}>
                  <Box
                    sx={{
                      ...glassSurfaceSx,
                      p: 3,
                      textAlign: 'center',
                      borderTop: '5px solid #e2e8f0',
                    }}
                  >
                    <Typography variant="h2">🥈</Typography>
                    <Typography
                      variant="h5"
                      fontWeight={800}
                      sx={{ color: '#ffffff', mt: 1 }}
                    >
                      {scoreboard[1].name}
                    </Typography>
                    <Typography
                      variant="h6"
                      sx={{ color: 'rgba(255, 255, 255, 0.9)', mb: 1.5 }}
                    >
                      {scoreboard[1].score} pts
                    </Typography>
                    <Chip
                      label="2º Lugar"
                      sx={{
                        bgcolor: 'rgba(255, 255, 255, 0.22)',
                        color: '#ffffff',
                        fontWeight: 700,
                      }}
                    />
                  </Box>
                </Grid>
              )}

              {/* 1st Place */}
              {scoreboard[0] && (
                <Grid size={{ xs: 12, sm: 4 }} order={{ xs: 1, sm: 2 }}>
                  <Box
                    sx={{
                      ...glassSurfaceSx,
                      p: { xs: 3, sm: 4 },
                      textAlign: 'center',
                      borderTop: '6px solid #ffd700',
                      boxShadow:
                        '0 22px 48px rgba(15, 23, 42, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.55)',
                    }}
                  >
                    <Typography variant="h1">👑</Typography>
                    <Typography
                      variant="h4"
                      fontWeight={900}
                      sx={{
                        color: '#fef08a',
                        textShadow: '0 2px 6px rgba(15, 23, 42, 0.3)',
                        mt: 1,
                      }}
                    >
                      {scoreboard[0].name}
                    </Typography>
                    <Typography
                      variant="h5"
                      fontWeight={800}
                      sx={{ color: '#ffffff', mb: 1.5 }}
                    >
                      {scoreboard[0].score} pts
                    </Typography>
                    <Chip
                      label="CAMPEÃO!"
                      color="warning"
                      sx={{ fontWeight: 800 }}
                    />
                  </Box>
                </Grid>
              )}

              {/* 3rd Place */}
              {scoreboard[2] && (
                <Grid size={{ xs: 12, sm: 4 }} order={{ xs: 3, sm: 3 }}>
                  <Box
                    sx={{
                      ...glassSurfaceSx,
                      p: 3,
                      textAlign: 'center',
                      borderTop: '5px solid #d97706',
                    }}
                  >
                    <Typography variant="h2">🥉</Typography>
                    <Typography
                      variant="h5"
                      fontWeight={800}
                      sx={{ color: '#ffffff', mt: 1 }}
                    >
                      {scoreboard[2].name}
                    </Typography>
                    <Typography
                      variant="h6"
                      sx={{ color: 'rgba(255, 255, 255, 0.9)', mb: 1.5 }}
                    >
                      {scoreboard[2].score} pts
                    </Typography>
                    <Chip
                      label="3º Lugar"
                      sx={{
                        bgcolor: 'rgba(255, 255, 255, 0.22)',
                        color: '#ffffff',
                        fontWeight: 700,
                      }}
                    />
                  </Box>
                </Grid>
              )}
            </Grid>

            {/* Other participants */}
            {scoreboard.length > 3 && (
              <Paper
                elevation={4}
                sx={{
                  p: { xs: 2, sm: 3 },
                  width: '100%',
                  maxWidth: 640,
                  borderRadius: CARD_RADIUS,
                }}
              >
                <Typography variant="h6" fontWeight="bold" mb={2}>
                  Demais Participantes
                </Typography>
                <Stack
                  spacing={1}
                  sx={{ maxHeight: 280, overflowY: 'auto', pr: 0.5 }}
                >
                  {scoreboard.slice(3).map((p) => (
                    <Box
                      key={p.id}
                      display="flex"
                      justifyContent="space-between"
                      p={1.5}
                      sx={{
                        bgcolor:
                          'color-mix(in srgb, var(--app-text) 5%, var(--app-surface))',
                        borderRadius: SAFE_RADIUS,
                      }}
                    >
                      <Typography fontWeight={600}>
                        {p.rank}º. {p.name}
                      </Typography>
                      <Typography fontWeight="bold" color="primary.main">
                        {p.score} pts
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </Paper>
            )}
          </Stack>
        )}
      </PageShell>
    </>
  );
};
