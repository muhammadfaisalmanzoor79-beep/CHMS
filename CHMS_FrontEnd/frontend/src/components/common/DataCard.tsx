// src/components/common/DataCard.tsx
import { Paper, Typography } from '@mui/material';

interface Props {
  label: string;
  value: string | number;
  helperText?: string;
}

export const DataCard = ({ label, value, helperText }: Props) => (
  <Paper elevation={0} sx={{ p: 2 }}>
    <Typography variant="subtitle2" color="text.secondary">
      {label}
    </Typography>
    <Typography variant="h5">{value}</Typography>
    {helperText && (
      <Typography variant="caption" color="text.secondary">
        {helperText}
      </Typography>
    )}
  </Paper>
);