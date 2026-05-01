// src/components/layout/Sidebar.tsx
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import BusinessIcon from '@mui/icons-material/Business';
import PeopleIcon from '@mui/icons-material/People';
import PersonIcon from '@mui/icons-material/Person';
import EventIcon from '@mui/icons-material/Event';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/AuthContext';
import { ROLES } from '../../constants/roles';

const drawerWidth = 240;

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

interface NavItem {
  label: string;
  icon: React.ReactNode;
  path: string;
  roles?: string[];
}

const baseNavItems: NavItem[] = [
  { label: 'Dashboard', icon: <DashboardIcon />, path: '/' },
  {
    label: 'Patients',
    icon: <PersonIcon />,
    path: '/patients',
    roles: [ROLES.ClinicAdmin, ROLES.Receptionist, ROLES.Doctor],
  },
  {
    label: 'Appointments',
    icon: <EventIcon />,
    path: '/appointments',
    roles: [ROLES.ClinicAdmin, ROLES.Receptionist, ROLES.Doctor],
  },
  {
    label: 'Visits',
    icon: <LocalHospitalIcon />,
    path: '/appointments', // or a real visits list route if you add one
    roles: [ROLES.Doctor, ROLES.ClinicAdmin],
  },
  {
    label: 'Billing',
    icon: <ReceiptLongIcon />,
    path: '/billing',
    roles: [ROLES.ClinicAdmin, ROLES.Billing],
  },
];

const superAdminExtra: NavItem[] = [
  {
    label: 'Clinics',
    icon: <BusinessIcon />,
    path: '/super-admin/clinics',
    roles: [ROLES.SuperAdmin],
  },
];

const clinicAdminExtra: NavItem[] = [
  {
    label: 'Clinic Users',
    icon: <PeopleIcon />,
    path: '/clinic-admin/users',
    roles: [ROLES.ClinicAdmin],
  },
  {
    label: 'Clinic Services',
    icon: <BusinessIcon />,
    path: '/clinic-admin/services',
    roles: [ROLES.ClinicAdmin],
  },
];

export const Sidebar = ({ open, onClose }: SidebarProps) => {
  const { user, hasRole } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) return null;

  let items = [...baseNavItems];

  if (hasRole(ROLES.SuperAdmin)) items = items.concat(superAdminExtra);
  if (hasRole(ROLES.ClinicAdmin)) items = items.concat(clinicAdminExtra);

  const visibleItems = items.filter(
    (item) => !item.roles || item.roles.some((r) => user.roles.includes(r)),
  );

  const handleNavigate = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        display: { xs: 'none', md: 'block' },
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          borderRight: '1px solid #e5e7eb',
          backgroundColor: '#F9FAFB',
        },
      }}
      open={open}
    >
      <Toolbar sx={{ px: 2 }}>
        <Typography variant="h6" fontWeight={700} color="primary">
          CHMS
        </Typography>
      </Toolbar>
      <List sx={{ pt: 0 }}>
        {visibleItems.map((item) => {
          const selected = location.pathname === item.path;
          return (
            <ListItemButton
              key={item.path}
              selected={selected}
              onClick={() => handleNavigate(item.path)}
              sx={{
                mx: 1,
                borderRadius: 2,
                mb: 0.5,
                '&.Mui-selected': {
                  backgroundColor: 'rgba(59,130,246,0.12)',
                  '& .MuiListItemIcon-root, & .MuiListItemText-primary': {
                    color: 'primary.main',
                    fontWeight: 600,
                  },
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 36 }}>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          );
        })}
      </List>
    </Drawer>
  );
};