import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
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
  roles?: string[]; // if omitted, visible to all authenticated
}

const baseNavItems: NavItem[] = [
  { label: 'Dashboard', icon: <DashboardIcon />, path: '/' },
  { label: 'Patients', icon: <PersonIcon />, path: '/patients', roles: [ROLES.ClinicAdmin, ROLES.Receptionist, ROLES.Doctor] },
  { label: 'Appointments', icon: <EventIcon />, path: '/appointments', roles: [ROLES.ClinicAdmin, ROLES.Receptionist, ROLES.Doctor] },
  { label: 'Visits', icon: <LocalHospitalIcon />, path: '/visits', roles: [ROLES.Doctor, ROLES.ClinicAdmin] },
  { label: 'Billing', icon: <ReceiptLongIcon />, path: '/billing', roles: [ROLES.ClinicAdmin, ROLES.Billing] },
];

const superAdminExtra: NavItem[] = [
  { label: 'Clinics', icon: <BusinessIcon />, path: '/super-admin/clinics', roles: [ROLES.SuperAdmin] },
];

const clinicAdminExtra: NavItem[] = [
  { label: 'Clinic Users', icon: <PeopleIcon />, path: '/clinic-admin/users', roles: [ROLES.ClinicAdmin] },
  { label: 'Clinic Services', icon: <BusinessIcon />, path: '/clinic-admin/services', roles: [ROLES.ClinicAdmin] },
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
        [`& .MuiDrawer-paper`]: {
          width: drawerWidth,
          boxSizing: 'border-box',
        },
        display: { xs: 'none', md: 'block' },
      }}
      open={open}
    >
      <Toolbar />
      <List>
        {visibleItems.map((item) => (
          <ListItemButton
            key={item.path}
            selected={location.pathname === item.path}
            onClick={() => handleNavigate(item.path)}
          >
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItemButton>
        ))}
      </List>
    </Drawer>
  );
};