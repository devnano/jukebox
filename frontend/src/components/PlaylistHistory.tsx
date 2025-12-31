/**
 * Playlist History component - shows played and vetoed songs
 */

import React from 'react';
import {
  Paper,
  Typography,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Chip,
  Box,
  CircularProgress,
} from '@mui/material';
import {
  CheckCircle as PlayedIcon,
  Block as VetoedIcon,
  MusicNote as MusicIcon,
} from '@mui/icons-material';
import { useHistory } from '../hooks/useQueue';
import { formatDuration } from '../utils/formatTime';

const PlaylistHistory: React.FC = () => {
  const { data: history, isLoading } = useHistory();

  if (isLoading) {
    return (
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <CircularProgress />
      </Paper>
    );
  }

  if (!history || history.length === 0) {
    return (
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <MusicIcon sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
        <Typography variant="body1" color="text.secondary">
          Todavía no hay historial
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Los temas que se toquen o salteen van a aparecer acá
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="h6">
          Historial ({history.length})
        </Typography>
      </Box>
      <List sx={{ overflow: 'auto', flexGrow: 1 }}>
        {history.map((item) => (
          <ListItem
            key={item.id}
            sx={{
              borderBottom: 1,
              borderColor: 'divider',
              '&:last-child': { borderBottom: 0 },
            }}
          >
            <ListItemAvatar>
              {item.song.thumbnail_url ? (
                <Avatar
                  src={item.song.thumbnail_url}
                  alt={item.song.title}
                  variant="rounded"
                  sx={{ width: 56, height: 56 }}
                />
              ) : (
                <Avatar variant="rounded" sx={{ width: 56, height: 56 }}>
                  <MusicIcon />
                </Avatar>
              )}
            </ListItemAvatar>
            <ListItemText
              primary={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                  <Typography variant="subtitle1" component="span">
                    {item.song.title}
                  </Typography>
                  {item.status === 'played' ? (
                    <Chip
                      icon={<PlayedIcon />}
                      label="Sonó"
                      color="success"
                      size="small"
                    />
                  ) : (
                    <Chip
                      icon={<VetoedIcon />}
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
                <Box component="span">
                  <Typography variant="body2" color="text.secondary" component="span">
                    {item.song.artist}
                  </Typography>
                  <br />
                  <Typography variant="caption" color="text.secondary" component="span">
                    Elegido por {item.user_name} • {formatDuration(item.song.duration_ms)}
                  </Typography>
                  {item.status === 'skipped' && item.skipped_by_name && (
                    <>
                      <br />
                      <Typography variant="caption" color="error" component="span">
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
    </Paper>
  );
};

export default PlaylistHistory;

