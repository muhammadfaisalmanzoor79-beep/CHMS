import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Container,
  Box,
  Paper,
  TextField,
  Button,
  Typography,
} from '@mui/material';
import { useMutation } from '@tanstack/react-query';
import { login } from '../api/authApi';
import type { LoginRequest, LoginResponse } from '../api/authApi';
import { useAuth } from '../AuthContext';

export const LoginPage = () => {
  const [form, setForm] = useState<LoginRequest>({
    userName: '',
    password: '',
  });
  const [error, setError] = useState<string | null>(null);
  const { login: loginCtx } = useAuth();
  const navigate = useNavigate();
  const location = useLocation() as any;

  const mutation = useMutation<LoginResponse, any, LoginRequest>({
    mutationFn: login,
    onSuccess: (data) => {
      loginCtx({
        token: data.token,
        user: {
          userId: data.userId,
          userName: data.userName,
          email: data.email,
          clinicId: data.clinicId ?? null,
          roles: data.roles,
        },
      });

      const from = location.state?.from?.pathname || '/';
      navigate(from, { replace: true });
    },
    onError: (err: any) => {
      const msg =
        err?.response?.data?.message || 'Invalid username or password';
      setError(msg);
    },
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    mutation.mutate(form);
  };

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Paper sx={{ p: 4, width: '100%' }}>
          <Typography variant="h5" mb={2}>
            CHMS Login
          </Typography>

          <form onSubmit={handleSubmit}>
            <TextField
              label="Username"
              name="userName"
              value={form.userName}
              onChange={handleChange}
              margin="normal"
              fullWidth
              required
            />
            <TextField
              label="Password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              margin="normal"
              fullWidth
              required
            />

            {error && (
              <Typography color="error" variant="body2" mt={1}>
                {error}
              </Typography>
            )}

            <Button
              type="submit"
              variant="contained"
              color="primary"
              fullWidth
              sx={{ mt: 2 }}
              disabled={mutation.isPending}
            >
              {mutation.isPending ? 'Logging in...' : 'Login'}
            </Button>
          </form>
        </Paper>
      </Box>
    </Container>
  );
};