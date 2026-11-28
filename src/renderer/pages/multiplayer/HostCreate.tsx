import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Box,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Stack,
  TextField,
} from '@mui/material';
import { ArrowLeft, Home as HomeIcon, Play } from 'lucide-react';

import {
  Button,
  Divider,
  Menu,
  Subtitle,
  Text,
  Title,
  QuestionSourceSelector,
  TimePerQuestionSelector,
  MaxPlayersSelector,
  ServerStatusBadge,
} from '../../components';
import { getSocket } from '../../services/socket';
import type { Question } from '../../types';
import { DEFAULT_QUESTIONS } from '../../utils/defaultQuestions';
import { saveHostToken } from '../../utils/hostSession';

import { useSettings } from '../../context/useSettings';

export const HostCreate = () => {
  const navigate = useNavigate();
  const { settings } = useSettings();
  const [questions, setQuestions] = useState<Question[]>(DEFAULT_QUESTIONS);
  const [timePerQuestion, setTimePerQuestion] = useState<number>(
    settings.timePerQuestionInSeconds,
  );
  const [maxPlayers, setMaxPlayers] = useState<number>(10);
  const [roomName, setRoomName] = useState('');
  const [showRickRoll, setShowRickRoll] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState<string>('');

  const isAbortedRef = useRef(false);
  const createTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleQuestionsLoaded = (loadedQuestions: Question[]) => {
    setQuestions(loadedQuestions);
    setErrorMessage('');
  };

  const handleCancelCreate = () => {
    isAbortedRef.current = true;
    if (createTimeoutRef.current) {
      clearTimeout(createTimeoutRef.current);
      createTimeoutRef.current = null;
    }
    setIsCreating(false);
  };

  const handleCreateRoom = () => {
    if (roomName.trim().length > 0) {
      setShowRickRoll(true);
      return;
    }

    if (questions.length === 0) {
      setErrorMessage('Por favor, carregue ao menos 1 pergunta.');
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
      { questions, timePerQuestion, maxPlayers },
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
      <main>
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
            <CircularProgress
              size={56}
              thickness={4.5}
              sx={{ color: '#ff0a69' }}
            />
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

        <Dialog
          open={Boolean(successMessage)}
          onClose={() => setSuccessMessage('')}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            <Text
              fontWeight="bold"
              textTransform="uppercase"
              variant="h5"
              color="#4caf50"
            >
              Sucesso
            </Text>
          </DialogTitle>
          <DialogContent dividers>
            <Text>{successMessage}</Text>
          </DialogContent>
          <DialogActions>
            <Button
              size="small"
              fitContent
              onClick={() => setSuccessMessage('')}
            >
              Fechar
            </Button>
          </DialogActions>
        </Dialog>

        <Menu direction="column">
          {showRickRoll ? (
            <Paper
              elevation={4}
              sx={{
                p: { xs: 3, sm: 4 },
                borderRadius: 3,
                width: '100%',
                maxWidth: '600px',
                textAlign: 'center',
              }}
            >
              <Stack spacing={3} alignItems="center">
                <Box
                  component="img"
                  src="https://media2.giphy.com/media/v1.Y2lkPTc5MGI3NjExZzF2YnMydGRmaGw2M3l4enRhZ2JtY2R2eW94cHJ3NmtyODFoMjFlaSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/lgcUUCXgC8mEo/giphy.gif"
                  alt="Rick Roll"
                  sx={{
                    width: '100%',
                    maxWidth: '480px',
                    borderRadius: 2,
                    display: 'block',
                  }}
                />
                <Button
                  icon={<HomeIcon size={20} />}
                  onClick={() => navigate('/')}
                  inverted
                >
                  Voltar para a página principal
                </Button>
              </Stack>
            </Paper>
          ) : (
            <Stack spacing={3} sx={{ width: '100%', maxWidth: '900px' }}>
              <Title variant="h3">Criar Sala Multiplayer (Host)</Title>
              <Text variant="h6" color="white" textAlign="center">
                Você será o apresentador da partida. Até {maxPlayers} jogadores
                poderão se conectar pelo código de convite!
              </Text>

              <Box display="flex" justifyContent="center">
                <ServerStatusBadge />
              </Box>

              <Paper
                elevation={3}
                sx={{
                  paddingX: { xs: 2, sm: 3, md: 6 },
                  paddingY: { xs: 2, sm: 3 },
                  width: '100%',
                  boxSizing: 'border-box',
                }}
              >
                <Box display="flex" flexDirection="column" gap={2}>
                  <Subtitle>Nome (Opcional)</Subtitle>
                  <TextField
                    fullWidth
                    label="Nome"
                    placeholder="Digite um nome (opcional)"
                    value={roomName}
                    disabled={isCreating}
                    onChange={(e) => setRoomName(e.target.value)}
                  />
                </Box>
              </Paper>

              <QuestionSourceSelector
                onQuestionsLoaded={handleQuestionsLoaded}
                onError={setErrorMessage}
                onSuccess={setSuccessMessage}
              />

              <Divider color="light" />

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

              <Box display="flex" justifyContent="center" pt={1}>
                <Button
                  icon={
                    isCreating ? (
                      <CircularProgress size={22} sx={{ color: 'white' }} />
                    ) : (
                      <Play size={22} />
                    )
                  }
                  onClick={handleCreateRoom}
                  disabled={isCreating}
                  inverted
                >
                  {isCreating ? 'Criando Sala...' : 'Gerar Sala'}
                </Button>
              </Box>
            </Stack>
          )}
        </Menu>

        {!showRickRoll && (
          <Link to="/multiplayer">
            <Button
              fitContent
              disabled={isCreating}
              icon={<ArrowLeft size={18} />}
            >
              Voltar
            </Button>
          </Link>
        )}
      </main>
    </>
  );
};
