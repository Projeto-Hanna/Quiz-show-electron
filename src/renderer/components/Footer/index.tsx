import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { ButtonBase } from '@mui/material';

import { Button } from '../Button';

const DEFAULT_LINK = 'https://linktr.ee/projeto_hanna';

type Props = {
  variant?: 'default' | 'subtle';
};

export const Footer = ({ variant = 'default' }: Props) => {
  const openExternal = () => {
    if (window.electron?.openExternal) {
      window.electron.openExternal(DEFAULT_LINK);
      return;
    }

    window.open(DEFAULT_LINK, '_blank', 'noopener,noreferrer');
  };

  if (variant === 'subtle') {
    return (
      <ButtonBase
        onClick={openExternal}
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 0.75,
          px: 1.5,
          py: 0.5,
          borderRadius: 'var(--app-radius, 12px)',
          color: 'rgba(255, 255, 255, 0.92)',
          fontSize: '0.85rem',
          fontWeight: 500,
          letterSpacing: '0.02em',
          textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)',
          transition: 'color 180ms ease, background-color 180ms ease',
          '&:hover': {
            color: '#ffffff',
            backgroundColor: 'rgba(255, 255, 255, 0.14)',
            textDecoration: 'underline',
            textUnderlineOffset: '3px',
          },
          '&:focus-visible': {
            outline: '2px solid #ffffff',
            outlineOffset: 2,
          },
        }}
      >
        <span>Desenvolvido por Projeto Hanna</span>
        <OpenInNewIcon sx={{ fontSize: 15 }} />
      </ButtonBase>
    );
  }

  return (
    <div>
      <Button size="small" onClick={openExternal}>
        Desenvolvido por Projeto Hanna
      </Button>
    </div>
  );
};
