// src/components/layout/MainLayout.tsx
import { useState } from 'react';
import { Box } from '@mui/material';
import { Outlet } from 'react-router-dom';
import { TopBar } from './TopBar';
import { Sidebar } from './Sidebar';

export const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleMenuClick = () => {
    setSidebarOpen((prev) => !prev);
  };

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        width: '100%',
        bgcolor: (theme) => theme.palette.background.default,
        overflowX: 'hidden', // prevent horizontal scroll at root level
      }}
    >
      <TopBar onMenuClick={handleMenuClick} />
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          // top bar is fixed, so add top padding instead of margin
          pt: 10, // ~80px, adjust if your AppBar height is different
          // IMPORTANT: no margin-left here; Drawer handles its own width
          width: '100%',
          maxWidth: '100vw',
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
};