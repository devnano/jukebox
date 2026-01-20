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
  Stack,
  IconButton,
  Tooltip,
  Fab,
} from '@mui/material';
import {
  MusicNote as MusicIcon,
  People as PeopleIcon,
  CheckCircle as PlayedIcon,
  SkipNext as SkippedIcon,
  Fullscreen as FullscreenIcon,
  FullscreenExit as FullscreenExitIcon,
} from '@mui/icons-material';
import { useCurrentSong, useQueue, useHistory } from '../hooks/useQueue';
import { usePlaybackState } from '../hooks/usePlayback';
import { useFullscreen } from '../hooks/useFullscreen';
import JoinQRCode from '../components/JoinQRCode';
import { playbackApi, queueApi } from '../api/jukeboxApi';
import { useQueryClient } from '@tanstack/react-query';

// Declare YouTube API types
declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

const Player: React.FC = () => {
  const queryClient = useQueryClient();
  const { data: currentSong } = useCurrentSong();
  const { data: queue } = useQueue();
  const { data: history } = useHistory();
  const { data: playbackState } = usePlaybackState();
  const { isFullscreen, toggleFullscreen } = useFullscreen();
  const hasAttemptedStart = useRef(false);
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
            // Invalidate all related queries to refresh data
            queryClient.invalidateQueries({ queryKey: ['currentSong'] });
            queryClient.invalidateQueries({ queryKey: ['queue'] });
            queryClient.invalidateQueries({ queryKey: ['playbackState'] });
            queryClient.invalidateQueries({ queryKey: ['history'] });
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
            controls: 0,        // Hide all controls
            disablekb: 1,       // Disable keyboard controls
            fs: 0,              // Disable fullscreen button
            modestbranding: 1,  // Minimal YouTube branding
            iv_load_policy: 3,  // Hide video annotations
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
  }, [currentSong?.id, currentSong?.song.service, currentSong?.song.service_id, isYouTubeAPIReady, queryClient]);

  // Auto-start playback if there are songs queued but nothing playing
  // Only attempt once to prevent restarting when loading from other devices
  useEffect(() => {
    // Reset the flag when both currentSong is null and queue is empty
    // This allows auto-start to work again when new songs are added
    if (!currentSong && (!queue || queue.length === 0)) {
      hasAttemptedStart.current = false;
      return;
    }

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

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'background.default',
        py: 4,
        position: 'relative',
      }}
    >
      {/* Fullscreen Toggle Button */}
      <Tooltip
        title={isFullscreen ? "Salir de pantalla completa (F11 o F)" : "Pantalla completa (F11 o F)"}
        placement="left"
      >
        <Fab
          color="primary"
          aria-label="toggle fullscreen"
          onClick={toggleFullscreen}
          sx={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            zIndex: 1000,
          }}
        >
          {isFullscreen ? <FullscreenExitIcon /> : <FullscreenIcon />}
        </Fab>
      </Tooltip>

      <Container maxWidth="xl">
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
          {/* Main Display - Left Side */}
          <Box sx={{ width: { xs: '100%', md: '70%' } }}>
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
                      aspectRatio: '16/9',
                      mb: 3,
                      borderRadius: 2,
                      overflow: 'hidden',
                      boxShadow: 3,
                      pointerEvents: 'none', // Disable all user interaction
                    }}
                  >
                    <div
                      id="youtube-player"
                      style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
                    />
                  </Box>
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
          <Box sx={{ width: { xs: '100%', md: '30%' } }}>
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

              {/* Upcoming Queue */}
              <Paper sx={{ p: 2, maxHeight: '40vh', overflow: 'auto' }}>
                <Typography variant="h6" gutterBottom>
                  Próximos
                </Typography>
                {queue && queue.length > 0 ? (
                  <List dense>
                    {queue.map((item, index) => (
                      <ListItem key={item.id} sx={{ px: 0, alignItems: 'flex-start' }}>
                        <Box sx={{ mr: 1, minWidth: 25, color: 'text.secondary', fontWeight: 'bold' }}>
                          #{index + 1}
                        </Box>
                        <Avatar
                          src={item.song.thumbnail_url || undefined}
                          variant="rounded"
                          sx={{ mr: 1, width: 40, height: 40, flexShrink: 0 }}
                        >
                          <MusicIcon />
                        </Avatar>
                        <ListItemText
                          primary={item.song.title}
                          secondary={`${item.song.artist} • ${item.user_name}`}
                          primaryTypographyProps={{ noWrap: true }}
                          secondaryTypographyProps={{ noWrap: true }}
                        />
                      </ListItem>
                    ))}
                  </List>
                ) : (
                  <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ py: 2 }}>
                    La lista está vacía
                  </Typography>
                )}
              </Paper>

              {/* History */}
              <Paper sx={{ p: 2, maxHeight: '40vh', overflow: 'auto' }}>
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
                                label={item.status === 'skipped' ? 'Salteado' : 'Sonó'}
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
