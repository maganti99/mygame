import React from 'react';
import { createRoot } from 'react-dom/client';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import App from './App.jsx';

const theme = createTheme({
  palette: { mode: 'dark', primary: { main: '#f5c85c' }, background: { default: '#050b3a', paper: '#0a1a8c' } },
  typography: { fontFamily: 'Montserrat, Arial, sans-serif' },
});

createRoot(document.getElementById('root')).render(
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <App />
  </ThemeProvider>
);
