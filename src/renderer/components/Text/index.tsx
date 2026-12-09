import { styled, Typography, type TypographyProps } from '@mui/material';

const StyledTypography = styled(Typography)<TypographyProps>(({ theme }) => ({
  color: theme.palette.primary.main,
}));

export const Text = (props: TypographyProps) => {
  const { sx, color, ...rest } = props;
  return (
    <StyledTypography
      {...rest}
      sx={{
        ...(color && { color }),
        ...sx,
      }}
    />
  );
};
