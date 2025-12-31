/**
 * Token management hooks
 */

import { useQuery } from '@tanstack/react-query';
import { tokensApi } from '../api/jukeboxApi';
import { TokenPool } from '../types';

export const useTokenBalance = () => {
  return useQuery<TokenPool>({
    queryKey: ['tokenBalance'],
    queryFn: async () => {
      const response = await tokensApi.getBalance();
      return response.data;
    },
    refetchInterval: 2000, // Poll every 2 seconds
    staleTime: 1000,
  });
};

