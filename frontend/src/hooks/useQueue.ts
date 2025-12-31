/**
 * Queue management hooks
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queueApi } from '../api/jukeboxApi';
import { QueueItem, AddToQueueRequest } from '../types';

export const useQueue = () => {
  return useQuery<QueueItem[]>({
    queryKey: ['queue'],
    queryFn: async () => {
      const response = await queueApi.getQueue();
      return response.data;
    },
    refetchInterval: 2000, // Poll every 2 seconds
    staleTime: 1000,
  });
};

export const useCurrentSong = () => {
  return useQuery<QueueItem | null>({
    queryKey: ['currentSong'],
    queryFn: async () => {
      try {
        const response = await queueApi.getCurrentSong();
        // Check if response has a message field (no song playing)
        if ((response.data as any).message) {
          return null;
        }
        return response.data;
      } catch (error: any) {
        if (error.response?.status === 404) {
          return null;
        }
        throw error;
      }
    },
    refetchInterval: 2000, // Poll every 2 seconds
    staleTime: 1000,
  });
};

export const useAddToQueue = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: AddToQueueRequest) => {
      const response = await queueApi.addToQueue(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['queue'] });
      queryClient.invalidateQueries({ queryKey: ['tokenBalance'] });
    },
  });
};

export const useRemoveFromQueue = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const response = await queueApi.removeFromQueue(id);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['queue'] });
      queryClient.invalidateQueries({ queryKey: ['tokenBalance'] });
    },
  });
};

export const useVetoSong = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await queueApi.vetoCurrentSong();
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['queue'] });
      queryClient.invalidateQueries({ queryKey: ['currentSong'] });
      queryClient.invalidateQueries({ queryKey: ['playbackState'] });
      queryClient.invalidateQueries({ queryKey: ['tokenBalance'] });
      queryClient.invalidateQueries({ queryKey: ['history'] });
    },
  });
};

export const useHistory = () => {
  return useQuery<QueueItem[]>({
    queryKey: ['history'],
    queryFn: async () => {
      const response = await queueApi.getHistory();
      return response.data;
    },
    refetchInterval: 10000, // Poll every 10 seconds (less frequent than queue)
    staleTime: 5000,
  });
};

export const useVetoQueuedSong = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const response = await queueApi.vetoQueuedSong(id);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['queue'] });
      queryClient.invalidateQueries({ queryKey: ['tokenBalance'] });
      queryClient.invalidateQueries({ queryKey: ['history'] });
    },
  });
};

