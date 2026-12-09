import { Box, type SxProps, type Theme } from '@mui/material';
import { useSettings } from '../../context/useSettings';

type Props = {
  sx?: SxProps<Theme>;
};

export const Logo = ({ sx }: Props) => {
  const { settings } = useSettings();

  return (
    <Box
      component="img"
      src={settings.theme.logoDataUrl || '/logo.png'}
      alt="Logo do quiz"
      sx={{
        width: 'clamp(140px, 24vw, 350px)',
        height: 'auto',
        maxHeight: 'clamp(140px, 50vh, 400px)',
        objectFit: 'contain',
        ...sx,
      }}
    />
  );
};
