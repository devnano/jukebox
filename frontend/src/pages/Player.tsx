/**
 * Player page - full-screen display for central playback device
 */

import React, { useEffect, useRef, useState } from 'react';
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
  CheckCircle as PlayedIcon,
  SkipNext as SkippedIcon,
} from '@mui/icons-material';
import { useCurrentSong, useQueue, useHistory } from '../hooks/useQueue';
import { usePlaybackState } from '../hooks/usePlayback';
import JoinQRCode from '../components/JoinQRCode';
import { formatDuration } from '../utils/formatTime';
import { playbackApi, queueApi } from '../api/jukeboxApi';

// Declare YouTube API types
declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

const Player: React.FC = () => {
  const { data: currentSong } = useCurrentSong();
  const { data: queue } = useQueue();
  const { data: history } = useHistory();
  const { data: playbackState } = usePlaybackState();
  const hasAttemptedStart = useRef(false);
  const [lastSongId, setLastSongId] = useState<number | null>(null);
  const positionUpdateInterval = useRef<NodeJS.Timeout | null>(null);
  const youtubePlayerRef = useRef<any>(null);
  const [isYouTubeAPIReady, setIsYouTubeAPIReady] = useState(false);

  // Load YouTube IFrame API
  useEffect(() => {
    // Check if API is already loaded
    if (window.YT && window.YT.Player) {
      setIsYouTubeAPIReady(true);
      return;
    }

    // Load the API script
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    const firstScriptTag = document.getElementsByTagName('script')[0];
    firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);

    // Set up callback for when API is ready
    window.onYouTubeIframeAPIReady = () => {
      setIsYouTubeAPIReady(true);
    };

    return () => {
      // Cleanup
      window.onYouTubeIframeAPIReady = () => {};
    };
  }, []);

  // Initialize YouTube player when song changes
  useEffect(() => {
    if (!currentSong || currentSong.song.service !== 'youtube' || !isYouTubeAPIReady) {
      // Cleanup existing player if switching away from YouTube
      if (youtubePlayerRef.current) {
        youtubePlayerRef.current.destroy();
        youtubePlayerRef.current = null;
      }
      return;
    }

    const onPlayerStateChange = (event: any) => {
      // YT.PlayerState.ENDED = 0
      if (event.data === 0) {
        console.log('YouTube video ended, advancing to next song...');
        queueApi.advanceToNext()
          .then(() => {
            console.log('Advanced to next song');
          })
          .catch((error) => {
            console.error('Failed to advance to next song:', error);
          });
      }
    };

    // Destroy existing player before creating new one
    if (youtubePlayerRef.current) {
      youtubePlayerRef.current.destroy();
    }

    // Create new player with a slight delay to ensure DOM is ready
    const timer = setTimeout(() => {
      try {
        youtubePlayerRef.current = new window.YT.Player('youtube-player', {
          videoId: currentSong.song.service_id,
          playerVars: {
            autoplay: 1,
            rel: 0,
          },
          events: {
            onStateChange: onPlayerStateChange,
          },
        });
      } catch (error) {
        console.error('Failed to create YouTube player:', error);
      }
    }, 100);

    return () => {
      clearTimeout(timer);
      if (youtubePlayerRef.current) {
        try {
          youtubePlayerRef.current.destroy();
        } catch (error) {
          console.error('Error destroying YouTube player:', error);
        }
        youtubePlayerRef.current = null;
      }
    };
  }, [currentSong, isYouTubeAPIReady]);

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

  // Periodically update playback position to backend (only for non-YouTube songs)
  useEffect(() => {
    // Clear existing interval
    if (positionUpdateInterval.current) {
      clearInterval(positionUpdateInterval.current);
      positionUpdateInterval.current = null;
    }

    // Only track position if something is playing
    if (!currentSong || !playbackState?.is_playing) {
      return;
    }

    // Don't track position for YouTube videos - YouTube Player API handles this
    if (currentSong.song.service === 'youtube') {
      return;
    }

    // Check if song changed
    if (lastSongId !== currentSong.id) {
      setLastSongId(currentSong.id);
      // Don't update position immediately on song change
      return;
    }

    // Update position every 5 seconds (only for Spotify)
    positionUpdateInterval.current = setInterval(() => {
      const position = getCurrentPosition();
      playbackApi.updatePosition(position).catch((error) => {
        console.error('Failed to update playback position:', error);
      });
    }, 5000);

    return () => {
      if (positionUpdateInterval.current) {
        clearInterval(positionUpdateInterval.current);
      }
    };
  }, [currentSong, playbackState, lastSongId]);

  // Calculate current position based on playback state
  const getCurrentPosition = (): number => {
    if (!playbackState || !playbackState.is_playing || !playbackState.started_at) {
      return playbackState?.playback_position_ms || 0;
    }

    // For YouTube videos, don't calculate accumulated time - YouTube handles playback
    if (currentSong?.song.service === 'youtube') {
      const startedAt = new Date(playbackState.started_at).getTime();
      const now = Date.now();
      const elapsedMs = now - startedAt;
      return elapsedMs;
    }

    // For other services (like Spotify), calculate from saved position
    const startedAt = new Date(playbackState.started_at).getTime();
    const now = Date.now();
    const elapsedMs = now - startedAt;
    return playbackState.playback_position_ms + elapsedMs;
  };

  const currentPositionMs = getCurrentPosition();
  const progress = currentSong
    ? (currentPositionMs / currentSong.song.duration_ms) * 100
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
                  label="SONANDO AHORA"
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
                    <div
                      id="youtube-player"
                      style={{ width: '100%', height: '100%' }}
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
                    Elegido por {currentSong.user_name}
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
                      {formatDuration(currentPositionMs)}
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
                  Nada sonando
                </Typography>
                <Typography variant="h6" color="text.secondary">
                  Escaneá el QR para meter temas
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
                  Temas en lista
                </Typography>
              </Paper>

              {/* Full History */}
              <Paper sx={{ p: 2, maxHeight: '70vh', overflow: 'auto' }}>
                <Typography variant="h6" gutterBottom>
                  Historial
                </Typography>
                {history && history.length > 0 ? (
                  <List dense>
                    {history.map((item) => (
                      <ListItem key={item.id} sx={{ px: 0, alignItems: 'flex-start' }}>
                        <Avatar
                          src={item.song.thumbnail_url || undefined}
                          variant="rounded"
                          sx={{ mr: 1, width: 40, height: 40, flexShrink: 0 }}
                        >
                          <MusicIcon />
                        </Avatar>
                        <ListItemText
                          primary={item.song.title}
                          secondary={
                            <>
                              <Typography component="span" variant="body2" color="text.secondary">
                                {item.song.artist} • {item.user_name}
                              </Typography>
                              <br />
                              <Chip
                                icon={item.status === 'skipped' ? <SkippedIcon /> : <PlayedIcon />}
                                label={item.status === 'skipped' ? 'Salteado' : 'Tocado'}
                                size="small"
                                color={item.status === 'skipped' ? 'warning' : 'success'}
                                sx={{ mt: 0.5, height: 20, fontSize: '0.7rem' }}
                              />
                            </>
                          }
                          primaryTypographyProps={{ noWrap: true }}
                          secondaryTypographyProps={{ component: 'div' }}
                        />
                      </ListItem>
                    ))}
                  </List>
                ) : (
                  <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ py: 2 }}>
                    No hay historial todavía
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
