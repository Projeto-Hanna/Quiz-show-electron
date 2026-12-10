import type { ReactNode } from 'react';
import { Box, type SxProps, type Theme } from '@mui/material';

import { glassBottomBarSx } from '../../utils/glassStyles';
import { Footer } from '../Footer';

type Props = {
  children: ReactNode;
  bottomActions?: ReactNode;
  stickyBottomBar?: boolean;
  showFooter?: boolean;
  maxWidth?: number | string;
  contentSx?: SxProps<Theme>;
};

export const PageShell = ({
  children,
  bottomActions,
  stickyBottomBar = false,
  showFooter = false,
  maxWidth = 1040,
  contentSx,
}: Props) => {
  return (
    <Box
      component="main"
      sx={{
        flex: 1,
        width: '100%',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        p: 0,
        gap: 0,
      }}
    >
      <Box
        sx={{
          flex: 1,
          width: '100%',
          maxWidth,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: { xs: 2.5, sm: 3.5 },
          px: { xs: 2, sm: 4 },
          py: { xs: 3, sm: 4 },
          ...contentSx,
        }}
      >
        {children}
      </Box>

      {(bottomActions || showFooter) && (
        <Box
          component="section"
          aria-label="Ações da página"
          sx={{
            ...glassBottomBarSx,
            ...(stickyBottomBar && {
              position: 'sticky',
              bottom: 0,
              zIndex: 20,
            }),
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 1.5,
            px: { xs: 2, sm: 4 },
            py: { xs: 2, sm: 2.5 },
          }}
        >
          {bottomActions && (
            <Box
              display="flex"
              flexWrap="wrap"
              alignItems="center"
              justifyContent="center"
              gap={{ xs: 1.5, sm: 2 }}
            >
              {bottomActions}
            </Box>
          )}

          {showFooter && <Footer variant="subtle" />}
        </Box>
      )}
    </Box>
  );
};
