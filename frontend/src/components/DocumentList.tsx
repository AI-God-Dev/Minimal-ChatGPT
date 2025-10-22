import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  Button,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Description as FileIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  ClearAll as ClearAllIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';

import { pdfService } from '../services/api';
import { Document } from '../types';

const DocumentList: React.FC = () => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [clearDialogOpen, setClearDialogOpen] = useState(false);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const docs = await pdfService.getDocuments();
      setDocuments(docs);
    } catch (err) {
      setError('Failed to load documents');
      console.error('Error loading documents:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleClearIndex = async () => {
    try {
      await pdfService.clearIndex();
      setDocuments([]);
      setClearDialogOpen(false);
    } catch (err) {
      setError('Failed to clear index');
      console.error('Error clearing index:', err);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'processed':
        return 'success';
      case 'processing':
        return 'warning';
      case 'error':
        return 'error';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5">
          Document Library
        </Typography>
        <Box>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={loadDocuments}
            sx={{ mr: 1 }}
          >
            Refresh
          </Button>
          <Button
            variant="outlined"
            color="error"
            startIcon={<ClearAllIcon />}
            onClick={() => setClearDialogOpen(true)}
            disabled={documents.length === 0}
          >
            Clear All
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {documents.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <FileIcon sx={{ fontSize: 64, color: 'grey.400', mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            No documents uploaded yet
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Upload some PDF files to get started
          </Typography>
        </Paper>
      ) : (
        <Paper>
          <List>
            {documents.map((doc, index) => (
              <ListItem key={doc.id} divider={index < documents.length - 1}>
                <FileIcon sx={{ mr: 2, color: 'error.main' }} />
                <ListItemText
                  primary={doc.filename}
                  secondary={
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Uploaded: {format(new Date(doc.upload_date), 'MMM dd, yyyy HH:mm')}
                      </Typography>
                      <Box sx={{ mt: 1 }}>
                        <Chip
                          label={doc.status}
                          size="small"
                          color={getStatusColor(doc.status) as any}
                          sx={{ mr: 1 }}
                        />
                        <Chip
                          label={`${doc.chunk_count} chunks`}
                          size="small"
                          variant="outlined"
                        />
                      </Box>
                    </Box>
                  }
                />
                <ListItemSecondaryAction>
                  <IconButton edge="end" color="error">
                    <DeleteIcon />
                  </IconButton>
                </ListItemSecondaryAction>
              </ListItem>
            ))}
          </List>
        </Paper>
      )}

      <Dialog open={clearDialogOpen} onClose={() => setClearDialogOpen(false)}>
        <DialogTitle>Clear All Documents</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to clear all documents and their vector index? 
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setClearDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleClearIndex} color="error" variant="contained">
            Clear All
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DocumentList;
