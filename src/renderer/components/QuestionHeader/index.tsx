import { Box, LinearProgress, Stack, Typography } from '@mui/material';
import { AlarmClock, Trophy, Users } from 'lucide-react';

import {
  APP_GRADIENT,
  glassSurfaceSx,
  PRIMARY_BADGE_GRADIENT,
  SECONDARY_BADGE_GRADIENT,
} from '../../utils/glassStyles';

type Props = {
  currentQuestionIndex: number;
  totalQuestions: number;
  remainingTime: number;
  timeLimit: number;
  totalScore?: number;
  answeredCount?: number;
  playersCount?: number;
};

const hudBadgeSx = {
  width: { xs: 42, sm: 48 },
  height: { xs: 42, sm: 48 },
  flexShrink: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '50%',
  border: '2px solid rgba(255, 255, 255, 0.55)',
  color: '#ffffff',
  boxShadow: '0 6px 16px rgba(15, 23, 42, 0.2)',
};

export const QuestionHeader = ({
  currentQuestionIndex,
  totalQuestions,
  remainingTime,
  timeLimit,
  totalScore,
  answeredCount,
  playersCount,
}: Props) => {
  const isUrgent = remainingTime <= 5;

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={{ xs: 1.5, sm: 2.5 }}
      justifyContent="center"
      alignItems="stretch"
      width="100%"
    >
      <Box
        sx={{
          ...glassSurfaceSx,
          p: { xs: 1.5, sm: 2 },
          flex: 1,
          width: '100%',
          minWidth: { xs: '100%', sm: 240 },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          justifyContent="center"
        >
          <Box
            sx={{
              ...hudBadgeSx,
              backgroundImage: SECONDARY_BADGE_GRADIENT,
            }}
          >
            <Trophy size={22} />
          </Box>
          <Box textAlign="left">
            <Typography
              variant="caption"
              sx={{
                display: 'block',
                color: 'rgba(255, 255, 255, 0.82)',
                fontWeight: 700,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                lineHeight: 1.1,
              }}
            >
              {totalScore !== undefined ? 'Pontuação' : 'Progresso'}
            </Typography>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 800,
                fontSize: { xs: '1.15rem', sm: '1.35rem', md: '1.5rem' },
                color: '#ffffff',
                textShadow: '0 1px 3px rgba(15, 23, 42, 0.25)',
                lineHeight: 1.2,
              }}
            >
              {totalScore !== undefined
                ? `${totalScore} pontos`
                : `Pergunta ${currentQuestionIndex + 1} de ${totalQuestions}`}
            </Typography>
          </Box>
        </Stack>
      </Box>

      {playersCount !== undefined && answeredCount !== undefined && (
        <Box
          sx={{
            ...glassSurfaceSx,
            p: { xs: 1.5, sm: 2 },
            flex: 1,
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <Stack spacing={1}>
            <Stack
              direction="row"
              spacing={1.5}
              alignItems="center"
              justifyContent="center"
            >
              <Box
                sx={{
                  ...hudBadgeSx,
                  backgroundImage: APP_GRADIENT,
                }}
              >
                <Users size={22} />
              </Box>
              <Box textAlign="left">
                <Typography
                  variant="caption"
                  sx={{
                    display: 'block',
                    color: 'rgba(255, 255, 255, 0.82)',
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    lineHeight: 1.1,
                  }}
                >
                  Respostas
                </Typography>
                <Typography
                  variant="h5"
                  sx={{
                    fontWeight: 800,
                    fontSize: { xs: '1.15rem', sm: '1.35rem', md: '1.5rem' },
                    color: '#ffffff',
                    textShadow: '0 1px 3px rgba(15, 23, 42, 0.25)',
                    lineHeight: 1.2,
                  }}
                >
                  {answeredCount} de {playersCount}
                </Typography>
              </Box>
            </Stack>
            <LinearProgress
              variant="determinate"
              value={
                playersCount > 0 ? (answeredCount / playersCount) * 100 : 0
              }
              sx={{
                height: 7,
                borderRadius: 4,
                bgcolor: 'rgba(255, 255, 255, 0.2)',
                '& .MuiLinearProgress-bar': {
                  borderRadius: 4,
                  bgcolor: 'secondary.main',
                },
              }}
            />
          </Stack>
        </Box>
      )}

      <Box
        sx={{
          ...glassSurfaceSx,
          p: { xs: 1.5, sm: 2 },
          flex: 1,
          width: '100%',
          minWidth: { xs: '100%', sm: 240 },
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <Stack spacing={1}>
          <Stack
            direction="row"
            spacing={1.5}
            alignItems="center"
            justifyContent="center"
          >
            <Box
              sx={{
                ...hudBadgeSx,
                backgroundImage: isUrgent
                  ? 'linear-gradient(135deg, #ef4444, #b91c1c)'
                  : PRIMARY_BADGE_GRADIENT,
              }}
            >
              <AlarmClock size={22} />
            </Box>
            <Box textAlign="left">
              <Typography
                variant="caption"
                sx={{
                  display: 'block',
                  color: 'rgba(255, 255, 255, 0.82)',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  lineHeight: 1.1,
                }}
              >
                Tempo restante
              </Typography>
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 800,
                  fontSize: { xs: '1.15rem', sm: '1.35rem', md: '1.5rem' },
                  color: '#ffffff',
                  textShadow: '0 1px 3px rgba(15, 23, 42, 0.25)',
                  lineHeight: 1.2,
                }}
              >
                {remainingTime}s
              </Typography>
            </Box>
          </Stack>
          <LinearProgress
            variant="determinate"
            value={timeLimit > 0 ? (remainingTime / timeLimit) * 100 : 0}
            sx={{
              height: 7,
              borderRadius: 4,
              bgcolor: 'rgba(255, 255, 255, 0.2)',
              '& .MuiLinearProgress-bar': {
                borderRadius: 4,
                bgcolor: isUrgent ? '#ff4d4f' : '#ffffff',
              },
            }}
          />
        </Stack>
      </Box>
    </Stack>
  );
};
