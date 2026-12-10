import type { SxProps, Theme } from '@mui/material/styles';

export const APP_GRADIENT =
  'var(--app-gradient, linear-gradient(135deg, #e42c2c, #ff0a69, #51bddf, #afe1f1))';

export const SAFE_RADIUS = 'max(var(--app-radius, 12px), 8px)';
export const CARD_RADIUS = 'calc(var(--app-radius, 12px) + 6px)';

export const SECONDARY_BADGE_GRADIENT =
  'linear-gradient(135deg, var(--app-secondary, #51bddf), color-mix(in srgb, var(--app-secondary, #51bddf) 55%, var(--app-primary, #ff0a69)))';

export const PRIMARY_BADGE_GRADIENT =
  'linear-gradient(135deg, var(--app-primary, #ff0a69), color-mix(in srgb, var(--app-primary, #ff0a69) 60%, var(--app-background, #e42c2c)))';

export const glassSurfaceSx: SxProps<Theme> = {
  color: '#ffffff',
  background:
    'linear-gradient(145deg, rgba(255, 255, 255, 0.24), rgba(255, 255, 255, 0.1))',
  backdropFilter: 'blur(18px) saturate(135%)',
  WebkitBackdropFilter: 'blur(18px) saturate(135%)',
  borderRadius: CARD_RADIUS,
  border: '1px solid rgba(255, 255, 255, 0.34)',
  boxShadow:
    '0 16px 36px rgba(15, 23, 42, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.44)',
};

export const glassBottomBarSx: SxProps<Theme> = {
  width: '100%',
  background:
    'linear-gradient(145deg, rgba(255, 255, 255, 0.22), rgba(255, 255, 255, 0.08))',
  backdropFilter: 'blur(18px) saturate(135%)',
  WebkitBackdropFilter: 'blur(18px) saturate(135%)',
  borderTop: '1px solid rgba(255, 255, 255, 0.36)',
  borderTopLeftRadius: CARD_RADIUS,
  borderTopRightRadius: CARD_RADIUS,
  boxShadow:
    '0 -12px 36px rgba(15, 23, 42, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.42)',
};

export const getPrimaryActionSx = (theme: Theme): SxProps<Theme> => {
  const surface = `color-mix(in srgb, ${theme.palette.background.paper} 94%, transparent)`;

  return {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1.25,
    width: 'auto',
    minWidth: { xs: 165, sm: 215 },
    px: { xs: 2.5, sm: 3.25 },
    py: { xs: 1.2, sm: 1.35 },
    borderRadius: SAFE_RADIUS,
    color: theme.palette.primary.main,
    backgroundColor: 'transparent',
    backgroundOrigin: 'border-box',
    backgroundClip: 'padding-box, border-box',
    backgroundImage: `linear-gradient(${surface}, ${surface}), ${APP_GRADIENT}`,
    border: '2px solid transparent',
    fontSize: { xs: '0.92rem', sm: '0.98rem' },
    fontWeight: 800,
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.16)',
    transition:
      'transform 180ms ease, color 180ms ease, background-image 180ms ease, box-shadow 180ms ease',
    '&:hover': {
      color: '#ffffff',
      backgroundClip: 'border-box',
      backgroundImage: APP_GRADIENT,
      transform: 'translateY(-3px)',
      boxShadow: '0 12px 26px rgba(15, 23, 42, 0.24)',
      '& .action-icon-badge': {
        backgroundColor: 'rgba(255, 255, 255, 0.22)',
        color: '#ffffff',
      },
    },
    '&:disabled': {
      opacity: 0.55,
      cursor: 'not-allowed',
    },
    '&:focus-visible': {
      outline: '2px solid #ffffff',
      outlineOffset: 2,
    },
  };
};

export const getActionIconBadgeSx = (theme: Theme): SxProps<Theme> => ({
  width: 30,
  height: 30,
  borderRadius: '50%',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  backgroundColor:
    'color-mix(in srgb, var(--app-primary, #ff0a69) 12%, transparent)',
  color: theme.palette.primary.main,
  transition: 'background-color 180ms ease, color 180ms ease',
});

export const ghostActionSx: SxProps<Theme> = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 0.85,
  width: 'auto',
  px: 2.25,
  py: { xs: 1.1, sm: 1.25 },
  borderRadius: SAFE_RADIUS,
  color: 'rgba(255, 255, 255, 0.94)',
  backgroundColor: 'rgba(255, 255, 255, 0.12)',
  border: '1px solid rgba(255, 255, 255, 0.36)',
  fontSize: '0.88rem',
  fontWeight: 700,
  letterSpacing: '0.03em',
  textTransform: 'uppercase',
  textShadow: '0 1px 2px rgba(15, 23, 42, 0.22)',
  transition:
    'transform 180ms ease, background-color 180ms ease, border-color 180ms ease, color 180ms ease',
  '&:hover': {
    color: '#ffffff',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    borderColor: 'rgba(255, 255, 255, 0.65)',
    transform: 'translateY(-2px)',
  },
  '&:focus-visible': {
    outline: '2px solid #ffffff',
    outlineOffset: 2,
  },
};
