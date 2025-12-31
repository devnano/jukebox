/**
 * Main Jukebox page - combines all components
 */

import React from 'react';
import {
  Container,
  Grid,
  Paper,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Box,
  Avatar,
  Menu,
  MenuItem,
} from '@mui/material';
import {
  Logout as LogoutIcon,
  AccountCircle as AccountIcon,
} from '@mui/icons-material';
import { useCurrentUser, useLogout } from '../hooks/useAuth';
import TokenDisplay from '../components/TokenDisplay';
import NowPlaying from '../components/NowPlaying';
import QueueList from '../components/QueueList';
import SearchMusic from '../components/SearchMusic';

const Jukebox: React.FC = () => {
  const { data: user } = useCurrentUser();
  const logoutMutation = useLogout();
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
        <Grid container spacing={3}>
          {/* Now Playing - Left Column */}
          <Grid item xs={12} md={4}>
            <NowPlaying />
          </Grid>

          {/* Queue and Search - Right Column */}
          <Grid item xs={12} md={8}>
            <Grid container spacing={3}>
              {/* Queue List */}
              <Grid item xs={12}>
                <Paper sx={{ p: 2 }}>
                  <Typography variant="h6" gutterBottom>
                    Queue
                  </Typography>
                  <QueueList />
                </Paper>
              </Grid>

              {/* Search */}
              <Grid item xs={12}>
                <Paper sx={{ p: 2 }}>
                  <Typography variant="h6" gutterBottom>
                    Search Music
                  </Typography>
                  <SearchMusic />
                </Paper>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default Jukebox;

