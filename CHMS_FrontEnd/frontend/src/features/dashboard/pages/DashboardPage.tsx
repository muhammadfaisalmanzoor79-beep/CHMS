// src/features/dashboard/pages/DashboardPage.tsx
import { useQuery } from '@tanstack/react-query';
import {
  Box,
  Paper,
  Typography,
  Stack,
  alpha,
} from '@mui/material';

import PeopleIcon from '@mui/icons-material/People';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import { useAuth } from '../../auth/AuthContext';
import { ROLES } from '../../../constants/roles';
import { getClinicDashboard } from '../api/reportsApi';
import { PageContainer } from '../../../components/common/PageContainer';
import { LoadingState } from '../../../components/common/LoadingState';
import { ErrorState } from '../../../components/common/ErrorState';
import type { ClinicDashboard } from '../api/reportsApi'; // if you exported type from that file

// --- Reusable Stat Card Component ---
interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
}

const StatCard = ({ title, value, icon, color }: StatCardProps) => (
  <Paper
    elevation={0}
    sx={{
      p: 3,
      borderRadius: 4,
      border: '1px solid',
      borderColor: 'divider',
      transition: 'transform 0.2s, box-shadow 0.2s, border-color 0.2s',
      '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: `0 12px 24px -10px ${alpha(color, 0.25)}`,
        borderColor: alpha(color, 0.6),
      },
      backgroundColor: '#ffffff',
    }}
  >
    <Stack direction="row" spacing={2} alignItems="center">
      <Box
        sx={{
          display: 'flex',
          p: 1.5,
          borderRadius: 3,
          bgcolor: alpha(color, 0.08),
          color: color,
        }}
      >
        {icon}
      </Box>
      <Box>
        <Typography
          variant="subtitle2"
          color="text.secondary"
          fontWeight={600}
        >
          {title}
        </Typography>
        <Typography variant="h4" fontWeight={700}>
          {value}
        </Typography>
      </Box>
    </Stack>
  </Paper>
);

export const DashboardPage = () => {
  const { user, hasRole } = useAuth();

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<ClinicDashboard>({
    queryKey: ['clinic-dashboard'],
    queryFn: getClinicDashboard,
    enabled: !!user && !!user.clinicId && !hasRole(ROLES.SuperAdmin),
  });

  // Super Admin dashboard (no clinic)
  if (hasRole(ROLES.SuperAdmin)) {
    return (
      <PageContainer
        title="Platform Dashboard"
        subtitle="System-wide management overview."
      >
        <Paper
          sx={{
            p: 5,
            borderRadius: 4,
            background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            gap: 3,
          }}
        >
          <AdminPanelSettingsIcon sx={{ fontSize: 60, opacity: 0.8 }} />
          <Box>
            <Typography variant="h4" fontWeight={700} gutterBottom>
              Welcome, SuperAdmin
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.8 }}>
              This is the centralized control hub for the CHMS platform.
              Global statistics and clinic management tools will appear here.
            </Typography>
          </Box>
        </Paper>
      </PageContainer>
    );
  }

  // If user has no clinic assigned
  if (!user?.clinicId) {
    return (
      <PageContainer
        title="Clinic Dashboard"
        subtitle="Key statistics for your clinic today."
      >
        <Typography color="text.secondary">
          No clinic is associated with your account yet.
        </Typography>
      </PageContainer>
    );
  }

  return (
    <PageContainer
      title="Clinic Dashboard"
      subtitle="Key statistics for your clinic today."
    >
      {isLoading ? (
        <LoadingState message="Loading dashboard..." />
      ) : isError ? (
        <ErrorState
          message={
            error instanceof Error
              ? error.message
              : 'Failed to load dashboard data.'
          }
          onRetry={refetch}
        />
      ) : !data ? (
        <Typography color="text.secondary">
          No dashboard data available.
        </Typography>
      ) : (
        <Box
          display="grid"
          gap={3}
          gridTemplateColumns={{
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            md: 'repeat(3, 1fr)',
            lg: 'repeat(4, 1fr)',
          }}
        >
          <StatCard
            title="Total Patients"
            value={data.totalPatients}
            icon={<PeopleIcon />}
            color="#0284c7"
          />

          <StatCard
            title="Appointments Today"
            value={data.totalAppointmentsToday}
            icon={<CalendarMonthIcon />}
            color="#7c3aed"
          />

          <StatCard
            title="Completed Today"
            value={data.completedAppointmentsToday}
            icon={<CheckCircleOutlineIcon />}
            color="#10b981"
          />

          <StatCard
            title="Revenue (Month)"
            value={data.revenueThisMonth.toLocaleString(undefined, {
              style: 'currency',
              currency: 'USD',
              maximumFractionDigits: 0,
            })}
            icon={<AttachMoneyIcon />}
            color="#f59e0b"
          />

          <StatCard
            title="New Patients (Month)"
            value={data.newPatientsThisMonth}
            icon={<PersonAddIcon />}
            color="#ec4899"
          />
        </Box>
      )}
    </PageContainer>
  );
};