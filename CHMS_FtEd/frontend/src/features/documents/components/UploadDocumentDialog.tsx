// src/features/documents/components/UploadDocumentDialog.tsx
import { useState } from 'react';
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
import { useSnackbar } from 'notistack';
import { uploadDocument } from '../api/documentsApi';

interface UploadDocumentDialogProps {
  open: boolean;
  onClose: () => void;
  patientId: number;
  onUploaded: () => void;
}

const DOCUMENT_TYPES = ['LabReport', 'XRay', 'Prescription', 'Invoice', 'Other'];

export const UploadDocumentDialog = ({
  open,
  onClose,
  patientId,
  onUploaded,
}: UploadDocumentDialogProps) => {
  const { enqueueSnackbar } = useSnackbar();

  const [file, setFile] = useState<File | null>(null);
  const [documentType, setDocumentType] = useState<string>('Other');
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: async () => {
      if (!file) {
        throw new Error('File is required.');
      }
      const formData = new FormData();
      formData.append('file', file);
      formData.append('patientId', String(patientId));
      formData.append('documentType', documentType || 'Other');

      return uploadDocument(formData);
    },
    onSuccess: () => {
      enqueueSnackbar('Document uploaded successfully', {
        variant: 'success',
      });
      setFile(null);
      setDocumentType('Other');
      setError(null);
      onUploaded();
      onClose();
    },
    onError: (err: any) => {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        'Failed to upload document';
      setError(msg);
      enqueueSnackbar(msg, { variant: 'error' });
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!file) {
      setError('Please choose a file.');
      return;
    }
    mutation.mutate();
  };

  const disabled = mutation.isPending;

  return (
    <Dialog open={open} onClose={disabled ? undefined : onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Upload Document</DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent dividers>
          <Stack spacing={2}>
            <Button variant="outlined" component="label">
              {file ? file.name : 'Choose File'}
              <input
                type="file"
                hidden
                onChange={handleFileChange}
              />
            </Button>

            <TextField
              label="Document Type"
              select
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
              fullWidth
            >
              {DOCUMENT_TYPES.map((t) => (
                <MenuItem key={t} value={t}>
                  {t}
                </MenuItem>
              ))}
            </TextField>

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
          <Button
            type="submit"
            variant="contained"
            disabled={disabled || !file}
          >
            {disabled ? 'Uploading...' : 'Upload'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};