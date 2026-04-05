// src/features/billing/components/RecordPaymentDialog.tsx
import { useState } from 'react';
import { useSnackbar } from 'notistack';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  TextField,
  MenuItem,
  Button,
  Typography,
} from '@mui/material';
import { useMutation } from '@tanstack/react-query';
import type { CreatePaymentRequest } from '../api/billingApi';
import { createPayment } from '../api/billingApi';

interface RecordPaymentDialogProps {
  open: boolean;
  onClose: () => void;
  invoiceId: number;
  onPaymentRecorded: () => void;
  maxAmount?: number; // optional hint, not enforced here
}

const PAYMENT_METHODS = ['Cash', 'Card', 'BankTransfer', 'Cheque', 'Other'];

export const RecordPaymentDialog = ({
  open,
  onClose,
  invoiceId,
  onPaymentRecorded,
  maxAmount,
}: RecordPaymentDialogProps) => {
  const [form, setForm] = useState<{
    paymentDate: string;
    amount: string;
    paymentMethod: string;
    referenceNumber: string;
    notes: string;
  }>({
    paymentDate: new Date().toISOString().slice(0, 10),
    amount: '',
    paymentMethod: 'Cash',
    referenceNumber: '',
    notes: '',
  });

  const [error, setError] = useState<string | null>(null);
  const { enqueueSnackbar } = useSnackbar();
  const mutation = useMutation({
    mutationFn: async () => {
      const payload: CreatePaymentRequest = {
        paymentDate:
          form.paymentDate || new Date().toISOString().slice(0, 10),
        amount: Number(form.amount),
        paymentMethod: form.paymentMethod,
        referenceNumber: form.referenceNumber || undefined,
        notes: form.notes || undefined,
        onSuccess: () => {
  enqueueSnackbar('Payment recorded', { variant: 'success' });
  onPaymentRecorded();
  onClose();
  // reset form...
},
onError: (err: any) => {
  const msg = err?.response?.data?.message || 'Failed to record payment';
  enqueueSnackbar(msg, { variant: 'error' });
}
      };
      await createPayment(invoiceId, payload);
      
    },
    onSuccess: () => {
      setError(null);
      onPaymentRecorded();
      onClose();
      setForm({
        paymentDate: new Date().toISOString().slice(0, 10),
        amount: '',
        paymentMethod: 'Cash',
        referenceNumber: '',
        notes: '',
      });
    },
    onError: (err: any) => {
      const msg =
        err?.response?.data?.message ||
        'Failed to record payment. Please try again.';
      setError(msg);
    },
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.amount || Number(form.amount) <= 0) {
      setError('Amount must be greater than 0.');
      return;
    }

    mutation.mutate();
  };

  const disabled = mutation.isPending;

  return (
    <Dialog open={open} onClose={disabled ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Record Payment</DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent dividers>
          <Stack spacing={2}>
            <TextField
              label="Payment Date"
              name="paymentDate"
              type="date"
              value={form.paymentDate}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
            <TextField
              label={`Amount${maxAmount ? ` (<= ${maxAmount.toFixed(2)})` : ''}`}
              name="amount"
              type="number"
              value={form.amount}
              onChange={handleChange}
              inputProps={{ min: 0, step: 0.01 }}
              required
              fullWidth
            />
            <TextField
              label="Method"
              name="paymentMethod"
              select
              value={form.paymentMethod}
              onChange={handleChange}
              fullWidth
            >
              {PAYMENT_METHODS.map((m) => (
                <MenuItem key={m} value={m}>
                  {m}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Reference"
              name="referenceNumber"
              value={form.referenceNumber}
              onChange={handleChange}
              fullWidth
            />
            <TextField
              label="Notes"
              name="notes"
              value={form.notes}
              onChange={handleChange}
              multiline
              minRows={2}
              fullWidth
            />
            {error && (
              <Typography color="error" variant="body2">
                {error}
              </Typography>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={disabled}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={disabled}>
            {disabled ? 'Saving...' : 'Save'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};