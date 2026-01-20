/**
 * App configuration hooks
 */

import { useQuery } from '@tanstack/react-query';
import { configApi } from '../api/jukeboxApi';
import { AppConfig } from '../types';

export const useAppConfig = () => {
  return useQuery<AppConfig>({
    queryKey: ['appConfig'],
    queryFn: async () => {
      const response = await configApi.getConfig();
      return response.data;
    },
    staleTime: 60000, // Config doesn't change often, cache for 1 minute
    refetchOnMount: false,
  });
};

