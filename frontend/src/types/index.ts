/**
 * TypeScript type definitions for Jukebox API
 */

export interface User {
  id: number;
  email: string;
  display_name: string;
  avatar_url: string | null;
  is_admin: boolean;
}

export interface TokenPool {
  current_tokens: number;
  max_tokens: number;
  last_refill_time: string;
  next_refill_seconds: number;
}

export interface Song {
  id: number;
  service: 'spotify' | 'youtube';
  service_id: string;
  title: string;
  artist: string;
  duration_ms: number;
  thumbnail_url: string | null;
  added_by: number;
  added_by_name: string;
  created_at: string;
}

export interface QueueItem {
  id: number;
  song: Song;
  user: number;
  user_name: string;
  position: number;
  status: 'queued' | 'playing' | 'played' | 'skipped';
  skipped_by: number | null;
  skipped_by_name: string | null;
  created_at: string;
  can_remove: boolean;
}

export interface PlaybackState {
  current_song: QueueItem | null;
  playback_position_ms: number;
  is_playing: boolean;
  started_at: string | null;
  updated_at: string;
}

export interface AppConfig {
  max_tokens_per_user: number;
  token_refill_minutes: number;
  queue_cost: number;
  veto_cost: number;
  updated_at: string;
}

export interface MusicSearchResult {
  service: 'spotify' | 'youtube';
  service_id: string;
  title: string;
  artist: string;
  duration_ms: number;
  thumbnail_url: string | null;
  album?: string;
}

export interface AddToQueueRequest {
  service: 'spotify' | 'youtube';
  service_id: string;
  title: string;
  artist: string;
  duration_ms: number;
  thumbnail_url?: string;
}

export interface HealthCheck {
  status: string;
  spotify_available: boolean;
  youtube_available: boolean;
}

