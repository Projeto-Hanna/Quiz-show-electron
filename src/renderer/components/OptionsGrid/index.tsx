import { Box, ButtonBase, Grid, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';

import { APP_GRADIENT, SAFE_RADIUS } from '../../utils/glassStyles';

const getOptionLetter = (index: number): string => {
  const startingLetter = 'A';
  const startingLetterCode = startingLetter.charCodeAt(0);
  return String.fromCharCode(startingLetterCode + index);
};

type Props = {
  options: string[];
  disabled?: boolean;
  onSelect?: (index: number) => void;
  selectedOption?: number | null;
  // Specific to Host
  correctAnswer?: number;
};

export const OptionsGrid = ({
  options,
  disabled,
  onSelect,
  selectedOption,
  correctAnswer,
}: Props) => {
  const theme = useTheme();
  const surface = `color-mix(in srgb, ${theme.palette.background.paper} 96%, transparent)`;

  return (
    <Grid container spacing={{ xs: 1.75, sm: 2.5 }} width="100%">
      {options.map((option, index) => {
        const letter = getOptionLetter(index);
        const isSelected = selectedOption === index;
        const isCorrect = correctAnswer === index;
        const shouldCenterLastOption =
          options.length % 2 !== 0 && index === options.length - 1;

        return (
          <Grid
            key={`option-${index}`}
            size={{ xs: 12, sm: 6 }}
            {...(shouldCenterLastOption ? { offset: { sm: 3 } } : {})}
          >
            <ButtonBase
              disabled={disabled}
              onClick={() => onSelect?.(index)}
              aria-label={`Resposta ${letter}) ${option}`}
              sx={{
                width: '100%',
                minHeight: { xs: 68, sm: 80 },
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-start',
                gap: { xs: 1.5, sm: 2 },
                px: { xs: 2, sm: 2.5 },
                py: { xs: 1.5, sm: 1.75 },
                textAlign: 'left',
                borderRadius: SAFE_RADIUS,
                transition:
                  'transform 180ms ease, box-shadow 180ms ease, background-image 180ms ease, color 180ms ease',
                ...(isCorrect
                  ? {
                      color: '#ffffff',
                      backgroundColor: '#2e7d32',
                      border: '3px solid #1b5e20',
                      boxShadow: '0 10px 24px rgba(46, 125, 50, 0.45)',
                    }
                  : isSelected
                    ? {
                        color: '#ffffff',
                        backgroundColor: theme.palette.primary.main,
                        border: `3px solid ${theme.palette.primary.main}`,
                        boxShadow: '0 10px 24px rgba(15, 23, 42, 0.25)',
                      }
                    : {
                        color: theme.palette.text.primary,
                        backgroundColor: 'transparent',
                        backgroundOrigin: 'border-box',
                        backgroundClip: 'padding-box, border-box',
                        backgroundImage: `linear-gradient(${surface}, ${surface}), ${APP_GRADIENT}`,
                        border: '3px solid transparent',
                        boxShadow: '0 10px 24px rgba(15, 23, 42, 0.16)',
                        '&:hover:not(:disabled)': {
                          color: '#ffffff',
                          backgroundClip: 'border-box',
                          backgroundImage: APP_GRADIENT,
                          transform: 'translateY(-3px)',
                          boxShadow: '0 14px 30px rgba(15, 23, 42, 0.24)',
                          '& .option-letter-badge': {
                            backgroundImage: 'none',
                            backgroundColor: 'rgba(255, 255, 255, 0.25)',
                            borderColor: 'rgba(255, 255, 255, 0.55)',
                            transform: 'scale(1.06)',
                          },
                        },
                      }),
                '&:disabled': {
                  opacity: isCorrect || isSelected ? 0.96 : 0.65,
                  cursor: 'default',
                },
                '&:focus-visible': {
                  outline: '2px solid #ffffff',
                  outlineOffset: 3,
                },
              }}
            >
              <Box
                className="option-letter-badge"
                sx={{
                  width: { xs: 38, sm: 44 },
                  height: { xs: 38, sm: 44 },
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  backgroundOrigin: 'border-box',
                  backgroundClip: 'padding-box',
                  fontWeight: 900,
                  fontSize: { xs: '1rem', sm: '1.15rem' },
                  color: '#ffffff',
                  border: '2px solid rgba(255, 255, 255, 0.65)',
                  boxShadow: '0 4px 10px rgba(15, 23, 42, 0.16)',
                  transition:
                    'transform 180ms ease, background-color 180ms ease',
                  ...(isCorrect || isSelected
                    ? {
                        backgroundColor: 'rgba(255, 255, 255, 0.24)',
                      }
                    : {
                        backgroundImage: APP_GRADIENT,
                      }),
                }}
              >
                {letter}
              </Box>

              <Typography
                component="span"
                sx={{
                  flex: 1,
                  fontWeight: 700,
                  fontSize: { xs: '1rem', sm: '1.15rem', md: '1.22rem' },
                  lineHeight: 1.3,
                  wordBreak: 'break-word',
                }}
              >
                {option}
                {isCorrect ? ' (Correta)' : ''}
              </Typography>
            </ButtonBase>
          </Grid>
        );
      })}
    </Grid>
  );
};
