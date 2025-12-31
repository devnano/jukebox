/**
 * QR Code component for easy user joining
 */

import React from 'react';
import { Box, Paper, Typography } from '@mui/material';
import { QRCodeSVG } from 'qrcode.react';

interface JoinQRCodeProps {
  size?: number;
}

const JoinQRCode: React.FC<JoinQRCodeProps> = ({ size = 200 }) => {
  const appUrl = window.location.origin;

  return (
    <Paper
      elevation={3}
      sx={{
        p: 3,
        textAlign: 'center',
        bgcolor: 'background.paper',
      }}
    >
      <Typography variant="h6" gutterBottom>
        Escaneá para Unirte
      </Typography>
      <Box sx={{ display: 'flex', justifyContent: 'center', my: 2 }}>
        <QRCodeSVG
          value={appUrl}
          size={size}
          level="M"
          includeMargin
        />
      </Box>
      <Typography variant="body2" color="text.secondary">
        Escaneá con tu celu para agregar temas
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
        {appUrl}
      </Typography>
    </Paper>
  );
};

export default JoinQRCode;

