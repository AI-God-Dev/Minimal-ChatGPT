import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  AppBar,
  Toolbar,
  Typography,
  Grid,
  Paper,
  Drawer,
  List,
  ListItem,
  ListItemText,
  IconButton,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Upload as UploadIcon,
  Chat as ChatIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material';

import ChatInterface from './components/ChatInterface';
import FileUpload from './components/FileUpload';
import DocumentList from './components/DocumentList';
import Settings from './components/Settings';

const drawerWidth = 300;

function App() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [currentView, setCurrentView] = useState<'chat' | 'upload' | 'documents' | 'settings'>('chat');

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const drawer = (
    <Box>
      <Toolbar>
        <Typography variant="h6" noWrap component="div">
          Mini ChatGPT PDF
        </Typography>
      </Toolbar>
      <List>
        <ListItem button onClick={() => { setCurrentView('chat'); setMobileOpen(false); }}>
          <ChatIcon sx={{ mr: 2 }} />
          <ListItemText primary="Chat" />
        </ListItem>
        <ListItem button onClick={() => { setCurrentView('upload'); setMobileOpen(false); }}>
          <UploadIcon sx={{ mr: 2 }} />
          <ListItemText primary="Upload PDFs" />
        </ListItem>
        <ListItem button onClick={() => { setCurrentView('documents'); setMobileOpen(false); }}>
          <UploadIcon sx={{ mr: 2 }} />
          <ListItemText primary="Documents" />
        </ListItem>
        <ListItem button onClick={() => { setCurrentView('settings'); setMobileOpen(false); }}>
          <SettingsIcon sx={{ mr: 2 }} />
          <ListItemText primary="Settings" />
        </ListItem>
      </List>
    </Box>
  );

  const renderContent = () => {
    switch (currentView) {
      case 'chat':
        return <ChatInterface />;
      case 'upload':
        return <FileUpload />;
      case 'documents':
        return <DocumentList />;
      case 'settings':
        return <Settings />;
      default:
        return <ChatInterface />;
    }
  };

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar
        position="fixed"
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div">
            {currentView === 'chat' && 'Chat with your PDFs'}
            {currentView === 'upload' && 'Upload PDF Documents'}
            {currentView === 'documents' && 'Document Library'}
            {currentView === 'settings' && 'Settings'}
          </Typography>
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { md: `calc(100% - ${drawerWidth}px)` },
          mt: 8,
        }}
      >
        <Container maxWidth="lg">
          {renderContent()}
        </Container>
      </Box>
    </Box>
  );
}

export default App;
