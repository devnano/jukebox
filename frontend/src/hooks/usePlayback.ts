/**
 * Playback state hooks
 */

import { useQuery } from '@tanstack/react-query';
import { playbackApi } from '../api/jukeboxApi';
import { PlaybackState } from '../types';

export const usePlaybackState = () => {
  return useQuery<PlaybackState>({
    queryKey: ['playbackState'],
    queryFn: async () => {
      const response = await playbackApi.getState();
      return response.data;
    },
    refetchInterval: 2000, // Poll every 2 seconds
    staleTime: 1000,
  });
};

