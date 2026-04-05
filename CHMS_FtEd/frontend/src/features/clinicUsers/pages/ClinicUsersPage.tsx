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
  MenuItem,
} from '@mui/material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type{
  ClinicUser,
  CreateClinicUserRequest
} from '../api/clinicUsersApi';
import {
  getClinicUsers,
  createClinicUser
} from '../api/clinicUsersApi';
import { PageContainer } from '../../../components/common/PageContainer';
import { useAuth } from '../../auth/AuthContext';
import { ROLES } from '../../../constants/roles';
import { Navigate } from 'react-router-dom';

const ROLE_OPTIONS = [
  ROLES.ClinicAdmin,
  ROLES.Doctor,
  ROLES.Receptionist,
  ROLES.Billing,
];

export const ClinicUsersPage = () => {
  const { hasRole } = useAuth();
  const queryClient = useQueryClient();

  if (!hasRole(ROLES.ClinicAdmin)) {
    return <Navigate to="/" replace />;
  }

  const [openDialog, setOpenDialog] = useState(false);
  const [form, setForm] = useState<CreateClinicUserRequest>({
    firstName: '',
    lastName: '',
    userName: '',
    email: '',
    password: '',
    gender: '',
    dateOfBirth: '',
    phoneNumber: '',
    roleName: ROLES.Doctor,
  });
  const [error, setError] = useState<string | null>(null);

  const { data, isLoading } = useQuery<ClinicUser[]>({
    queryKey: ['clinic-users'],
    queryFn: getClinicUsers,
  });

  const createMutation = useMutation({
    mutationFn: createClinicUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clinic-users'] });
      setOpenDialog(false);
      setError(null);
      setForm({
        firstName: '',
        lastName: '',
        userName: '',
        email: '',
        password: '',
        gender: '',
        dateOfBirth: '',
        phoneNumber: '',
        roleName: ROLES.Doctor,
      });
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.message || 'Failed to create user';
      setError(msg);
    },
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.firstName.trim() || !form.userName.trim() || !form.password) {
      setError('First name, username and password are required.');
      return;
    }

    createMutation.mutate(form);
  };

  const users = data ?? [];

  return (
    <PageContainer
      title="Clinic Users"
      subtitle="Manage staff and access within this clinic."
      actions={
        <Button
          variant="contained"
          color="primary"
          onClick={() => setOpenDialog(true)}
        >
          New User
        </Button>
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
                  <TableCell>Name</TableCell>
                  <TableCell>Username</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Phone</TableCell>
                  <TableCell>Roles</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Created</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.userId} hover>
                    <TableCell>
                      {u.firstName} {u.lastName}
                    </TableCell>
                    <TableCell>{u.userName}</TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>{u.phoneNumber}</TableCell>
                    <TableCell>
                      {u.roles.map((r) => (
                        <Chip
                          key={r}
                          label={r}
                          size="small"
                          sx={{ mr: 0.5, mb: 0.5 }}
                        />
                      ))}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={u.isActive ? 'Active' : 'Inactive'}
                        size="small"
                        color={u.isActive ? 'success' : 'default'}
                      />
                    </TableCell>
                    <TableCell>
                      {new Date(u.createdDate).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
                {users.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7}>
                      <Typography color="text.secondary">
                        No users found. Click &quot;New User&quot; to add staff.
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </Box>
      </Paper>

      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>New Clinic User</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent dividers>
            <Stack spacing={2}>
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

              <TextField
                label="Username"
                name="userName"
                value={form.userName}
                onChange={handleChange}
                required
                fullWidth
              />

              <TextField
                label="Email"
                name="email"
                value={form.email}
                onChange={handleChange}
                type="email"
                required
                fullWidth
              />

              <TextField
                label="Password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                required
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
                  label="Role"
                  name="roleName"
                  value={form.roleName}
                  onChange={handleChange}
                  select
                  fullWidth
                >
                  {ROLE_OPTIONS.map((role) => (
                    <MenuItem key={role} value={role}>
                      {role}
                    </MenuItem>
                  ))}
                </TextField>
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
    </PageContainer>
  );
};