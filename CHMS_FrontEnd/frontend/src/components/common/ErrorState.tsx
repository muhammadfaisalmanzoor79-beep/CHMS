// src/components/common/ErrorState.tsx
import { Box, Typography, Button } from '@mui/material';

interface Props {
  message?: string;
  onRetry?: () => void;
}

export const ErrorState = ({ message, onRetry }: Props) => (
  <Box textAlign="center" mt={4}>
    <Typography color="error" gutterBottom>
      {message || 'Something went wrong.'}
    </Typography>
    {onRetry && (
      <Button variant="outlined" onClick={onRetry}>
        Retry
      </Button>
    )}
  </Box>
);