import { Fragment } from 'react';
import {
  Avatar,
  Chip,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import type { ScoreboardEntry } from '../../types';

type Props = {
  scoreboard: ScoreboardEntry[];
  playerId?: string;
};

const getRankBadgeStyle = (rank: number, isMe: boolean) => {
  if (rank === 1) {
    return { bgcolor: '#f59e0b', color: '#ffffff' };
  }
  if (rank === 2) {
    return { bgcolor: '#94a3b8', color: '#ffffff' };
  }
  if (rank === 3) {
    return { bgcolor: '#b45309', color: '#ffffff' };
  }
  if (isMe) {
    return { bgcolor: 'primary.main', color: '#ffffff' };
  }
  return {
    bgcolor: 'color-mix(in srgb, var(--app-text) 12%, var(--app-surface))',
    color: 'text.primary',
  };
};

export const ScoreboardTable = ({ scoreboard, playerId }: Props) => {
  return (
    <TableContainer
      sx={{ maxHeight: 420, overflowX: 'auto', overflowY: 'auto' }}
    >
      <Table stickyHeader>
        <TableHead>
          <TableRow>
            <TableCell width={86}>Posição</TableCell>
            <TableCell>Jogador</TableCell>
            <TableCell align="right">Pontuação</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {scoreboard.map((entry, index) => {
            const isMe = entry.id === playerId;
            const previous = index > 0 ? scoreboard[index - 1] : undefined;
            const hasGap =
              previous !== undefined && entry.rank > previous.rank + 1;
            const rankStyle = getRankBadgeStyle(entry.rank, isMe);

            return (
              <Fragment key={entry.id}>
                {hasGap && (
                  <TableRow>
                    <TableCell colSpan={3} align="center" sx={{ py: 0.5 }}>
                      <Typography variant="h6" color="text.secondary">
                        ⋯
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
                <TableRow
                  hover
                  sx={{
                    bgcolor: isMe
                      ? 'color-mix(in srgb, var(--app-primary) 10%, transparent)'
                      : 'transparent',
                    '&:hover': isMe
                      ? {
                          bgcolor:
                            'color-mix(in srgb, var(--app-primary) 15%, transparent)',
                        }
                      : undefined,
                    '& td': {
                      py: 1.5,
                    },
                  }}
                >
                  <TableCell>
                    <Avatar
                      sx={{
                        width: 38,
                        height: 38,
                        fontWeight: 800,
                        fontSize: '0.95rem',
                        ...rankStyle,
                      }}
                    >
                      {entry.rank}º
                    </Avatar>
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography
                        variant="h6"
                        sx={{
                          fontSize: { xs: '1rem', sm: '1.15rem' },
                          fontWeight: isMe || entry.rank <= 3 ? 700 : 500,
                        }}
                      >
                        {entry.name}
                      </Typography>
                      {isMe && (
                        <Chip
                          size="small"
                          label="Você"
                          color="primary"
                          sx={{ fontWeight: 700, height: 22 }}
                        />
                      )}
                    </Stack>
                  </TableCell>
                  <TableCell align="right">
                    <Typography
                      variant="h6"
                      sx={{
                        fontSize: { xs: '1rem', sm: '1.15rem' },
                        fontWeight: 800,
                        color: 'primary.main',
                      }}
                    >
                      {entry.score} pts
                    </Typography>
                  </TableCell>
                </TableRow>
              </Fragment>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
};
