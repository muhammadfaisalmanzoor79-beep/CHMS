// src/features/dashboard/pages/DashboardPage.tsx
import { useQuery } from '@tanstack/react-query';
import {
  Box,
  Grid,
  Paper,
  Typography,
  CircularProgress,
} from '@mui/material';
import { useAuth } from '../../auth/AuthContext';
import { ROLES } from '../../../constants/roles';
import { getClinicDashboard } from '../api/reportsApi';
import { PageContainer } from '../../../components/common/PageContainer';

export const DashboardPage = () => {
  const { user, hasRole } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ['clinic-dashboard'],
    queryFn: getClinicDashboard,
    enabled: !!user && !!user.clinicId && !hasRole(ROLES.SuperAdmin), // SuperAdmin has no clinic
  });

  // Simple variant for SuperAdmin
  if (hasRole(ROLES.SuperAdmin)) {
    return (
      <PageContainer
        title="Platform Dashboard"
        subtitle="Overview for the SuperAdmin."
      >
        <Paper sx={{ p: 3 }}>
          <Typography>
            This is the SuperAdmin dashboard. In the future you can show global
            stats here (total clinics, active clinics, etc.).
          </Typography>
        </Paper>
      </PageContainer>
    );
  }

  return (
    <PageContainer
      title="Clinic Dashboard"
      subtitle="Key statistics for your clinic today."
    >
      {isLoading || !data ? (
        <Box display="flex" justifyContent="center" mt={4}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="subtitle2" color="text.secondary">
                Total Patients
              </Typography>
              <Typography variant="h4">{data.totalPatients}</Typography>
            </Paper>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="subtitle2" color="text.secondary">
                Appointments Today
              </Typography>
              <Typography variant="h4">
                {data.totalAppointmentsToday}
              </Typography>
            </Paper>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="subtitle2" color="text.secondary">
                Completed Today
              </Typography>
              <Typography variant="h4">
                {data.completedAppointmentsToday}
              </Typography>
            </Paper>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="subtitle2" color="text.secondary">
                Revenue This Month
              </Typography>
              <Typography variant="h4">
                {data.revenueThisMonth.toLocaleString(undefined, {
                  style: 'currency',
                  currency: 'USD',
                })}
              </Typography>
            </Paper>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="subtitle2" color="text.secondary">
                New Patients This Month
              </Typography>
              <Typography variant="h4">
                {data.newPatientsThisMonth}
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      )}
    </PageContainer>
  );
};