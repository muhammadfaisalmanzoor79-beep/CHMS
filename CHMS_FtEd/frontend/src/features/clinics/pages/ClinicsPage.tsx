// src/features/clinics/pages/ClinicsPage.tsx
import { useState } from 'react';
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
  Chip,
  Divider,
} from '@mui/material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type {
  CreateClinicRequest,
  Clinic,
} from '../api/clinicsApi';
import {
  getClinics,
  createClinic,
} from '../api/clinicsApi';
import { useAuth } from '../../auth/AuthContext';
import { ROLES } from '../../../constants/roles';
import { Navigate } from 'react-router-dom';
import { PageContainer } from '../../../components/common/PageContainer';

export const ClinicsPage = () => {
  const { hasRole } = useAuth();
  const queryClient = useQueryClient();

  const [openDialog, setOpenDialog] = useState(false);
  const [form, setForm] = useState<CreateClinicRequest>({
    name: '',
    code: '',
    legalName: '',
    phoneNumber: '',
    email: '',
    websiteUrl: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    country: '',
    subscriptionPlan: '',
  });
  const [error, setError] = useState<string | null>(null);

  // Only SuperAdmin
  if (!hasRole(ROLES.SuperAdmin)) {
    return <Navigate to="/" replace />;
  }

  const { data, isLoading } = useQuery<Clinic[]>({
    queryKey: ['clinics'],
    queryFn: getClinics,
  });

  const createMutation = useMutation({
    mutationFn: createClinic,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clinics'] });
      setOpenDialog(false);
      setForm({
        name: '',
        code: '',
        legalName: '',
        phoneNumber: '',
        email: '',
        websiteUrl: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        postalCode: '',
        country: '',
        subscriptionPlan: '',
      });
      setError(null);
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.message || 'Failed to create clinic';
      setError(msg);
    },
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.name.trim() || !form.code.trim()) {
      setError('Name and Code are required.');
      return;
    }

    createMutation.mutate(form);
  };

  const clinics = data ?? [];
  const totalClinics = clinics.length;
  const activeClinics = clinics.filter((c) => c.isActive).length;

  return (
    <PageContainer
      title="Clinics"
      subtitle="Manage all clinics (tenants) registered on the platform."
      actions={
        <Button
          variant="contained"
          color="primary"
          onClick={() => setOpenDialog(true)}
        >
          New Clinic
        </Button>
      }
    >
      {/* Top stats card */}
      <Box mb={2}>
        <Paper
          elevation={0}
          sx={{
            p: 2,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Box>
            <Typography variant="subtitle2" color="text.secondary">
              Total Clinics
            </Typography>
            <Typography variant="h5">{totalClinics}</Typography>
          </Box>
          <Divider orientation="vertical" flexItem sx={{ mx: 2 }} />
          <Box>
            <Typography variant="subtitle2" color="text.secondary">
              Active Clinics
            </Typography>
            <Typography variant="h5">{activeClinics}</Typography>
          </Box>
        </Paper>
      </Box>

      {/* Table */}
      <Paper elevation={0}>
        <Box p={2}>
          {isLoading ? (
            <Typography>Loading...</Typography>
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Code</TableCell>
                  <TableCell>City</TableCell>
                  <TableCell>Country</TableCell>
                  <TableCell>Subscription</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Created</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {clinics.map((c) => (
                  <TableRow key={c.clinicId} hover>
                    <TableCell sx={{ fontWeight: 500 }}>{c.name}</TableCell>
                    <TableCell>{c.code}</TableCell>
                    <TableCell>{c.city}</TableCell>
                    <TableCell>{c.country}</TableCell>
                    <TableCell>{c.subscriptionPlan || '-'}</TableCell>
                    <TableCell>
                      <Chip
                        label={c.isActive ? 'Active' : 'Inactive'}
                        size="small"
                        color={c.isActive ? 'success' : 'default'}
                        variant={c.isActive ? 'filled' : 'outlined'}
                      />
                    </TableCell>
                    <TableCell>
                      {new Date(c.createdDate).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
                {clinics.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7}>
                      <Typography color="text.secondary">
                        No clinics found. Click &quot;New Clinic&quot; to add
                        the first one.
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </Box>
      </Paper>

      {/* Create dialog */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>New Clinic</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent dividers>
            <Stack spacing={2}>
              <TextField
                label="Name"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                fullWidth
              />
              <TextField
                label="Code"
                name="code"
                value={form.code}
                onChange={handleChange}
                required
                fullWidth
              />
              <TextField
                label="Legal Name"
                name="legalName"
                value={form.legalName ?? ''}
                onChange={handleChange}
                fullWidth
              />
              <Stack direction="row" spacing={2}>
                <TextField
                  label="Phone"
                  name="phoneNumber"
                  value={form.phoneNumber ?? ''}
                  onChange={handleChange}
                  fullWidth
                />
                <TextField
                  label="Email"
                  name="email"
                  value={form.email ?? ''}
                  onChange={handleChange}
                  type="email"
                  fullWidth
                />
              </Stack>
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
              <TextField
                label="Subscription Plan"
                name="subscriptionPlan"
                value={form.subscriptionPlan ?? ''}
                onChange={handleChange}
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
    </PageContainer>
  );
};