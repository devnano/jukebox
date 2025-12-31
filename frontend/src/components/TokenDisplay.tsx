/**
 * Token balance display component
 */

import React from 'react';
import { Box, Typography, LinearProgress, Chip } from '@mui/material';
import { useTokenBalance } from '../hooks/useTokens';
import { formatCountdown } from '../utils/formatTime';

const TokenDisplay: React.FC = () => {
  const { data: tokenPool, isLoading } = useTokenBalance();

  if (isLoading || !tokenPool) {
    return <LinearProgress />;
  }

  const percentage = (tokenPool.current_tokens / tokenPool.max_tokens) * 100;
  const isLow = tokenPool.current_tokens <= 1;
  const isFull = tokenPool.current_tokens === tokenPool.max_tokens;

  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="body2" color="text.secondary">
          Token Balance
        </Typography>
        <Chip
          label={`${tokenPool.current_tokens} / ${tokenPool.max_tokens}`}
          color={isLow ? 'error' : isFull ? 'success' : 'primary'}
          size="small"
        />
      </Box>
      
      <LinearProgress
        variant="determinate"
        value={percentage}
        color={isLow ? 'error' : isFull ? 'success' : 'primary'}
        sx={{ height: 8, borderRadius: 1 }}
      />
      
      {!isFull && (
        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
          Next token in: {formatCountdown(tokenPool.next_refill_seconds)}
        </Typography>
      )}
    </Box>
  );
};

export default TokenDisplay;

