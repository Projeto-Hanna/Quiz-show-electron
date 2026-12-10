import { Box, Paper, Slider, Stack } from '@mui/material';
import { Users } from 'lucide-react';

import { APP_GRADIENT, CARD_RADIUS } from '../../utils/glassStyles';
import { Subtitle } from '../Subtitle';
import { Text } from '../Text';

type Props = {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
};

export const MaxPlayersSelector = ({ value, onChange, disabled }: Props) => {
  const handlePlayersChange = (_: Event, newValue: number | number[]) => {
    const next =
      typeof newValue === 'number'
        ? newValue
        : Array.isArray(newValue)
          ? newValue[0]
          : 10;
    const clamped = Math.min(150, Math.max(1, Math.round(next)));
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
              backgroundImage: APP_GRADIENT,
              border: '2px solid rgba(255, 255, 255, 0.5)',
              color: '#ffffff',
              boxShadow: '0 6px 14px rgba(15, 23, 42, 0.16)',
            }}
          >
            <Users size={22} />
          </Box>
          <Subtitle>Limite de Participantes</Subtitle>
        </Stack>

        <Box display="flex" flexDirection="column" gap="10px">
          <Text variant="h5" color="text.secondary">
            Defina a quantidade máxima de jogadores que poderão se conectar a
            esta sala (até 150 participantes).
          </Text>
          <Text variant="h5" fontWeight="bold" color="primary.main">
            Limite atual: {value}{' '}
            {value === 1 ? 'participante' : 'participantes'}.
          </Text>
        </Box>

        <Slider
          value={value}
          onChange={handlePlayersChange}
          disabled={disabled}
          min={1}
          max={150}
          step={1}
          sx={{
            color: 'primary.main',
            '& .MuiSlider-rail': { opacity: 0.35 },
            '& .MuiSlider-valueLabel': { backgroundColor: 'primary.dark' },
          }}
          marks={[
            { value: 1, label: '1' },
            { value: 25, label: '25' },
            { value: 50, label: '50' },
            { value: 75, label: '75' },
            { value: 100, label: '100' },
            { value: 125, label: '125' },
            { value: 150, label: '150' },
          ]}
          valueLabelDisplay="auto"
        />
      </Box>
    </Paper>
  );
};
