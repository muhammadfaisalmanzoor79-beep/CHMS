// src/features/appointments/components/CreateAppointmentDialog.tsx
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
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Patient } from '../../patients/api/patientsApi';
import { getPatients } from '../../patients/api/patientsApi';
import type { ClinicUser } from '../../clinicUsers/api/clinicUsersApi';
import { getClinicUsers } from '../../clinicUsers/api/clinicUsersApi';
import type { CreateAppointmentRequest, Appointment } from '../api/appointmentsApi';
import { createAppointment } from '../api/appointmentsApi';
import { ROLES } from '../../../constants/roles';
import { useSnackbar } from 'notistack';
import { useApiErrorHandler } from '../../../hooks/useApiErrorHandler'; // adjust path

interface CreateAppointmentDialogProps {
  open: boolean;
  onClose: () => void;
  date: string; // 'YYYY-MM-DD'
}

export const CreateAppointmentDialog = ({
  open,
  onClose,
  date,
}: CreateAppointmentDialogProps) => {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const handleApiError = useApiErrorHandler();
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<{
    patientId: string;
    doctorId: string;
    startTime: string; // HH:mm
    durationMinutes: string;
    notes: string;
  }>({
    patientId: '',
    doctorId: '',
    startTime: '09:00',
    durationMinutes: '15',
    notes: '',
  });

  const { data: patients } = useQuery<Patient[]>({
    queryKey: ['patients'],
    queryFn: getPatients,
  });

  const { data: users } = useQuery<ClinicUser[]>({
    queryKey: ['clinic-users'],
    queryFn: getClinicUsers,
  });

  const doctors =
    users?.filter((u) => u.roles.includes(ROLES.Doctor)) ?? [];

  const mutation = useMutation({
    mutationFn: async (): Promise<Appointment> => {
      const patientIdNum = Number(form.patientId);
      const doctorIdNum = Number(form.doctorId);
      const duration = Number(form.durationMinutes) || 15;

      const start = new Date(`${date}T${form.startTime}:00`);
      const end = new Date(start.getTime() + duration * 60_000);

      const payload: CreateAppointmentRequest = {
        patientId: patientIdNum,
        doctorId: doctorIdNum,
        scheduledStart: start.toISOString(),
        scheduledEnd: end.toISOString(),
        notes: form.notes || undefined,
      };

      return createAppointment(payload);
    },
    onSuccess: () => {
      enqueueSnackbar('Appointment created', { variant: 'success' });
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
      setError(null);
      setForm({
        patientId: '',
        doctorId: '',
        startTime: '09:00',
        durationMinutes: '15',
        notes: '',
      });
      onClose();
    },
   onError: (err) => handleApiError(err, 'Failed to create appointment'),
  });
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };
 
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.patientId || !form.doctorId || !form.startTime) {
      setError('Patient, doctor, and start time are required.');
      return;
    }

    mutation.mutate();
  };

  const handleClose = () => {
    if (!mutation.isPending) {
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>New Appointment</DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent dividers>
          <Stack spacing={2}>
            <TextField
              label="Patient"
              name="patientId"
              select
              value={form.patientId}
              onChange={handleChange}
              required
              fullWidth
            >
              {patients?.map((p) => (
                <MenuItem key={p.patientId} value={p.patientId}>
                  {p.mrn} - {p.firstName} {p.lastName}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Doctor"
              name="doctorId"
              select
              value={form.doctorId}
              onChange={handleChange}
              required
              fullWidth
            >
              {doctors.map((d) => (
                <MenuItem key={d.userId} value={d.userId}>
                  {d.firstName} {d.lastName}
                </MenuItem>
              ))}
            </TextField>

            <Stack direction="row" spacing={2}>
              <TextField
                label="Start Time"
                name="startTime"
                type="time"
                value={form.startTime}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
                inputProps={{ step: 300 }} // 5 min
                required
                fullWidth
              />
              <TextField
                label="Duration (mins)"
                name="durationMinutes"
                type="number"
                value={form.durationMinutes}
                onChange={handleChange}
                fullWidth
              />
            </Stack>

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
          <Button onClick={handleClose} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={mutation.isPending}
          >
            {mutation.isPending ? 'Saving...' : 'Save'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};