import { useMemo } from 'react';
import { Box, Paper, Slider, Stack } from '@mui/material';
import { Clock } from 'lucide-react';

import { CARD_RADIUS, SECONDARY_BADGE_GRADIENT } from '../../utils/glassStyles';
import { Subtitle } from '../Subtitle';
import { Text } from '../Text';

type Props = {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
};

export const TimePerQuestionSelector = ({
  value,
  onChange,
  disabled,
}: Props) => {
  const readableQuestionTime = useMemo(() => {
    const minutes = Math.trunc(value / 60);
    const seconds = value % 60;

    if (minutes > 0 && seconds > 0) {
      return `${minutes} minuto(s) e ${seconds} segundo(s)`;
    }
    if (minutes > 0) {
      return `${minutes} minuto(s)`;
    }
    return `${seconds} segundo(s)`;
  }, [value]);

  const handleTimeChange = (_: Event, newValue: number | number[]) => {
    const next =
      typeof newValue === 'number'
        ? newValue
        : Array.isArray(newValue)
          ? newValue[0]
          : 15;
    const clamped = Math.min(300, Math.max(10, Math.round(next)));
    onChange(clamped);
  };

  return (
    <Paper
      elevation={3}
      sx={{
        paddingX: { xs: 2, sm: 3, md: 5 },
        paddingY: { xs: 2.5, sm: 3.5 },
        width: '100%',
        borderRadius: CARD_RADIUS,
        boxSizing: 'border-box',
      }}
    >
      <Box display="flex" flexDirection="column" gap={2}>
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
            <Clock size={22} />
          </Box>
          <Subtitle>Tempo por Pergunta</Subtitle>
        </Stack>

        <Box display="flex" flexDirection="column" gap="10px">
          <Text variant="h5" color="text.secondary">
            Defina o tempo limite (em segundos) que cada jogador terá para
            responder uma pergunta.
          </Text>
          <Text variant="h5" fontWeight="bold" color="primary.main">
            Tempo atual: {readableQuestionTime}.
          </Text>
        </Box>

        <Slider
          value={value}
          onChange={handleTimeChange}
          disabled={disabled}
          min={10}
          max={300}
          step={10}
          sx={{
            color: 'primary.main',
            '& .MuiSlider-rail': { opacity: 0.35 },
            '& .MuiSlider-valueLabel': { backgroundColor: 'primary.dark' },
          }}
          marks={[
            { value: 10, label: '10s' },
            { value: 30, label: '30s' },
            { value: 60, label: '1m' },
            { value: 120, label: '2m' },
            { value: 180, label: '3m' },
            { value: 240, label: '4m' },
            { value: 300, label: '5m' },
          ]}
          valueLabelDisplay="auto"
        />
      </Box>
    </Paper>
  );
};
