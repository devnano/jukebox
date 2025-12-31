/**
 * Player page - full-screen display for central playback device
 */

import React from 'react';
import {
  Box,
  Container,
  Grid,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemText,
  Avatar,
  Chip,
  LinearProgress,
} from '@mui/material';
import {
  MusicNote as MusicIcon,
  People as PeopleIcon,
} from '@mui/icons-material';
import { useCurrentSong, useQueue } from '../hooks/useQueue';
import { usePlaybackState } from '../hooks/usePlayback';
import JoinQRCode from '../components/JoinQRCode';
import { formatDuration } from '../utils/formatTime';

const Player: React.FC = () => {
  const { data: currentSong } = useCurrentSong();
  const { data: queue } = useQueue();
  const { data: playbackState } = usePlaybackState();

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
        <Grid container spacing={3}>
          {/* Main Display - Left Side */}
          <Grid item xs={12} md={8}>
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

                {currentSong.song.thumbnail_url && (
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
                <Typography variant="body1" color="text.secondary" gutterBottom>
                  Added by {currentSong.user_name}
                </Typography>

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
          </Grid>

          {/* Queue Preview and QR Code - Right Side */}
          <Grid item xs={12} md={4}>
            <Grid container spacing={3}>
              {/* QR Code */}
              <Grid item xs={12}>
                <JoinQRCode size={250} />
              </Grid>

              {/* Queue Count */}
              <Grid item xs={12}>
                <Paper sx={{ p: 2, textAlign: 'center' }}>
                  <PeopleIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                  <Typography variant="h4">{queue?.length || 0}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Songs in Queue
                  </Typography>
                </Paper>
              </Grid>

              {/* Up Next */}
              <Grid item xs={12}>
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
                            secondary={item.song.artist}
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
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default Player;

