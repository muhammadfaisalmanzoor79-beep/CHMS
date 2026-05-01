import { Box, CircularProgress, Typography } from '@mui/material';

export const LoadingState = ({ message = 'Loading...' }: { message?: string }) => (
  <Box display="flex" flexDirection="column" alignItems="center" mt={4}>
    <CircularProgress />
    <Typography mt={2} color="text.secondary">
      {message}
    </Typography>
  </Box>
);