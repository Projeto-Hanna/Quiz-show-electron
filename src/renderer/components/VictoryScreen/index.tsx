import { Box, Chip, Paper, Stack, Typography } from '@mui/material';
import {
  Award,
  CheckCircle2,
  RotateCcw,
  Target,
  Trophy,
  XCircle,
} from 'lucide-react';

import type { Question, UserAnswer } from '../../types';
import {
  APP_GRADIENT,
  CARD_RADIUS,
  glassSurfaceSx,
  PRIMARY_BADGE_GRADIENT,
  SAFE_RADIUS,
  SECONDARY_BADGE_GRADIENT,
} from '../../utils/glassStyles';
import { Button, Divider, Subtitle, Text, Title } from '..';

type Props = {
  points: number;
  questions: Question[];
  selectedAnswers: UserAnswer[];
  onRestart?: () => void;
  hideRestartButton?: boolean;
};

const statBadgeSx = {
  width: { xs: 48, sm: 54 },
  height: { xs: 48, sm: 54 },
  flexShrink: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '50%',
  border: '2px solid rgba(255, 255, 255, 0.55)',
  color: '#ffffff',
  boxShadow: '0 8px 20px rgba(15, 23, 42, 0.22)',
};

export const VictoryScreen = ({
  points,
  questions,
  selectedAnswers,
  onRestart,
  hideRestartButton = false,
}: Props) => {
  const totalQuestions = questions.length;
  const correctCount = questions.reduce((acc, question, index) => {
    const userAnswer = selectedAnswers.find(
      (answer) => answer.questionPosition === index,
    );
    return userAnswer?.selectedOption === question.answer ? acc + 1 : acc;
  }, 0);
  const accuracy =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  const stats = [
    {
      label: 'Pontuação',
      value: `${points} pts`,
      icon: <Trophy size={24} />,
      gradient: SECONDARY_BADGE_GRADIENT,
    },
    {
      label: 'Acertos',
      value: `${correctCount}/${totalQuestions}`,
      icon: <Target size={24} />,
      gradient: PRIMARY_BADGE_GRADIENT,
    },
    {
      label: 'Aproveitamento',
      value: `${accuracy}%`,
      icon: <Award size={24} />,
      gradient: APP_GRADIENT,
    },
  ];

  return (
    <Stack spacing={3} alignItems="center" width="100%">
      <Title>Resultado Final</Title>

      <Box
        sx={{
          width: '100%',
          maxWidth: 820,
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(3, minmax(0, 1fr))',
          },
          gap: { xs: 1.75, sm: 2.5 },
        }}
      >
        {stats.map(({ label, value, icon, gradient }) => (
          <Box
            key={label}
            sx={{
              ...glassSurfaceSx,
              p: { xs: 2, sm: 2.5 },
              display: 'flex',
              flexDirection: { xs: 'row', sm: 'column' },
              alignItems: 'center',
              justifyContent: { xs: 'flex-start', sm: 'center' },
              gap: { xs: 2, sm: 1.25 },
              textAlign: { xs: 'left', sm: 'center' },
            }}
          >
            <Box sx={{ ...statBadgeSx, backgroundImage: gradient }}>{icon}</Box>
            <Box>
              <Typography
                variant="caption"
                sx={{
                  display: 'block',
                  color: 'rgba(255, 255, 255, 0.85)',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                }}
              >
                {label}
              </Typography>
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 900,
                  fontSize: { xs: '1.45rem', sm: '1.75rem' },
                  color: '#ffffff',
                  textShadow: '0 2px 4px rgba(15, 23, 42, 0.28)',
                }}
              >
                {value}
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>

      <Paper
        elevation={4}
        sx={{
          width: '100%',
          maxWidth: 820,
          p: { xs: 2, sm: 3.5 },
          borderRadius: CARD_RADIUS,
          boxSizing: 'border-box',
        }}
      >
        <Stack spacing={2.5}>
          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            flexWrap="wrap"
            gap={1}
          >
            <Subtitle sx={{ textAlign: 'left' }}>Revisão do Gabarito</Subtitle>
            <Chip
              size="small"
              color="primary"
              variant="outlined"
              label={`${totalQuestions} ${totalQuestions === 1 ? 'pergunta' : 'perguntas'}`}
              sx={{ fontWeight: 700 }}
            />
          </Box>

          <Divider color="dark" />

          {questions.length ? (
            <Stack spacing={2.5} alignItems="stretch">
              {questions.map((question, index) => {
                const userAnswer = selectedAnswers.find(
                  (answer) => answer.questionPosition === index,
                );
                const userIsRight =
                  userAnswer?.selectedOption === question.answer;
                const isUnanswered = userAnswer === undefined;
                const userAnswerOutput = isUnanswered
                  ? 'Não respondida'
                  : question.options[userAnswer.selectedOption];

                return (
                  <Box
                    key={index}
                    sx={{
                      p: { xs: 1.75, sm: 2.25 },
                      borderRadius: SAFE_RADIUS,
                      border: '1px solid',
                      borderColor: userIsRight
                        ? 'rgba(46, 125, 50, 0.28)'
                        : 'rgba(211, 47, 47, 0.28)',
                      backgroundColor: userIsRight
                        ? 'rgba(46, 125, 50, 0.04)'
                        : 'rgba(211, 47, 47, 0.04)',
                      textAlign: 'left',
                    }}
                  >
                    <Stack spacing={1.25}>
                      <Box
                        display="flex"
                        alignItems="flex-start"
                        justifyContent="space-between"
                        gap={1.5}
                        flexWrap="wrap"
                      >
                        <Typography
                          variant="h6"
                          sx={{
                            fontWeight: 700,
                            fontSize: { xs: '1.02rem', sm: '1.15rem' },
                            lineHeight: 1.35,
                            flex: 1,
                            minWidth: 200,
                          }}
                        >
                          {index + 1}. {question.question}
                        </Typography>

                        <Chip
                          size="small"
                          icon={
                            userIsRight ? (
                              <CheckCircle2 size={15} />
                            ) : (
                              <XCircle size={15} />
                            )
                          }
                          label={
                            userIsRight
                              ? 'Correta'
                              : isUnanswered
                                ? 'Não respondida'
                                : 'Incorreta'
                          }
                          color={userIsRight ? 'success' : 'error'}
                          sx={{ fontWeight: 700 }}
                        />
                      </Box>

                      <Typography
                        variant="body1"
                        sx={{
                          color: '#1b5e20',
                          fontWeight: 700,
                          fontSize: { xs: '0.95rem', sm: '1.05rem' },
                        }}
                      >
                        Resposta correta: {question.options[question.answer]}
                      </Typography>

                      {!userIsRight && !isUnanswered && (
                        <Typography
                          variant="body2"
                          sx={{
                            color: '#b71c1c',
                            fontWeight: 600,
                            fontSize: { xs: '0.9rem', sm: '0.98rem' },
                          }}
                        >
                          Sua escolha: {userAnswerOutput}
                        </Typography>
                      )}
                    </Stack>
                  </Box>
                );
              })}
            </Stack>
          ) : (
            <Text variant="h5">Nenhuma pergunta encontrada</Text>
          )}
        </Stack>
      </Paper>

      {onRestart && !hideRestartButton && (
        <Button fitContent onClick={onRestart} icon={<RotateCcw />}>
          Recomeçar Quiz
        </Button>
      )}
    </Stack>
  );
};
