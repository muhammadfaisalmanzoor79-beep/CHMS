// src/components/layout/TopBar.tsx
import { AppBar, Toolbar, Typography, Box, IconButton } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import LogoutIcon from '@mui/icons-material/Logout';
import { useAuth } from '../../features/auth/AuthContext';

interface TopBarProps {
  onMenuClick: () => void;
}

export const TopBar = ({ onMenuClick }: TopBarProps) => {
  const { user, logout } = useAuth();

  return (
    <AppBar
      position="fixed"
      elevation={1}
      color="inherit"
      sx={{
        backdropFilter: 'blur(10px)',
        backgroundColor: 'rgba(255,255,255,0.9)',
      }}
    >
      <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
        <Box display="flex" alignItems="center" gap={1}>
          <IconButton
            edge="start"
            onClick={onMenuClick}
            sx={{ mr: 1, display: { xs: 'inline-flex', md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" color="primary" fontWeight={700}>
            CHMS
          </Typography>
        </Box>

        <Box display="flex" alignItems="center" gap={2}>
          <Box textAlign="right">
            <Typography variant="body2" color="text.primary" fontWeight={500}>
              {user?.userName}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {user?.roles.join(', ')}
            </Typography>
          </Box>
          <IconButton color="error" onClick={logout}>
            <LogoutIcon />
          </IconButton>
        </Box>
      </Toolbar>
    </AppBar>
  );
};