/**
 * Now Playing component - shows currently playing song
 */

import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardMedia,
  Typography,
  Box,
  LinearProgress,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from '@mui/material';
import {
  SkipNext as SkipIcon,
  PlayArrow as PlayIcon,
  MusicNote as MusicIcon,
} from '@mui/icons-material';
import { useCurrentSong } from '../hooks/useQueue';
import { useVetoSong } from '../hooks/useQueue';
import { usePlaybackState } from '../hooks/usePlayback';
import { useTokenBalance } from '../hooks/useTokens';
import { useAppConfig } from '../hooks/useConfig';
import { formatDuration } from '../utils/formatTime';

const NowPlaying: React.FC = () => {
  const { data: currentSong } = useCurrentSong();
  const { data: playbackState } = usePlaybackState();
  const { data: tokenBalance } = useTokenBalance();
  const { data: appConfig } = useAppConfig();
  const vetoMutation = useVetoSong();
  const [vetoDialogOpen, setVetoDialogOpen] = useState(false);

  const handleVeto = () => {
    vetoMutation.mutate(undefined, {
      onSuccess: () => {
        setVetoDialogOpen(false);
      },
    });
  };

  if (!currentSong || !currentSong.song) {
    return (
      <Card sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <CardContent>
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <MusicIcon sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
            <Typography variant="h6" color="text.secondary">
              Nada sonando
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Metele un tema a la lista y arrancamos!
            </Typography>
          </Box>
        </CardContent>
      </Card>
    );
  }

  // Calculate current position based on playback state
  const getCurrentPosition = (): number => {
    if (!playbackState || !playbackState.is_playing || !playbackState.started_at) {
      return playbackState?.playback_position_ms || 0;
    }

    const startedAt = new Date(playbackState.started_at).getTime();
    const now = Date.now();
    const elapsedMs = now - startedAt;
    return playbackState.playback_position_ms + elapsedMs;
  };

  const currentPositionMs = getCurrentPosition();
  const progress = currentSong.song.duration_ms
    ? (currentPositionMs / currentSong.song.duration_ms) * 100
    : 0;

  const vetoCost = appConfig?.veto_cost || 1;
  const canVeto = tokenBalance && tokenBalance.current_tokens >= vetoCost;

  return (
    <>
      <Card sx={{ height: '100%' }}>
        <CardMedia
          component="img"
          height="300"
          image={currentSong.song.thumbnail_url || '/placeholder-album.png'}
          alt={currentSong.song.title}
          sx={{ objectFit: 'cover' }}
        />
        <CardContent>
          <Box sx={{ mb: 2 }}>
            <Chip
              icon={<PlayIcon />}
              label="Now Playing"
              color="primary"
              size="small"
              sx={{ mb: 1 }}
            />
          </Box>

          <Typography variant="h5" component="h2" gutterBottom>
            {currentSong.song.title}
          </Typography>
          <Typography variant="body1" color="text.secondary" gutterBottom>
            {currentSong.song.artist}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Added by {currentSong.user_name}
          </Typography>

          <Box sx={{ mt: 2, mb: 1 }}>
            <LinearProgress variant="determinate" value={progress} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
              <Typography variant="caption" color="text.secondary">
                {formatDuration(currentPositionMs)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {formatDuration(currentSong.song.duration_ms)}
              </Typography>
            </Box>
          </Box>

          <Button
            variant="outlined"
            color="error"
            startIcon={<SkipIcon />}
            fullWidth
            sx={{ mt: 2 }}
            disabled={!canVeto || vetoMutation.isPending}
            onClick={() => setVetoDialogOpen(true)}
          >
            Saltear ({vetoCost} {vetoCost === 1 ? 'Ficha' : 'Fichas'})
          </Button>

          {!canVeto && (
            <Typography variant="caption" color="error" sx={{ display: 'block', mt: 1, textAlign: 'center' }}>
              Te faltan fichas, che
            </Typography>
          )}
        </CardContent>
      </Card>

      <Dialog open={vetoDialogOpen} onClose={() => setVetoDialogOpen(false)}>
        <DialogTitle>Saltear este tema?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Seguro querés saltear "{currentSong.song.title}"? Te va a costar {vetoCost} {vetoCost === 1 ? 'ficha' : 'fichas'}
            y pasa al siguiente tema al toque.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setVetoDialogOpen(false)}>Nah</Button>
          <Button onClick={handleVeto} color="error" variant="contained" disabled={vetoMutation.isPending}>
            {vetoMutation.isPending ? 'Salteando...' : 'Dale, saltear'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default NowPlaying;

