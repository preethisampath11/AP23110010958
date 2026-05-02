import React, { useState, useEffect, useMemo } from 'react';
import { 
  AppBar, Toolbar, Typography, Container, Box, CircularProgress, 
  Alert, Card, CardContent, Chip, Stack, FormControl, Select, MenuItem, InputLabel 
} from '@mui/material';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import Log from '../services/logger';

const TYPE_VISUALS = {
  'Placement': { bgColor: '#e8f5e9', textColor: '#2e7d32', borderColor: '#2e7d32' },
  'Result': { bgColor: '#e3f2fd', textColor: '#1565c0', borderColor: '#1565c0' },
  'Event': { bgColor: '#fff3e0', textColor: '#e65100', borderColor: '#e65100' }
};

const RANK_WEIGHTS = {
  'Placement': 3,
  'Result': 2,
  'Event': 1
};

function PriorityInboxPage({
  notificationList,
  isLoadingNotifications,
  viewedNotificationIds,
  apiErrorState,
  handleNotificationClick,
  authTokenForLogging
}) {
  const [topCount, setTopCount] = useState(10);

  useEffect(() => {
    Log('frontend', 'info', 'page', 'PriorityInboxPage: Accessed intelligent notification ranking', authTokenForLogging);
  }, [authTokenForLogging]);

  const rankedNotifications = useMemo(() => {
    const calculateScore = (notif) => {
      const typeWeight = RANK_WEIGHTS[notif.Type] || 0;
      const unixTime = new Date(notif.Timestamp).getTime();
      return (typeWeight * 10000000000) + unixTime;
    };

    return [...notificationList]
      .map(entry => ({ ...entry, priorityScore: calculateScore(entry) }))
      .sort((a, b) => b.priorityScore - a.priorityScore)
      .slice(0, topCount);
  }, [notificationList, topCount]);

  const onLimitAdjustment = async (event) => {
    const newLimit = event.target.value;
    await Log('frontend', 'debug', 'page', `PriorityInboxPage: Adjusted visibility limit to top ${newLimit}`, authTokenForLogging);
    setTopCount(newLimit);
  };

  const onNotificationSelection = async (notifId) => {
    await Log('frontend', 'debug', 'page', `PriorityInboxPage: Selected high-priority item ${notifId}`, authTokenForLogging);
    await handleNotificationClick(notifId);
  };

  const renderTimestamp = (isoDate) => {
    if (!isoDate) return 'N/A';
    const date = new Date(isoDate);
    return date.toLocaleString('en-GB', { 
      day: 'numeric', 
      month: 'short', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <Box sx={{ 
      display: 'flex', 
      flexDirection: 'column', 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f0f4f8 0%, #e8eef5 100%)'
    }}>
      <AppBar position="sticky" elevation={2} sx={{ 
        background: 'linear-gradient(135deg, #ffffff 0%, #f8fafb 100%)', 
        color: '#1a1a1a',
        borderBottom: '1px solid #e0e7ff',
        backdropFilter: 'blur(10px)',
        boxShadow: '0 4px 20px rgba(25, 118, 210, 0.08)'
      }}>
        <Toolbar sx={{ py: 1.5 }}>
          <Box sx={{ 
            width: 40, 
            height: 40, 
            borderRadius: '12px', 
            background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(25, 118, 210, 0.3)',
            mr: 2
          }}>
            <WorkspacePremiumIcon sx={{ color: '#fff', fontSize: 20 }} />
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: '-0.5px', color: '#0d47a1' }}>
            Priority Inbox
          </Typography>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ flex: 1, py: 4, pb: { xs: 12, sm: 12, md: 4 } }}>
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 900, color: '#0d47a1', mb: 0.5, letterSpacing: '-1px' }}>
              Top Priority Notifications
            </Typography>
            <Typography variant="body2" color="#666">
              Critical updates curated and ranked by importance.
            </Typography>
          </Box>
          <FormControl variant="outlined" size="small" sx={{ 
            minWidth: 120,
            backgroundColor: 'rgba(25, 118, 210, 0.04)',
            borderRadius: 1.5,
            '& .MuiOutlinedInput-root': {
              borderColor: 'rgba(25, 118, 210, 0.2)',
              fontWeight: 700,
              '&:hover': {
                borderColor: '#1976d2',
                backgroundColor: 'rgba(25, 118, 210, 0.06)'
              }
            }
          }}>
            <InputLabel sx={{ fontWeight: 700, color: '#1976d2' }}>View</InputLabel>
            <Select value={topCount} onChange={onLimitAdjustment} label="View" sx={{ fontWeight: 700 }}>
              <MenuItem value={5} sx={{ fontWeight: 700 }}>Top 5</MenuItem>
              <MenuItem value={10} sx={{ fontWeight: 700 }}>Top 10</MenuItem>
              <MenuItem value={25} sx={{ fontWeight: 700 }}>Top 25</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {apiErrorState && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{apiErrorState}</Alert>}

        {isLoadingNotifications ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress color="primary" size={50} thickness={4} />
          </Box>
        ) : (
          <Stack spacing={3}>
            {rankedNotifications.length === 0 ? (
              <Box sx={{ 
                textAlign: 'center', 
                py: 10, 
                backgroundColor: 'rgba(255,255,255,0.5)', 
                borderRadius: 4,
                border: '2px dashed #dee2e6'
              }}>
                <Typography variant="h6" color="textSecondary">
                  No priority notifications to display.
                </Typography>
              </Box>
            ) : (
              rankedNotifications.map((notifCard, index) => {
                const visual = TYPE_VISUALS[notifCard.Type] || { bgColor: '#f5f5f5', textColor: '#000', borderColor: '#ccc' };
                const seen = viewedNotificationIds.has(notifCard.ID);

                return (
                  <Card 
                    key={notifCard.ID}
                    onClick={() => onNotificationSelection(notifCard.ID)}
                    elevation={seen ? 1 : 4}
                    sx={{ 
                      cursor: 'pointer',
                      borderRadius: 3,
                      border: `1.5px solid ${seen ? '#e8eef5' : 'rgba(25, 118, 210, 0.2)'}`,
                      background: seen 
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
                        background: seen
                          ? 'transparent'
                          : `linear-gradient(90deg, ${visual.borderColor} 0%, transparent 100%)`,
                        opacity: 0.6
                      },
                      '&:hover': { 
                        transform: 'translateY(-4px)', 
                        boxShadow: seen 
                          ? '0 4px 16px rgba(0,0,0,0.05)'
                          : `0 16px 48px ${visual.borderColor}40`,
                        borderColor: seen ? '#dee2e6' : visual.borderColor
                      }
                    }}
                  >\n                    {!seen && (
                      <Box sx={{ 
                        position: 'absolute', 
                        top: -10, 
                        right: -10, 
                        width: 24, 
                        height: 24, 
                        backgroundColor: '#d32f2f', 
                        borderRadius: '50%',
                        border: '3px solid #f0f4f8',
                        zIndex: 1,
                        boxShadow: '0 0 12px rgba(211, 47, 47, 0.5)',
                        animation: 'pulse 2s infinite'
                      }} />
                    )}
                    <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>\n                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                        <Box sx={{ 
                          background: 'linear-gradient(135deg, #1a237e 0%, #0d47a1 100%)', 
                          color: '#fff', 
                          borderRadius: '12px', 
                          px: 1.5, 
                          py: 0.75, 
                          fontSize: '0.8rem', 
                          fontWeight: 900,
                          boxShadow: '0 4px 12px rgba(13, 71, 161, 0.4)'
                        }}>
                          #{index + 1}
                        </Box>
                        <Chip 
                          label={notifCard.Type} 
                          size="small" 
                          sx={{ 
                            backgroundColor: visual.bgColor, 
                            color: visual.textColor,
                            fontWeight: 800,
                            borderRadius: 1.5,
                            fontSize: '0.75rem',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px',
                            boxShadow: `0 2px 8px ${visual.borderColor}20`
                          }} 
                        />
                        <Typography variant="caption" sx={{ ml: 'auto', color: '#999', fontWeight: 600, fontSize: '0.75rem' }}>
                          {renderTimestamp(notifCard.Timestamp)}
                        </Typography>
                      </Box>
                      <Typography 
                        variant="body1" 
                        sx={{ 
                          fontWeight: seen ? 500 : 900,
                          color: seen ? '#666' : '#1a1a1a',
                          lineHeight: 1.7,
                          letterSpacing: '-0.3px'
                        }}
                      >
                        {notifCard.Message}
                      </Typography>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </Stack>
        )}
      </Container>
      <style>{`
        @keyframes pulse {
          0% { box-shadow: 0 0 12px rgba(211, 47, 47, 0.5); }
          50% { box-shadow: 0 0 16px rgba(211, 47, 47, 0.8); }
          100% { box-shadow: 0 0 12px rgba(211, 47, 47, 0.5); }
        }
      `}</style>
    </Box>
  );
}

export default PriorityInboxPage;
