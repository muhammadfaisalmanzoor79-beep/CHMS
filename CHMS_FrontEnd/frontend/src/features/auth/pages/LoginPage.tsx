// src/features/auth/pages/LoginPage.tsx
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Stack,
  InputAdornment,
  Container,
  alpha,
} from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import LockIcon from '@mui/icons-material/Lock';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import { useMutation } from '@tanstack/react-query';
import type { LoginRequest, LoginResponse } from '../api/authApi';
import { login } from '../api/authApi';
import { useAuth } from '../AuthContext';
import { useSnackbar } from 'notistack';
import { useApiErrorHandler } from '../../../hooks/useApiErrorHandler';

export const LoginPage = () => {
  const [form, setForm] = useState<LoginRequest>({
    userName: '',
    password: '',
  });
  const { login: loginCtx } = useAuth();
  const navigate = useNavigate();
  const location = useLocation() as any;
  const { enqueueSnackbar } = useSnackbar();
  const handleApiError = useApiErrorHandler();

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
      enqueueSnackbar('Welcome back!', { variant: 'success' });
      const from = location.state?.from?.pathname || '/';
      navigate(from, { replace: true });
    },
    onError: (err) => handleApiError(err, 'Invalid username or password'),
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate(form);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100vw', // Ensures full width
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        // Modern Healthcare Gradient
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 40%, #0369a1 100%)',
        position: 'fixed', // Fixes the "white side" issue on scroll
        top: 0,
        left: 0,
        overflowY: 'auto',
      }}
    >
      <Container maxWidth="lg">
        <Paper
          elevation={24}
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            minHeight: { md: '600px' },
            borderRadius: 6,
            overflow: 'hidden',
            bgcolor: alpha('#ffffff', 0.95),
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          {/* Left Side: Branding & Info */}
          <Box
            sx={{
              flex: 1.2,
              p: 6,
              background: 'linear-gradient(225deg, #0284c7 0%, #0369a1 100%)',
              color: 'white',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              position: 'relative',
            }}
          >
            {/* Background Decoration */}
            <MedicalServicesIcon 
                sx={{ 
                    position: 'absolute', 
                    top: -20, 
                    right: -20, 
                    fontSize: '200px', 
                    opacity: 0.1 
                }} 
            />

            <Stack spacing={3} sx={{ position: 'relative', zIndex: 1 }}>
              <Box>
                <Typography variant="h3" fontWeight={800} letterSpacing={-1}>
                  CHMS
                </Typography>
                <Typography variant="h6" sx={{ opacity: 0.9, fontWeight: 400 }}>
                  Clinical & Healthcare Management System
                </Typography>
              </Box>

              <Stack spacing={2} sx={{ py: 4 }}>
                {[
                  'Multi-clinic SaaS Architecture',
                  'Real-world Clinical Workflows',
                  'Secure Role-based Access'
                ].map((text) => (
                  <Stack key={text} direction="row" spacing={2} alignItems="center">
                    <Box sx={{ width: 8, height: 8, bgcolor: '#38bdf8', borderRadius: '50%' }} />
                    <Typography variant="body1">{text}</Typography>
                  </Stack>
                ))}
              </Stack>

              <Typography variant="body2" sx={{ opacity: 0.7, fontStyle: 'italic' }}>
                Built with modern ASP.NET Core & React Architecture
              </Typography>
            </Stack>
          </Box>

          {/* Right Side: Form */}
          <Box
            sx={{
              flex: 1,
              p: { xs: 4, md: 8 },
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              bgcolor: 'white',
            }}
          >
            <Typography variant="h4" fontWeight={700} color="text.primary" gutterBottom>
              Welcome Back
            </Typography>
            <Typography variant="body1" color="text.secondary" mb={5}>
              Please enter your details to sign in.
            </Typography>

            <form onSubmit={handleSubmit}>
              <Stack spacing={3}>
                <TextField
                  label="Username"
                  name="userName"
                  variant="outlined"
                  value={form.userName}
                  onChange={handleChange}
                  required
                  fullWidth
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                />

                <TextField
                  label="Password"
                  name="password"
                  type="password"
                  variant="outlined"
                  value={form.password}
                  onChange={handleChange}
                  required
                  fullWidth
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                />

                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  disabled={mutation.isPending}
                  sx={{
                    py: 1.8,
                    borderRadius: 3,
                    textTransform: 'none',
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    boxShadow: '0 10px 20px -10px rgba(2, 132, 199, 0.5)',
                    background: 'linear-gradient(to right, #0284c7, #0369a1)',
                    '&:hover': {
                        background: 'linear-gradient(to right, #0369a1, #075985)',
                    }
                  }}
                >
                  {mutation.isPending ? 'Authenticating...' : 'Sign In'}
                </Button>
              </Stack>
            </form>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};