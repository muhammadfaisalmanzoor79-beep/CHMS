// src/components/common/PageContainer.tsx
import type { ReactNode } from 'react';
import { Box, Typography, Stack } from '@mui/material';

interface PageContainerProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}

export const PageContainer = ({
  title,
  subtitle,
  actions,
  children,
}: PageContainerProps) => {
  return (
    <Box>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        mb={2.5}
      >
        <Box>
          <Typography variant="h4" gutterBottom>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body2" color="text.secondary">
              {subtitle}
            </Typography>
          )}
        </Box>
        {actions && <Box>{actions}</Box>}
      </Stack>

      {children}
    </Box>
  );
};