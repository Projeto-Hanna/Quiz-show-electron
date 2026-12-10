import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Clock, ListChecks, Play, RotateCcw } from 'lucide-react';
import {
  Box,
  Button as MuiButton,
  ButtonBase,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';

import type { Question, UserAnswer } from '../../types';
import { useSettings } from '../../context/useSettings';
import {
  getActionIconBadgeSx,
  getPrimaryActionSx,
  ghostActionSx,
  glassSurfaceSx,
  PRIMARY_BADGE_GRADIENT,
  SECONDARY_BADGE_GRADIENT,
} from '../../utils/glassStyles';
import { CountdownScreen } from '../CountdownScreen';
import { OptionsGrid } from '../OptionsGrid';
import { PageShell } from '../PageShell';
import { QuestionHeader } from '../QuestionHeader';
import { Title } from '../Title';
import { VictoryScreen } from '../VictoryScreen';

type Props = {
  questions: Question[];
  timePerQuestionInSeconds?: number;
  backTo?: string;
};

type GamePhase = 'waiting' | 'countdown' | 'playing';

const POINTS_PER_ANSWER = 100;
const COUNTDOWN_START = 3;

export const GameInstance = ({
  questions,
  timePerQuestionInSeconds: customTime,
  backTo = '/',
}: Props) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const {
    settings: {
      timePerQuestionInSeconds: settingsTime,
      unansweredQuestionBehavior,
    },
  } = useSettings();

  const timePerQuestionInSeconds = customTime ?? settingsTime;

  const [gamePhase, setGamePhase] = useState<GamePhase>('waiting');
  const [countdownValue, setCountdownValue] = useState<number>(COUNTDOWN_START);

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isGameFinished, setIsGameFinished] = useState<boolean>(false);
  const [totalScore, setTotalScore] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<UserAnswer[]>([]);
  const [questionTimer, setQuestionTimer] = useState<number>(
    timePerQuestionInSeconds,
  );
  const [confirmExitOpen, setConfirmExitOpen] = useState<boolean>(false);
  const timeoutHandledForQuestionRef = useRef<number | null>(null);

  const currentQuestion = questions[currentIndex];
  const isFinished = isGameFinished || questions.length === 0;

  // Countdown effect
  useEffect(() => {
    if (gamePhase !== 'countdown') return;

    if (countdownValue <= 0) {
      const timeoutId = setTimeout(() => setGamePhase('playing'), 0);
      return () => clearTimeout(timeoutId);
    }

    const timerId = setTimeout(() => {
      setCountdownValue((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timerId);
  }, [gamePhase, countdownValue]);

  const handleStartCountdown = () => {
    setCountdownValue(COUNTDOWN_START);
    setGamePhase('countdown');
  };

  const handleTimeout = useCallback(() => {
    if (timeoutHandledForQuestionRef.current === currentIndex) {
      return;
    }
    timeoutHandledForQuestionRef.current = currentIndex;

    if (unansweredQuestionBehavior === 'victory-screen') {
      setIsGameFinished(true);
      return;
    }

    if (currentIndex === questions.length - 1) {
      setIsGameFinished(true);
      return;
    }

    setCurrentIndex((prev) => prev + 1);
    setQuestionTimer(timePerQuestionInSeconds);
  }, [
    currentIndex,
    questions.length,
    timePerQuestionInSeconds,
    unansweredQuestionBehavior,
  ]);

  useEffect(() => {
    if (gamePhase !== 'playing' || isGameFinished) return;

    if (questionTimer <= 0) {
      const timeoutId = setTimeout(() => handleTimeout(), 0);
      return () => clearTimeout(timeoutId);
    }

    const timerId = setInterval(() => {
      setQuestionTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timerId);
  }, [currentIndex, isGameFinished, handleTimeout, gamePhase, questionTimer]);

  const proceedToNextQuestion = (optionIndex: number) => {
    setSelectedAnswers((prev) => [
      ...prev,
      { questionPosition: currentIndex, selectedOption: optionIndex },
    ]);
    const isRightAnswer = currentQuestion.answer === optionIndex;

    if (isRightAnswer) {
      setTotalScore((prev) => prev + POINTS_PER_ANSWER);
    }

    if (currentIndex === questions.length - 1) {
      setIsGameFinished(true);
      return;
    }

    setCurrentIndex((prev) => prev + 1);
    setQuestionTimer(timePerQuestionInSeconds);
  };

  const handleRestart = () => {
    setGamePhase('waiting');
    setCountdownValue(COUNTDOWN_START);
    setCurrentIndex(0);
    setIsGameFinished(false);
    setTotalScore(0);
    setSelectedAnswers([]);
    setQuestionTimer(timePerQuestionInSeconds);
    timeoutHandledForQuestionRef.current = null;
  };

  const handleBackClick = () => {
    if (!isFinished && (gamePhase === 'playing' || gamePhase === 'countdown')) {
      setConfirmExitOpen(true);
      return;
    }
    navigate(backTo);
  };

  const primaryActionSx = getPrimaryActionSx(theme);
  const actionBadgeSx = getActionIconBadgeSx(theme);

  const bottomActions = isFinished ? (
    <>
      <ButtonBase onClick={handleBackClick} sx={ghostActionSx}>
        <ArrowLeft size={18} />
        <span>Voltar</span>
      </ButtonBase>

      <ButtonBase onClick={handleRestart} sx={primaryActionSx}>
        <Box className="action-icon-badge" sx={actionBadgeSx}>
          <RotateCcw size={17} />
        </Box>
        <span>Recomeçar Quiz</span>
      </ButtonBase>
    </>
  ) : gamePhase === 'waiting' ? (
    <>
      <ButtonBase onClick={handleBackClick} sx={ghostActionSx}>
        <ArrowLeft size={18} />
        <span>Voltar</span>
      </ButtonBase>

      <ButtonBase onClick={handleStartCountdown} sx={primaryActionSx}>
        <Box className="action-icon-badge" sx={actionBadgeSx}>
          <Play size={17} />
        </Box>
        <span>Começar!</span>
      </ButtonBase>
    </>
  ) : (
    <ButtonBase onClick={handleBackClick} sx={ghostActionSx}>
      <ArrowLeft size={18} />
      <span>Sair da partida</span>
    </ButtonBase>
  );

  return (
    <>
      <PageShell
        stickyBottomBar={isFinished}
        bottomActions={bottomActions}
        maxWidth={980}
      >
        {isFinished ? (
          <VictoryScreen
            selectedAnswers={selectedAnswers}
            questions={questions}
            points={totalScore}
            onRestart={handleRestart}
            hideRestartButton
          />
        ) : gamePhase === 'waiting' ? (
          <Stack spacing={3.5} alignItems="center" width="100%">
            <Title variant="h2">Preparar!</Title>

            <Box
              sx={{
                ...glassSurfaceSx,
                width: 'min(620px, 100%)',
                p: { xs: 2.5, sm: 4 },
              }}
            >
              <Stack spacing={3} alignItems="center">
                <Stack spacing={0.5} alignItems="center" textAlign="center">
                  <Typography
                    variant="h5"
                    sx={{
                      color: '#ffffff',
                      fontWeight: 800,
                      fontSize: { xs: '1.25rem', sm: '1.55rem' },
                      letterSpacing: '0.05em',
                      textTransform: 'uppercase',
                      textShadow: '0 2px 4px rgba(15, 23, 42, 0.25)',
                    }}
                  >
                    Resumo do Quiz
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: 'rgba(255, 255, 255, 0.86)',
                      fontSize: { xs: '0.9rem', sm: '0.98rem' },
                      fontWeight: 500,
                    }}
                  >
                    Confira os detalhes antes de iniciar
                  </Typography>
                </Stack>

                <Box
                  sx={{
                    width: '100%',
                    display: 'grid',
                    gridTemplateColumns: {
                      xs: '1fr',
                      sm: 'repeat(2, minmax(0, 1fr))',
                    },
                    gap: { xs: 2, sm: 2.5 },
                  }}
                >
                  <Box
                    sx={{
                      p: 2.5,
                      borderRadius: 'calc(var(--app-radius, 12px) + 2px)',
                      backgroundColor: 'rgba(255, 255, 255, 0.14)',
                      border: '1px solid rgba(255, 255, 255, 0.28)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 1.25,
                    }}
                  >
                    <Box
                      sx={{
                        width: 54,
                        height: 54,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundImage: SECONDARY_BADGE_GRADIENT,
                        border: '2px solid rgba(255, 255, 255, 0.55)',
                        color: '#ffffff',
                        boxShadow: '0 8px 18px rgba(15, 23, 42, 0.22)',
                      }}
                    >
                      <ListChecks size={26} />
                    </Box>
                    <Typography
                      variant="h4"
                      sx={{
                        fontWeight: 900,
                        color: '#ffffff',
                        textShadow: '0 1px 3px rgba(15, 23, 42, 0.25)',
                      }}
                    >
                      {questions.length}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        color: 'rgba(255, 255, 255, 0.9)',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                      }}
                    >
                      {questions.length === 1 ? 'Pergunta' : 'Perguntas'}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      p: 2.5,
                      borderRadius: 'calc(var(--app-radius, 12px) + 2px)',
                      backgroundColor: 'rgba(255, 255, 255, 0.14)',
                      border: '1px solid rgba(255, 255, 255, 0.28)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 1.25,
                    }}
                  >
                    <Box
                      sx={{
                        width: 54,
                        height: 54,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundImage: PRIMARY_BADGE_GRADIENT,
                        border: '2px solid rgba(255, 255, 255, 0.55)',
                        color: '#ffffff',
                        boxShadow: '0 8px 18px rgba(15, 23, 42, 0.22)',
                      }}
                    >
                      <Clock size={26} />
                    </Box>
                    <Typography
                      variant="h4"
                      sx={{
                        fontWeight: 900,
                        color: '#ffffff',
                        textShadow: '0 1px 3px rgba(15, 23, 42, 0.25)',
                      }}
                    >
                      {timePerQuestionInSeconds}s
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        color: 'rgba(255, 255, 255, 0.9)',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                      }}
                    >
                      Por pergunta
                    </Typography>
                  </Box>
                </Box>
              </Stack>
            </Box>
          </Stack>
        ) : gamePhase === 'countdown' ? (
          <CountdownScreen countdownValue={countdownValue} />
        ) : (
          <Stack
            spacing={{ xs: 2.5, sm: 3.5 }}
            alignItems="center"
            width="100%"
          >
            <QuestionHeader
              currentQuestionIndex={currentIndex}
              totalQuestions={questions.length}
              remainingTime={questionTimer}
              timeLimit={timePerQuestionInSeconds}
              totalScore={totalScore}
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
                  label={`Pergunta ${currentIndex + 1} de ${questions.length}`}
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
              onSelect={proceedToNextQuestion}
            />
          </Stack>
        )}
      </PageShell>

      <Dialog
        open={confirmExitOpen}
        onClose={() => setConfirmExitOpen(false)}
        aria-labelledby="exit-game-dialog-title"
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle id="exit-game-dialog-title" sx={{ fontWeight: 800 }}>
          Sair da partida?
        </DialogTitle>
        <DialogContent dividers>
          <Typography variant="body1">
            Se você voltar agora, o progresso desta partida será perdido.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <MuiButton
            onClick={() => setConfirmExitOpen(false)}
            variant="outlined"
          >
            Continuar jogando
          </MuiButton>
          <MuiButton
            onClick={() => navigate(backTo)}
            variant="contained"
            color="error"
          >
            Sair
          </MuiButton>
        </DialogActions>
      </Dialog>
    </>
  );
};
