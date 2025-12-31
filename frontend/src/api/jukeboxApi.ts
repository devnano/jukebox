/**
 * API service functions for Jukebox
 */

import apiClient from './client';
import {
  User,
  TokenPool,
  QueueItem,
  PlaybackState,
  AppConfig,
  MusicSearchResult,
  AddToQueueRequest,
  HealthCheck,
} from '../types';

// Authentication
export const authApi = {
  getCurrentUser: () => apiClient.get<User>('/users/me/'),
  logout: () => apiClient.post('/auth/logout/'),
};

// Tokens
export const tokensApi = {
  getBalance: () => apiClient.get<TokenPool>('/tokens/'),
};

// Music Search
export const musicApi = {
  search: (query: string, service: 'spotify' | 'youtube' | 'all' = 'all', limit = 20) =>
    apiClient.get<MusicSearchResult[]>('/music/search/', {
      params: { q: query, service, limit },
    }),
};

// Queue Management
export const queueApi = {
  getQueue: () => apiClient.get<QueueItem[]>('/queue/'),
  addToQueue: (data: AddToQueueRequest) => apiClient.post<{ message: string; queue_item: QueueItem }>('/queue/', data),
  removeFromQueue: (id: number) => apiClient.delete<{ message: string }>(`/queue/${id}/`),
  getCurrentSong: () => apiClient.get<QueueItem>('/queue/current/'),
  getHistory: () => apiClient.get<QueueItem[]>('/queue/history/'),
  vetoCurrentSong: () => apiClient.post<{ message: string }>('/queue/veto/'),
  vetoQueuedSong: (id: number) => apiClient.post<{ message: string; refunded_tokens: number }>(`/queue/${id}/veto_queued/`),
  advanceToNext: () => apiClient.post<{ message: string; queue_item?: QueueItem }>('/queue/advance/'),
};

// Playback Control
export const playbackApi = {
  getState: () => apiClient.get<PlaybackState>('/playback/'),
  updatePosition: (position_ms: number) =>
    apiClient.post<{ message: string }>('/playback/update_position/', { position_ms }),
  play: () => apiClient.post<{ message: string }>('/playback/play/'),
  pause: () => apiClient.post<{ message: string }>('/playback/pause/'),
  start: () => apiClient.post<{ message: string; current_song: any }>('/playback/start/'),
};

// Configuration
export const configApi = {
  getConfig: () => apiClient.get<AppConfig>('/config/'),
};

// Health Check
export const healthApi = {
  check: () => apiClient.get<HealthCheck>('/health/'),
};

