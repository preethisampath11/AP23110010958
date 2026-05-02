import React from 'react';
import { Tabs, Tab, Paper } from '@mui/material';
import Log from '../services/logger';

const NOTIFICATION_CATEGORIES = [
  { label: 'All Updates', value: null },
  { label: 'Placements', value: 'Placement' },
  { label: 'Results', value: 'Result' },
  { label: 'Events', value: 'Event' }
];

function FilterTabsBar({ selectedFilter, onFilterChange, authToken }) {
  const activeIndex = NOTIFICATION_CATEGORIES.findIndex(cat => cat.value === selectedFilter);

  const onCategorySelection = async (event, index) => {
    const category = NOTIFICATION_CATEGORIES[index].value;
    await Log('frontend', 'debug', 'component', `FilterTabsBar: Category switched to [${category || 'All'}]`, authToken);
    onFilterChange(category);
  };

  return (
    <Paper 
      sx={{ 
        mb: 3, 
        borderRadius: 3, 
        overflow: 'hidden',
        background: 'linear-gradient(135deg, #ffffff 0%, #f8fafb 100%)',
        boxShadow: '0 8px 32px rgba(25, 118, 210, 0.12)',
        border: '1px solid rgba(25, 118, 210, 0.1)',
        backdropFilter: 'blur(10px)'
      }} 
      elevation={0}
    >
      <Tabs 
        value={activeIndex} 
        onChange={onCategorySelection}
        variant="fullWidth"
        textColor="primary"
        indicatorColor="primary"
        sx={{
          background: 'transparent',
          '& .MuiTab-root': {
            fontWeight: 800,
            fontSize: '0.9rem',
            py: 2.5,
            px: 2,
            color: '#636e72',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            transition: 'all 0.3s ease',
            '&:hover': {
              color: '#1976d2',
              backgroundColor: 'rgba(25, 118, 210, 0.05)'
            }
          },
          '& .Mui-selected': {
            color: '#0d47a1 !important',
            fontWeight: 900
          },
          '& .MuiTabs-indicator': {
            height: 4,
            borderRadius: '2px 2px 0 0',
            background: 'linear-gradient(90deg, #1976d2 0%, #1565c0 100%)',
            boxShadow: '0 4px 12px rgba(25, 118, 210, 0.4)'
          }
        }}
      >
        {NOTIFICATION_CATEGORIES.map(category => (
          <Tab key={category.value || 'root'} label={category.label} />
        ))}
      </Tabs>
    </Paper>
  );
}

export default FilterTabsBar;
