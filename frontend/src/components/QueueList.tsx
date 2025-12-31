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
} from '@mui/icons-material';
import { useQueue, useRemoveFromQueue } from '../hooks/useQueue';
import { formatDuration } from '../utils/formatTime';
import { QueueItem } from '../types';

const QueueList: React.FC = () => {
  const { data: queue, isLoading } = useQueue();
  const removeMutation = useRemoveFromQueue();
  const [removeDialogOpen, setRemoveDialogOpen] = useState(false);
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

  if (isLoading) {
    return <Typography>Loading queue...</Typography>;
  }

  if (!queue || queue.length === 0) {
    return (
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <MusicIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
        <Typography variant="h6" color="text.secondary">
          Queue is empty
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Search for songs and add them to the queue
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
              item.can_remove && (
                <IconButton
                  edge="end"
                  aria-label="remove"
                  onClick={() => handleRemoveClick(item)}
                  disabled={removeMutation.isPending}
                >
                  <DeleteIcon />
                </IconButton>
              )
            }
            sx={{
              mb: 1,
              border: 1,
              borderColor: 'divider',
              borderRadius: 1,
              '&:hover': { bgcolor: 'action.hover' },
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
                    Added by {item.user_name}
                  </Typography>
                </Box>
              }
            />
          </ListItem>
        ))}
      </List>

      <Dialog open={removeDialogOpen} onClose={() => setRemoveDialogOpen(false)}>
        <DialogTitle>Remove from Queue?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Remove "{selectedItem?.song.title}" from the queue? You will get your token refunded.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRemoveDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleRemove} color="error" variant="contained" disabled={removeMutation.isPending}>
            {removeMutation.isPending ? 'Removing...' : 'Remove'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default QueueList;

