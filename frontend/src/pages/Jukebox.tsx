/**
 * Main Jukebox page - combines all components
 */

import React from 'react';
import {
  Container,
  Paper,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Box,
  Avatar,
  Menu,
  MenuItem,
  Stack,
  Tooltip,
} from '@mui/material';
import {
  Logout as LogoutIcon,
  AccountCircle as AccountIcon,
  Fullscreen as FullscreenIcon,
  FullscreenExit as FullscreenExitIcon,
} from '@mui/icons-material';
import { useCurrentUser, useLogout } from '../hooks/useAuth';
import { useFullscreen } from '../hooks/useFullscreen';
import TokenDisplay from '../components/TokenDisplay';
import NowPlaying from '../components/NowPlaying';
import QueueList from '../components/QueueList';
import SearchMusic from '../components/SearchMusic';
import PlaylistHistory from '../components/PlaylistHistory';

const Jukebox: React.FC = () => {
  const { data: user } = useCurrentUser();
  const logoutMutation = useLogout();
  const { isFullscreen, toggleFullscreen } = useFullscreen();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <Box sx={{ flexGrow: 1, minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            🎵 Jukebox
          </Typography>

          <Box sx={{ mr: 2 }}>
            <TokenDisplay />
          </Box>

          <Tooltip title={isFullscreen ? "Salir de pantalla completa (F11 o F)" : "Pantalla completa (F11 o F)"}>
            <IconButton
              color="inherit"
              onClick={toggleFullscreen}
            >
              {isFullscreen ? <FullscreenExitIcon /> : <FullscreenIcon />}
            </IconButton>
          </Tooltip>

          <IconButton
            size="large"
            onClick={handleMenu}
            color="inherit"
          >
            {user?.avatar_url ? (
              <Avatar src={user.avatar_url} sx={{ width: 32, height: 32 }} />
            ) : (
              <AccountIcon />
            )}
          </IconButton>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleClose}
          >
            <MenuItem disabled>
              <Box>
                <Typography variant="subtitle2">{user?.display_name}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {user?.email}
                </Typography>
              </Box>
            </MenuItem>
            <MenuItem onClick={handleLogout}>
              <LogoutIcon sx={{ mr: 1 }} />
              Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ mt: 3, mb: 3 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
          {/* Now Playing - Left Column */}
          <Box sx={{ width: { xs: '100%', md: '33%' } }}>
            <NowPlaying />
          </Box>

          {/* Queue and Search - Right Column */}
          <Box sx={{ width: { xs: '100%', md: '67%' } }}>
            <Stack spacing={3}>
              {/* Queue List */}
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Lista de Temas
                </Typography>
                <QueueList />
              </Paper>

              {/* Search */}
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Buscá Música
                </Typography>
                <SearchMusic />
              </Paper>

              {/* Playlist History */}
              <Box sx={{ height: '500px' }}>
                <PlaylistHistory />
              </Box>
            </Stack>
          </Box>
        </Stack>
      </Container>
    </Box>
  );
};

export default Jukebox;
