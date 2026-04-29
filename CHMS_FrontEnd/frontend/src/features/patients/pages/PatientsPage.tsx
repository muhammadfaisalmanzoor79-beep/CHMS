import { useState } from 'react';
import DescriptionIcon from '@mui/icons-material/Description';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Button,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Stack,
  IconButton
} from '@mui/material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type{
  Patient,
  CreatePatientRequest
} from '../api/patientsApi';
import{
  getPatients,
  createPatient
} from '../api/patientsApi';
import { PageContainer } from '../../../components/common/PageContainer';
import { useAuth } from '../../auth/AuthContext';
import { ROLES } from '../../../constants/roles';

export const PatientsPage = () => {
  const { hasRole } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const canEdit = hasRole(ROLES.ClinicAdmin) || hasRole(ROLES.Receptionist);

  const { data, isLoading } = useQuery<Patient[]>({
    queryKey: ['patients'],
    queryFn: getPatients,
  });

  const [openDialog, setOpenDialog] = useState(false);
  const [form, setForm] = useState<CreatePatientRequest>({
    mrn: '',
    firstName: '',
    lastName: '',
    gender: '',
    phoneNumber: '',
    email: '',
    city: '',
    country: '',
  });
  const [error, setError] = useState<string | null>(null);

  const createMutation = useMutation({
    mutationFn: createPatient,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      setOpenDialog(false);
      setError(null);
      setForm({
        mrn: '',
        firstName: '',
        lastName: '',
        gender: '',
        phoneNumber: '',
        email: '',
        city: '',
        country: '',
      });
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.message || 'Failed to create patient';
      setError(msg);
    },
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.mrn.trim() || !form.firstName.trim()) {
      setError('MRN and First name are required.');
      return;
    }

    createMutation.mutate(form);
  };

  const patients = data ?? [];

  return (
    <PageContainer
      title="Patients"
      subtitle="Manage patients registered in the clinic."
      actions={
        canEdit && (
          <Button
            variant="contained"
            color="primary"
            onClick={() => setOpenDialog(true)}
          >
            New Patient
          </Button>
        )
      }
    >
      <Paper elevation={0}>
        <Box p={2}>
          {isLoading ? (
            <Typography>Loading...</Typography>
          ) : (
            <Table size="small">
              <TableHead>
                  <TableRow>
                    <TableCell>MRN</TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell>Gender</TableCell>
                    <TableCell>Phone</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>City</TableCell>
                    <TableCell>Created</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
              <TableBody>
                {patients.map((p) => (
                  <TableRow key={p.patientId} hover>
                    <TableCell>{p.mrn}</TableCell>
                    <TableCell>
                      {p.firstName} {p.lastName}
                    </TableCell>
                    <TableCell>{p.gender}</TableCell>
                    <TableCell>{p.phoneNumber}</TableCell>
                    <TableCell>{p.email}</TableCell>
                    <TableCell>{p.city}</TableCell>
                    <TableCell>
                      {new Date(p.createdDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell align="right">
                      <IconButton
                        size="small"
                        onClick={() =>
                          navigate(`/patients/${p.patientId}/documents`)
                        }
                      >
                        <DescriptionIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
                {patients.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7}>
                      <Typography color="text.secondary">
                        No patients found.
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </Box>
      </Paper>

      {canEdit && (
        <Dialog
          open={openDialog}
          onClose={() => setOpenDialog(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>New Patient</DialogTitle>
          <form onSubmit={handleSubmit}>
            <DialogContent dividers>
              <Stack spacing={2}>
                <TextField
                  label="MRN"
                  name="mrn"
                  value={form.mrn}
                  onChange={handleChange}
                  required
                  fullWidth
                />
                <Stack direction="row" spacing={2}>
                  <TextField
                    label="First Name"
                    name="firstName"
                    value={form.firstName}
                    onChange={handleChange}
                    required
                    fullWidth
                  />
                  <TextField
                    label="Last Name"
                    name="lastName"
                    value={form.lastName ?? ''}
                    onChange={handleChange}
                    fullWidth
                  />
                </Stack>
                <Stack direction="row" spacing={2}>
                  <TextField
                    label="Gender"
                    name="gender"
                    value={form.gender ?? ''}
                    onChange={handleChange}
                    fullWidth
                  />
                  <TextField
                    label="Phone"
                    name="phoneNumber"
                    value={form.phoneNumber ?? ''}
                    onChange={handleChange}
                    fullWidth
                  />
                </Stack>
                <TextField
                  label="Email"
                  name="email"
                  value={form.email ?? ''}
                  onChange={handleChange}
                  type="email"
                  fullWidth
                />
                <Stack direction="row" spacing={2}>
                  <TextField
                    label="City"
                    name="city"
                    value={form.city ?? ''}
                    onChange={handleChange}
                    fullWidth
                  />
                  <TextField
                    label="Country"
                    name="country"
                    value={form.country ?? ''}
                    onChange={handleChange}
                    fullWidth
                  />
                </Stack>
                {error && (
                  <Typography color="error" variant="body2">
                    {error}
                  </Typography>
                )}
              </Stack>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
              <Button
                type="submit"
                variant="contained"
                disabled={createMutation.isPending}
              >
                {createMutation.isPending ? 'Saving...' : 'Save'}
              </Button>
            </DialogActions>
          </form>
        </Dialog>
      )}
    </PageContainer>
  );
};