/**
 * Music search component - search and add songs to queue
 */

import React, { useState } from 'react';
import {
  Box,
  TextField,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Button,
  Typography,
  Paper,
  CircularProgress,
  Alert,
  Chip,
} from '@mui/material';
import {
  Search as SearchIcon,
  MusicNote as MusicIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import { useMutation } from '@tanstack/react-query';
import { musicApi } from '../api/jukeboxApi';
import { useAddToQueue } from '../hooks/useQueue';
import { useTokenBalance } from '../hooks/useTokens';
import { MusicSearchResult } from '../types';
import { formatDuration } from '../utils/formatTime';

const SearchMusic: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [service, setService] = useState<'all' | 'spotify' | 'youtube'>('all');
  const [results, setResults] = useState<MusicSearchResult[]>([]);
  const addToQueueMutation = useAddToQueue();
  const { data: tokenBalance } = useTokenBalance();

  const searchMutation = useMutation({
    mutationFn: async (query: string) => {
      const response = await musicApi.search(query, service);
      return response.data;
    },
    onSuccess: (data) => {
      setResults(data);
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      searchMutation.mutate(searchQuery.trim());
    }
  };

  const handleAddToQueue = (song: MusicSearchResult) => {
    addToQueueMutation.mutate({
      service: song.service,
      service_id: song.service_id,
      title: song.title,
      artist: song.artist,
      duration_ms: song.duration_ms,
      thumbnail_url: song.thumbnail_url || undefined,
    });
  };

  const canAddToQueue = tokenBalance && tokenBalance.current_tokens >= 1;

  return (
    <Box>
      <Paper sx={{ p: 2, mb: 2 }}>
        <Tabs
          value={service}
          onChange={(_, newValue) => setService(newValue)}
          sx={{ mb: 2 }}
          variant="fullWidth"
        >
          <Tab label="Todo" value="all" />
          <Tab label="Spotify" value="spotify" />
          <Tab label="YouTube" value="youtube" />
        </Tabs>

        <Box component="form" onSubmit={handleSearch} sx={{ display: 'flex', gap: 1 }}>
          <TextField
            fullWidth
            placeholder="Buscá temas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            disabled={searchMutation.isPending}
            InputProps={{
              startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
            }}
          />
          <Button
            type="submit"
            variant="contained"
            disabled={!searchQuery.trim() || searchMutation.isPending}
          >
            {searchMutation.isPending ? <CircularProgress size={24} /> : 'Buscar'}
          </Button>
        </Box>
      </Paper>

      {!canAddToQueue && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          Necesitás al menos 1 ficha para agregar temas a la lista
        </Alert>
      )}

      {searchMutation.isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          Error buscando música. Probá de nuevo, che.
        </Alert>
      )}

      {addToQueueMutation.isSuccess && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => addToQueueMutation.reset()}>
          Tema agregado a la lista!
        </Alert>
      )}

      {addToQueueMutation.isError && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => addToQueueMutation.reset()}>
          {(addToQueueMutation.error as any)?.response?.data?.error || 'No se pudo agregar el tema'}
        </Alert>
      )}

      {results.length > 0 && (
        <List>
          {results.map((song, index) => (
            <ListItem
              key={`${song.service}-${song.service_id}-${index}`}
              sx={{
                mb: 1,
                border: 1,
                borderColor: 'divider',
                borderRadius: 1,
              }}
              secondaryAction={
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => handleAddToQueue(song)}
                  disabled={!canAddToQueue || addToQueueMutation.isPending}
                  size="small"
                >
                  Agregar a la lista (1 Ficha)
                </Button>
              }
            >
              <ListItemAvatar>
                <Avatar
                  src={song.thumbnail_url || undefined}
                  variant="rounded"
                  sx={{ width: 56, height: 56 }}
                >
                  <MusicIcon />
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', pr: 15 }}>
                    <Typography variant="subtitle1" noWrap>
                      {song.title}
                    </Typography>
                    <Chip
                      label={song.service === 'spotify' ? 'Spotify' : 'YouTube'}
                      size="small"
                      variant="outlined"
                    />
                  </Box>
                }
                secondary={
                  <>
                    <Typography variant="body2" color="text.secondary">
                      {song.artist}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatDuration(song.duration_ms)}
                      {song.album && ` • ${song.album}`}
                    </Typography>
                  </>
                }
              />
            </ListItem>
          ))}
        </List>
      )}

      {results.length === 0 && !searchMutation.isPending && searchMutation.isSuccess && (
        <Paper sx={{ p: 3, textAlign: 'center' }}>
          <MusicIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
          <Typography variant="body1" color="text.secondary">
            No encontramos nada, che
          </Typography>
        </Paper>
      )}
    </Box>
  );
};

export default SearchMusic;

