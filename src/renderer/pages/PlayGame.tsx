import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Alert,
  Box,
  ButtonBase,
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
  GameInstance,
  PageShell,
  Title,
  Text,
  QuestionSourceSelector,
  TimePerQuestionSelector,
} from '../components';
import type { QuestionSourceSelectorHandle } from '../components/QuestionSourceSelector';
import { useSettings } from '../context/useSettings';
import type { Question } from '../types';
import {
  getActionIconBadgeSx,
  getPrimaryActionSx,
  ghostActionSx,
} from '../utils/glassStyles';

export const PlayGame = () => {
  const theme = useTheme();
  const { settings } = useSettings();
  const [activeQuestions, setActiveQuestions] = useState<Question[] | null>(
    null,
  );
  const [timePerQuestion, setTimePerQuestion] = useState<number>(
    settings.timePerQuestionInSeconds,
  );
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');

  const selectorRef = useRef<QuestionSourceSelectorHandle | null>(null);

  const handleStartGame = () => {
    const validated = selectorRef.current?.validateAndFocus();
    if (!validated) return;
    setActiveQuestions(validated);
  };

  if (activeQuestions) {
    return (
      <GameInstance
        questions={activeQuestions}
        timePerQuestionInSeconds={timePerQuestion}
        backTo="/"
      />
    );
  }

  return (
    <>
      <Dialog
        open={Boolean(errorMessage)}
        onClose={() => setErrorMessage('')}
        aria-labelledby="playgame-error-dialog-title"
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle id="playgame-error-dialog-title">
          <Text fontWeight="bold" textTransform="uppercase" variant="h5">
            Não é possível continuar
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
            <ButtonBase component={Link} to="/" sx={ghostActionSx}>
              <ArrowLeft size={18} />
              <span>Voltar</span>
            </ButtonBase>

            <ButtonBase
              onClick={handleStartGame}
              sx={getPrimaryActionSx(theme)}
            >
              <Box
                className="action-icon-badge"
                sx={getActionIconBadgeSx(theme)}
              >
                <Play size={17} />
              </Box>
              <span>Iniciar Partida</span>
            </ButtonBase>
          </>
        }
      >
        <Stack spacing={1} alignItems="center" textAlign="center">
          <Title variant="h2">Criar Partida</Title>
          <Typography
            variant="body1"
            sx={{
              color: 'rgba(255, 255, 255, 0.9)',
              fontWeight: 500,
              maxWidth: 620,
              textShadow: '0 1px 2px rgba(15, 23, 42, 0.22)',
            }}
          >
            Monte ou importe suas perguntas, ajuste o tempo por rodada e comece
            quando estiver pronto.
          </Typography>
        </Stack>

        <Stack spacing={3} sx={{ width: '100%' }}>
          <QuestionSourceSelector
            ref={selectorRef}
            onError={setErrorMessage}
            onSuccess={setSuccessMessage}
          />

          <TimePerQuestionSelector
            value={timePerQuestion}
            onChange={setTimePerQuestion}
          />
        </Stack>
      </PageShell>
    </>
  );
};
