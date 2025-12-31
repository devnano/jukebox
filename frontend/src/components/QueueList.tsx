/**
 * Queue list component - displays all queued songs
 */

import React, { useState } from 'react';
import {
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  IconButton,
  Typography,
  Box,
  Paper,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
} from '@mui/material';
import {
  Delete as DeleteIcon,
  MusicNote as MusicIcon,
  Block as VetoIcon,
} from '@mui/icons-material';
import { useQueue, useRemoveFromQueue, useVetoQueuedSong } from '../hooks/useQueue';
import { useTokenBalance } from '../hooks/useTokens';
import { formatDuration } from '../utils/formatTime';
import { QueueItem } from '../types';

const QueueList: React.FC = () => {
  const { data: queue, isLoading } = useQueue();
  const removeMutation = useRemoveFromQueue();
  const vetoMutation = useVetoQueuedSong();
  const { data: tokenBalance } = useTokenBalance();
  const [removeDialogOpen, setRemoveDialogOpen] = useState(false);
  const [vetoDialogOpen, setVetoDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<QueueItem | null>(null);

  const handleRemoveClick = (item: QueueItem) => {
    setSelectedItem(item);
    setRemoveDialogOpen(true);
  };

  const handleRemove = () => {
    if (selectedItem) {
      removeMutation.mutate(selectedItem.id, {
        onSuccess: () => {
          setRemoveDialogOpen(false);
          setSelectedItem(null);
        },
      });
    }
  };

  const handleVetoClick = (item: QueueItem) => {
    setSelectedItem(item);
    setVetoDialogOpen(true);
  };

  const handleVeto = () => {
    if (selectedItem) {
      vetoMutation.mutate(selectedItem.id, {
        onSuccess: () => {
          setVetoDialogOpen(false);
          setSelectedItem(null);
        },
      });
    }
  };

  const canVeto = tokenBalance && tokenBalance.current_tokens >= 2;

  if (isLoading) {
    return <Typography>Cargando...</Typography>;
  }

  if (!queue || queue.length === 0) {
    return (
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <MusicIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
        <Typography variant="h6" color="text.secondary">
          La lista está vacía
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Buscá temas y mandalos a la lista
        </Typography>
      </Paper>
    );
  }

  return (
    <>
      <List sx={{ width: '100%' }}>
        {queue.map((item, index) => (
          <ListItem
            key={item.id}
            secondaryAction={
              item.status === 'skipped' ? null : (
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <IconButton
                    edge="end"
                    aria-label="veto"
                    onClick={() => handleVetoClick(item)}
                    disabled={!canVeto || vetoMutation.isPending}
                    color="error"
                    title="Saltear (2 Fichas)"
                  >
                    <VetoIcon />
                  </IconButton>
                  {item.can_remove && (
                    <IconButton
                      edge="end"
                      aria-label="remove"
                      onClick={() => handleRemoveClick(item)}
                      disabled={removeMutation.isPending}
                    >
                      <DeleteIcon />
                    </IconButton>
                  )}
                </Box>
              )
            }
            sx={{
              mb: 1,
              border: 1,
              borderColor: item.status === 'skipped' ? 'error.main' : 'divider',
              borderRadius: 1,
              bgcolor: item.status === 'skipped' ? 'error.light' : 'background.paper',
              opacity: item.status === 'skipped' ? 0.6 : 1,
              '&:hover': { bgcolor: item.status === 'skipped' ? 'error.light' : 'action.hover' },
            }}
          >
            <Box
              sx={{
                mr: 2,
                minWidth: 30,
                textAlign: 'center',
                color: 'text.secondary',
                fontWeight: 'bold',
              }}
            >
              #{index + 1}
            </Box>
            <ListItemAvatar>
              <Avatar
                src={item.song.thumbnail_url || undefined}
                variant="rounded"
                sx={{ width: 56, height: 56 }}
              >
                <MusicIcon />
              </Avatar>
            </ListItemAvatar>
            <ListItemText
              primary={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                  <Typography variant="subtitle1">{item.song.title}</Typography>
                  {item.status === 'skipped' && (
                    <Chip
                      icon={<VetoIcon />}
                      label="Salteado"
                      color="error"
                      size="small"
                    />
                  )}
                  <Chip
                    label={item.song.service === 'spotify' ? 'Spotify' : 'YouTube'}
                    size="small"
                    variant="outlined"
                  />
                </Box>
              }
              secondary={
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    {item.song.artist} • {formatDuration(item.song.duration_ms)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Elegido por {item.user_name}
                  </Typography>
                  {item.status === 'skipped' && item.skipped_by_name && (
                    <>
                      <br />
                      <Typography variant="caption" color="error">
                        Salteado por {item.skipped_by_name}
                      </Typography>
                    </>
                  )}
                </Box>
              }
            />
          </ListItem>
        ))}
      </List>

      <Dialog open={removeDialogOpen} onClose={() => setRemoveDialogOpen(false)}>
        <DialogTitle>Sacar de la lista?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Querés sacar "{selectedItem?.song.title}" de la lista? Te devolvemos la ficha.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRemoveDialogOpen(false)}>Nah</Button>
          <Button onClick={handleRemove} color="error" variant="contained" disabled={removeMutation.isPending}>
            {removeMutation.isPending ? 'Sacando...' : 'Dale, sacar'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={vetoDialogOpen} onClose={() => setVetoDialogOpen(false)}>
        <DialogTitle>Saltear este tema?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Seguro querés saltear "{selectedItem?.song.title}"? Te va a costar 2 fichas
            y el tema no va a sonar.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setVetoDialogOpen(false)}>Nah</Button>
          <Button onClick={handleVeto} color="error" variant="contained" disabled={vetoMutation.isPending || !canVeto}>
            {vetoMutation.isPending ? 'Salteando...' : 'Dale, saltear (2 Fichas)'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default QueueList;

