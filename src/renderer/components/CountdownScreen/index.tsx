import { Box, Typography } from '@mui/material';
import { Title } from '../Title';

type Props = {
  countdownValue: number;
};

export const CountdownScreen = ({ countdownValue }: Props) => {
  const displayValue = countdownValue > 0 ? countdownValue : 'VAI!';

  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      gap={3}
      flexDirection="column"
      sx={{ minHeight: '55vh' }}
    >
      <Title variant="h2">PREPARE-SE!</Title>
      <Box
        sx={{
          width: 'clamp(170px, 28vw, 280px)',
          height: 'clamp(170px, 28vw, 280px)',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background:
            'linear-gradient(145deg, rgba(255, 255, 255, 0.24), rgba(255, 255, 255, 0.08))',
          backdropFilter: 'blur(18px) saturate(135%)',
          WebkitBackdropFilter: 'blur(18px) saturate(135%)',
          border: '2px solid rgba(255, 255, 255, 0.42)',
          boxShadow:
            '0 20px 50px rgba(15, 23, 42, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.5)',
        }}
      >
        <Typography
          key={countdownValue}
          variant="h1"
          fontWeight={900}
          sx={{
            fontFamily: 'Anton, sans-serif',
            fontSize: 'clamp(68px, 14vw, 150px)',
            lineHeight: 1,
            color: 'white',
            textShadow: '4px 4px 12px rgba(0,0,0,0.35)',
            animation: 'countdownPulse 0.8s ease-out',
            '@keyframes countdownPulse': {
              '0%': { transform: 'scale(1.55)', opacity: 0 },
              '50%': { opacity: 1 },
              '100%': { transform: 'scale(1)', opacity: 1 },
            },
          }}
        >
          {displayValue}
        </Typography>
      </Box>
    </Box>
  );
};
