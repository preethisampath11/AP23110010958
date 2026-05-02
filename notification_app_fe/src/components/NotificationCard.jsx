import React from 'react';
import { Card, CardContent, Box, Typography, Chip, Stack, IconButton, Tooltip } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import Log from '../services/logger';

const DOMAIN_COLOR_PALETTE = {
  'Placement': { main: '#2e7d32', light: '#e8f5e9' },
  'Result': { main: '#1565c0', light: '#e3f2fd' },
  'Event': { main: '#e65100', light: '#fff3e0' }
};

function NotificationCard({ notification, isViewed, onNotificationClick, authToken, rank }) {
  const { ID, Type, Message, Timestamp } = notification;

  const colorScheme = DOMAIN_COLOR_PALETTE[Type] || { main: '#757575', light: '#f5f5f5' };

  const handleInteraction = async () => {
    if (!isViewed) {
      await Log('frontend', 'debug', 'component', `NotificationCard: User clicked card to view [${ID}]`, authToken);
      onNotificationClick(ID);
    }
  };

  const handleToggle = async (e) => {
    e.stopPropagation();
    await Log('frontend', 'debug', 'component', `NotificationCard: User toggled eye icon for [${ID}]`, authToken);
    onNotificationClick(ID);
  };

  const humanizeTimestamp = (rawTime) => {
    if (!rawTime) return 'Moment ago';
    const date = new Date(rawTime);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Card
      onClick={handleInteraction}
      elevation={isViewed ? 1 : 4}
      sx={{
        cursor: 'pointer',
        mb: 3,
        borderRadius: 3,
        border: `1.5px solid ${isViewed ? '#e8eef5' : 'rgba(25, 118, 210, 0.2)'}`,
        background: isViewed 
          ? 'linear-gradient(135deg, #ffffff 0%, #f8fafb 100%)'
          : 'linear-gradient(135deg, #ffffff 0%, #fcfdfe 100%)',
        transition: 'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '2px',
          background: isViewed
            ? 'transparent'
            : `linear-gradient(90deg, ${colorScheme.main} 0%, transparent 100%)`,
          opacity: 0.6
        },
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: isViewed 
            ? '0 4px 16px rgba(0,0,0,0.05)'
            : `0 16px 48px ${colorScheme.main}40`,
          borderColor: isViewed ? '#dee2e6' : colorScheme.main,
          background: isViewed
            ? 'linear-gradient(135deg, #ffffff 0%, #f5f8fc 100%)'
            : `linear-gradient(135deg, #ffffff 0%, ${colorScheme.light} 100%)`
        }
      }}
    >
      <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
        <Stack 
          direction={{ xs: 'column', sm: 'row' }} 
          spacing={{ xs: 1.5, sm: 2.5 }} 
          alignItems={{ xs: 'flex-start', sm: 'center' }}
        >
          <Box sx={{ 
            width: { xs: '100%', sm: 5 }, 
            height: { xs: 5, sm: 56 }, 
            borderRadius: 2.5, 
            background: isViewed
              ? `linear-gradient(135deg, ${colorScheme.main}40 0%, ${colorScheme.main}20 100%)`
              : `linear-gradient(135deg, ${colorScheme.main} 0%, ${colorScheme.main}dd 100%)`,
            flexShrink: 0,
            opacity: isViewed ? 0.4 : 1,
            boxShadow: isViewed 
              ? 'none'
              : `0 8px 24px ${colorScheme.main}30`,
            transition: 'all 0.3s ease'
          }} />
          
          {rank && (
            <Box sx={{ 
              background: 'linear-gradient(135deg, #1a237e 0%, #0d47a1 100%)', 
              color: '#fff', 
              borderRadius: '12px', 
              width: 40,
              height: 40,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.85rem', 
              fontWeight: 900,
              flexShrink: 0,
              boxShadow: '0 4px 12px rgba(13, 71, 161, 0.4)'
            }}>
              #{rank}
            </Box>
          )}
          
          <Box sx={{ flex: 1 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
              <Chip
                label={Type}
                size="small"
                sx={{
                  height: 24,
                  fontSize: '0.7rem',
                  fontWeight: 900,
                  backgroundColor: colorScheme.light,
                  color: colorScheme.main,
                  borderRadius: 1.5,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  boxShadow: `0 2px 8px ${colorScheme.main}20`
                }}
              />
              <Typography variant="caption" sx={{ color: '#999', fontSize: '0.75rem', fontWeight: 600 }}>
                {humanizeTimestamp(Timestamp)}
              </Typography>
            </Stack>

            <Typography
              variant="body2"
              sx={{
                fontWeight: isViewed ? 500 : 900,
                color: isViewed ? '#666' : '#1a1a1a',
                lineHeight: 1.7,
                letterSpacing: '-0.3px'
              }}
            >
              {Message}
            </Typography>
          </Box>

          <Tooltip title={isViewed ? 'Mark as Unread' : 'Mark as Viewed'}>
            <IconButton 
              onClick={handleToggle}
              size="small" 
              sx={{ 
                color: isViewed ? '#bdbdbd' : '#1976d2',
                transition: 'all 0.2s ease',
                '&:hover': {
                  backgroundColor: isViewed ? 'rgba(0,0,0,0.04)' : 'rgba(25, 118, 210, 0.08)',
                  transform: 'scale(1.15)'
                }
              }}
            >
              {isViewed ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
            </IconButton>
          </Tooltip>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default NotificationCard;
