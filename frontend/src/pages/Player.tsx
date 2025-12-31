/**
 * Player page - full-screen display for central playback device
 */

import React, { useEffect, useRef } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemText,
  Avatar,
  Chip,
  LinearProgress,
  Stack,
} from '@mui/material';
import {
  MusicNote as MusicIcon,
  People as PeopleIcon,
} from '@mui/icons-material';
import { useCurrentSong, useQueue } from '../hooks/useQueue';
import { usePlaybackState } from '../hooks/usePlayback';
import JoinQRCode from '../components/JoinQRCode';
import { formatDuration } from '../utils/formatTime';
import { playbackApi } from '../api/jukeboxApi';

const Player: React.FC = () => {
  const { data: currentSong } = useCurrentSong();
  const { data: queue } = useQueue();
  const { data: playbackState } = usePlaybackState();
  const hasAttemptedStart = useRef(false);

  // Auto-start playback if there are songs queued but nothing playing
  // Only attempt once to prevent restarting when loading from other devices
  useEffect(() => {
    // Skip if we've already attempted to start
    if (hasAttemptedStart.current) {
      return;
    }

    // Wait for data to load before attempting to start
    const timer = setTimeout(() => {
      // Double-check conditions after timeout
      if (!hasAttemptedStart.current && !currentSong && queue && queue.length > 0) {
        hasAttemptedStart.current = true;
        console.log('Attempting to start playback...');
        playbackApi.start()
          .then((response) => {
            console.log('Playback start response:', response.data.message);
          })
          .catch((error) => {
            console.error('Failed to start playback:', error);
            // Reset flag on error so user can retry
            hasAttemptedStart.current = false;
          });
      }
    }, 1500); // Wait 1.5 seconds for data to load

    return () => clearTimeout(timer);
  }, [currentSong, queue]); // Re-check when data changes

  const progress = currentSong && playbackState
    ? (playbackState.playback_position_ms / currentSong.song.duration_ms) * 100
    : 0;

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'background.default',
        py: 4,
      }}
    >
      <Container maxWidth="xl">
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
          {/* Main Display - Left Side */}
          <Box sx={{ width: { xs: '100%', md: '67%' } }}>
            {currentSong ? (
              <Paper
                elevation={4}
                sx={{
                  p: 4,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Chip
                  label="NOW PLAYING"
                  color="primary"
                  sx={{ mb: 3, fontSize: '1rem', px: 2, py: 1 }}
                />

                {/* YouTube Player */}
                {currentSong.song.service === 'youtube' && currentSong.song.service_id && (
                  <Box
                    sx={{
                      width: '100%',
                      maxWidth: 800,
                      aspectRatio: '16/9',
                      mb: 3,
                      borderRadius: 2,
                      overflow: 'hidden',
                      boxShadow: 3,
                    }}
                  >
                    <iframe
                      width="100%"
                      height="100%"
                      src={`https://www.youtube.com/embed/${currentSong.song.service_id}?autoplay=1&rel=0`}
                      title={currentSong.song.title}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      style={{ display: 'block' }}
                    />
                  </Box>
                )}

                {/* Spotify Player or Thumbnail fallback */}
                {currentSong.song.service === 'spotify' && currentSong.song.thumbnail_url && (
                  <Box
                    component="img"
                    src={currentSong.song.thumbnail_url}
                    alt={currentSong.song.title}
                    sx={{
                      width: '100%',
                      maxWidth: 500,
                      maxHeight: 500,
                      objectFit: 'cover',
                      borderRadius: 2,
                      mb: 3,
                      boxShadow: 3,
                    }}
                  />
                )}

                <Typography variant="h3" component="h1" gutterBottom textAlign="center">
                  {currentSong.song.title}
                </Typography>
                <Typography variant="h5" color="text.secondary" gutterBottom textAlign="center">
                  {currentSong.song.artist}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mt: 1 }}>
                  <Avatar 
                    sx={{ width: 32, height: 32 }}
                  >
                    {currentSong.user_name.charAt(0).toUpperCase()}
                  </Avatar>
                  <Typography variant="h6" color="primary">
                    Queued by {currentSong.user_name}
                  </Typography>
                </Box>

                <Box sx={{ width: '100%', maxWidth: 600, mt: 3 }}>
                  <LinearProgress
                    variant="determinate"
                    value={progress}
                    sx={{ height: 10, borderRadius: 1 }}
                  />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      {formatDuration(playbackState?.playback_position_ms || 0)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {formatDuration(currentSong.song.duration_ms)}
                    </Typography>
                  </Box>
                </Box>

                <Chip
                  label={currentSong.song.service === 'spotify' ? 'Spotify' : 'YouTube'}
                  sx={{ mt: 2 }}
                />
              </Paper>
            ) : (
              <Paper
                elevation={4}
                sx={{
                  p: 8,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                }}
              >
                <MusicIcon sx={{ fontSize: 120, color: 'text.disabled', mb: 3 }} />
                <Typography variant="h3" gutterBottom>
                  No Song Playing
                </Typography>
                <Typography variant="h6" color="text.secondary">
                  Scan the QR code to add songs to the queue
                </Typography>
              </Paper>
            )}
          </Box>

          {/* Queue Preview and QR Code - Right Side */}
          <Box sx={{ width: { xs: '100%', md: '33%' } }}>
            <Stack spacing={3}>
              {/* QR Code */}
              <JoinQRCode size={250} />

              {/* Queue Count */}
              <Paper sx={{ p: 2, textAlign: 'center' }}>
                <PeopleIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                <Typography variant="h4">{queue?.length || 0}</Typography>
                <Typography variant="body2" color="text.secondary">
                  Songs in Queue
                </Typography>
              </Paper>

              {/* Up Next */}
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Up Next
                </Typography>
                {queue && queue.length > 0 ? (
                  <List dense>
                    {queue.slice(0, 5).map((item, index) => (
                      <ListItem key={item.id} sx={{ px: 0 }}>
                        <Box sx={{ mr: 1, minWidth: 25, color: 'text.secondary' }}>
                          #{index + 1}
                        </Box>
                        <Avatar
                          src={item.song.thumbnail_url || undefined}
                          variant="rounded"
                          sx={{ mr: 1, width: 40, height: 40 }}
                        >
                          <MusicIcon />
                        </Avatar>
                        <ListItemText
                          primary={item.song.title}
                          secondary={`${item.song.artist} • by ${item.user_name}`}
                          primaryTypographyProps={{ noWrap: true }}
                          secondaryTypographyProps={{ noWrap: true }}
                        />
                      </ListItem>
                    ))}
                    {queue.length > 5 && (
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1, textAlign: 'center' }}>
                        +{queue.length - 5} more songs
                      </Typography>
                    )}
                  </List>
                ) : (
                  <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ py: 2 }}>
                    Queue is empty
                  </Typography>
                )}
              </Paper>
            </Stack>
          </Box>
        </Stack>
      </Container>
    </Box>
  );
};

export default Player;
