import React from 'react';
import { Pagination, FormControl, Select, MenuItem, Stack, Typography, Paper } from '@mui/material';
import Log from '../services/logger';

function PaginationControls({
  currentPage,
  resultsPerPage,
  totalResults,
  onPageChange,
  onLimitChange,
  authToken
}) {
  const calculatedTotalPages = Math.ceil(totalResults / resultsPerPage) || 1;

  const onPageTransition = async (event, targetPage) => {
    await Log('frontend', 'debug', 'component', `PaginationControls: Navigating to data slice [Page ${targetPage}]`, authToken);
    onPageChange(targetPage);
  };

  const onLimitAdjustment = async (event) => {
    const adjustedLimit = event.target.value;
    await Log('frontend', 'debug', 'component', `PaginationControls: Adjusted page size to [${adjustedLimit}] items`, authToken);
    onLimitChange(adjustedLimit);
  };

  return (
    <Paper 
      elevation={0} 
      sx={{ 
        p: 3, 
        mt: 5, 
        borderRadius: 3, 
        background: 'linear-gradient(135deg, #ffffff 0%, #f8fafb 100%)',
        border: '1.5px solid rgba(25, 118, 210, 0.1)',
        boxShadow: '0 8px 32px rgba(25, 118, 210, 0.08)'
      }}
    >
      <Stack 
        direction={{ xs: 'column', sm: 'row' }} 
        spacing={3} 
        alignItems="center" 
        justifyContent="space-between"
      >
        <Stack direction="row" spacing={2} alignItems="center">
          <Typography variant="body2" sx={{ fontWeight: 700, color: '#1a1a1a', letterSpacing: '0.5px', textTransform: 'uppercase', fontSize: '0.8rem' }}>
            Show
          </Typography>
          <FormControl size="small" variant="outlined">
            <Select 
              value={resultsPerPage} 
              onChange={onLimitAdjustment}
              sx={{ 
                fontSize: '0.9rem', 
                fontWeight: 800,
                borderRadius: 1.5,
                backgroundColor: 'rgba(25, 118, 210, 0.04)',
                border: '1px solid rgba(25, 118, 210, 0.2)',
                '&:hover': {
                  backgroundColor: 'rgba(25, 118, 210, 0.06)',
                  borderColor: '#1976d2'
                }
              }}
            >
              {[10, 20, 50].map(val => (
                <MenuItem key={val} value={val} sx={{ fontWeight: 700 }}>{val} items</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>

        <Pagination
          count={calculatedTotalPages}
          page={currentPage}
          onChange={onPageTransition}
          color="primary"
          shape="rounded"
          size="medium"
          sx={{
            '& .MuiPaginationItem-root': {
              fontWeight: 700,
              transition: 'all 0.2s ease',
              '&:hover': {
                backgroundColor: 'rgba(25, 118, 210, 0.1)',
                transform: 'scale(1.05)'
              }
            },
            '& .Mui-selected': {
              background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
              boxShadow: '0 4px 12px rgba(25, 118, 210, 0.3)'
            }
          }}
        />

        <Typography variant="caption" sx={{ fontWeight: 700, color: '#1976d2', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
          {currentPage} / {calculatedTotalPages}
        </Typography>
      </Stack>
    </Paper>
  );
}

export default PaginationControls;
