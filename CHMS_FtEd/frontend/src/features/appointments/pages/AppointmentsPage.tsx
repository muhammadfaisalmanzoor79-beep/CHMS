// src/features/appointments/pages/AppointmentsPage.tsx
// src/features/appointments/pages/AppointmentsPage.tsx
import { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  Stack,
  TextField,
  MenuItem,
  IconButton,
  Tooltip,
  Button,
} from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import {
  getAppointments,
  updateAppointmentStatus,
} from '../api/appointmentsApi';
import type { Appointment } from '../api/appointmentsApi';
import { getClinicUsers } from '../../clinicUsers/api/clinicUsersApi';
import type { ClinicUser } from '../../clinicUsers/api/clinicUsersApi';
import { PageContainer } from '../../../components/common/PageContainer';
import { useAuth } from '../../auth/AuthContext';
import { ROLES } from '../../../constants/roles';
import { useNavigate } from 'react-router-dom';
import { createVisit } from '../../visits/api/visitsApi';
import { CreateAppointmentDialog } from '../components/CreateAppointmentDialog';

const STATUS_COLORS: Record<
  string,
  'default' | 'info' | 'success' | 'error' | 'warning'
> = {
  Scheduled: 'info',
  CheckedIn: 'warning',
  InProgress: 'warning',
  Completed: 'success',
  Cancelled: 'error',
  NoShow: 'default',
};

export const AppointmentsPage = () => {
  const { user, hasRole } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const isDoctor = hasRole(ROLES.Doctor);
  const isReception = hasRole(ROLES.Receptionist);
  const isClinicAdmin = hasRole(ROLES.ClinicAdmin);

  const [openCreate, setOpenCreate] = useState(false);

  // Date filter: default = today
  const [date, setDate] = useState(() => {
    const d = new Date();
    return d.toISOString().slice(0, 10); // yyyy-MM-dd
  });

  const [selectedDoctorId, setSelectedDoctorId] = useState<number | ''>('');

  const { data: users } = useQuery<ClinicUser[]>({
    queryKey: ['clinic-users'],
    queryFn: getClinicUsers,
    enabled: !isDoctor && !!user?.clinicId,
  });

  const doctorOptions = useMemo(
    () => (users ?? []).filter((u) => u.roles.includes(ROLES.Doctor)),
    [users],
  );

  const { data: appointments, isLoading } = useQuery<Appointment[]>({
    queryKey: ['appointments', date, isDoctor ? 'me' : selectedDoctorId],
    queryFn: () =>
      getAppointments(
        date,
        !isDoctor && selectedDoctorId ? Number(selectedDoctorId) : undefined,
      ),
  });

  // Start / open visit
  const startVisitMutation = useMutation({
    mutationFn: (appointmentId: number) =>
      createVisit({ appointmentId }),
    onSuccess: (visit) => {
      navigate(`/visits/${visit.visitId}`);
    },
  });

  // Status change
  const statusMutation = useMutation({
    mutationFn: (payload: { id: number; status: string }) =>
      updateAppointmentStatus(payload.id, { status: payload.status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
  });

  const handleStatusChange = (id: number, status: string) => {
    statusMutation.mutate({ id, status });
  };

  const handleStartVisit = (appointment: Appointment) => {
    startVisitMutation.mutate(appointment.appointmentId);
  };

  useEffect(() => {
    if (isDoctor && user?.userId) {
      setSelectedDoctorId(user.userId);
    }
  }, [isDoctor, user]);

  const appts = appointments ?? [];

  return (
    <PageContainer
      title="Appointments"
      subtitle={
        isDoctor
          ? 'Your schedule for the selected date.'
          : 'Manage clinic appointments by date and doctor.'
      }
    >
      {/* Filters + New button */}
      <Paper elevation={0} sx={{ p: 2, mb: 2 }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          justifyContent="space-between"
        >
          <Stack direction="row" spacing={2} alignItems="center">
            <TextField
              label="Date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              size="small"
              InputLabelProps={{ shrink: true }}
            />

            {!isDoctor && (
              <TextField
                label="Doctor"
                select
                size="small"
                value={selectedDoctorId}
                onChange={(e) =>
                  setSelectedDoctorId(
                    e.target.value === '' ? '' : Number(e.target.value),
                  )
                }
                sx={{ minWidth: 200 }}
              >
                <MenuItem value="">All Doctors</MenuItem>
                {doctorOptions.map((d) => (
                  <MenuItem key={d.userId} value={d.userId}>
                    {d.firstName} {d.lastName}
                  </MenuItem>
                ))}
              </TextField>
            )}
          </Stack>

          {(isClinicAdmin || isReception) && (
            <Button
              variant="contained"
              color="primary"
              onClick={() => setOpenCreate(true)}
            >
              New Appointment
            </Button>
          )}
        </Stack>
      </Paper>

      {/* Table */}
      <Paper elevation={0}>
        <Box p={2}>
          {isLoading ? (
            <Typography>Loading...</Typography>
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Time</TableCell>
                  <TableCell>Patient</TableCell>
                  <TableCell>Doctor</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Notes</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {appts.map((a) => {
                  const start = new Date(a.scheduledStart).toLocaleTimeString(
                    [],
                    { hour: '2-digit', minute: '2-digit' },
                  );
                  const end = new Date(a.scheduledEnd).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  });

                  const color =
                    STATUS_COLORS[a.status] ?? ('default' as const);

                  return (
                    <TableRow key={a.appointmentId} hover>
                      <TableCell>
                        {start} - {end}
                      </TableCell>
                      <TableCell>{a.patientName}</TableCell>
                      <TableCell>{a.doctorName}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={a.status}
                          color={color}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>{a.notes}</TableCell>
                      <TableCell align="right">
                        <Stack
                          direction="row"
                          spacing={1}
                          justifyContent="flex-end"
                        >
                          {(isReception || isClinicAdmin) &&
                            a.status === 'Scheduled' && (
                              <Tooltip title="Check In">
                                <IconButton
                                  size="small"
                                  onClick={() =>
                                    handleStatusChange(
                                      a.appointmentId,
                                      'CheckedIn',
                                    )
                                  }
                                >
                                  <CheckCircleIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}

                          {isDoctor &&
                            (a.status === 'CheckedIn' ||
                              a.status === 'InProgress' ||
                              a.status === 'Scheduled') && (
                              <Tooltip title="Start / Open Visit">
                                <IconButton
                                  size="small"
                                  color="primary"
                                  onClick={() => handleStartVisit(a)}
                                >
                                  <PlayArrowIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}

                          {(isClinicAdmin || isReception) &&
                            a.status !== 'Cancelled' &&
                            a.status !== 'Completed' && (
                              <Tooltip title="Cancel">
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() =>
                                    handleStatusChange(
                                      a.appointmentId,
                                      'Cancelled',
                                    )
                                  }
                                >
                                  <CancelIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })}

                {appts.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6}>
                      <Typography color="text.secondary">
                        No appointments for this date.
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </Box>
      </Paper>

      {(isClinicAdmin || isReception) && (
        <CreateAppointmentDialog
          open={openCreate}
          onClose={() => setOpenCreate(false)}
          date={date}
        />
      )}
    </PageContainer>
  );
};