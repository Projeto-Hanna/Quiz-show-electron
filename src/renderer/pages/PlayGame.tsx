import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Alert,
  Box,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Snackbar,
  Stack,
} from '@mui/material';
import { Play } from 'lucide-react';

import {
  Button,
  Divider,
  GameInstance,
  Menu,
  Title,
  Text,
  QuestionSourceSelector,
  TimePerQuestionSelector,
} from '../components';
import type { QuestionSourceSelectorHandle } from '../components/QuestionSourceSelector';
import { useSettings } from '../context/useSettings';
import type { Question } from '../types';

export const PlayGame = () => {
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
      <>
        <main>
          <GameInstance
            questions={activeQuestions}
            timePerQuestionInSeconds={timePerQuestion}
          />
          <Link to="/">
            <Button fitContent>Voltar</Button>
          </Link>
        </main>
      </>
    );
  }

  return (
    <>
      <main>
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

        <Menu direction="column" sx={{ width: '100%', maxWidth: '960px' }}>
          <Stack spacing={3} sx={{ width: '100%' }}>
            <Title variant="h3">Criar Partida</Title>

            <QuestionSourceSelector
              ref={selectorRef}
              onError={setErrorMessage}
              onSuccess={setSuccessMessage}
            />

            <Divider color="light" />

            <TimePerQuestionSelector
              value={timePerQuestion}
              onChange={setTimePerQuestion}
            />

            <Box display="flex" justifyContent="center" pt={1}>
              <Button
                icon={<Play size={22} />}
                onClick={handleStartGame}
                inverted
              >
                Iniciar Partida
              </Button>
            </Box>
          </Stack>
        </Menu>
        <Link to="/">
          <Button fitContent>Voltar</Button>
        </Link>
      </main>
    </>
  );
};
