import React, { useState, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  LinearProgress,
  Alert,
  Grid,
  Card,
  CardContent,
  Slider,
  FormControl,
  FormLabel,
  Chip,
} from '@mui/material';
import { useDropzone } from 'react-dropzone';
import {
  CloudUpload as UploadIcon,
  Description as FileIcon,
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
} from '@mui/icons-material';

import { pdfService } from '../services/api';

interface UploadResult {
  status: string;
  message: string;
  documents_processed: number;
  chunks_created: number;
}

const FileUpload: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [result, setResult] = useState<UploadResult | null>(null);
  const [error, setError] = useState<string>('');
  const [chunkSize, setChunkSize] = useState(1800);
  const [overlap, setOverlap] = useState(200);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const pdfFiles = acceptedFiles.filter(file => file.type === 'application/pdf');
    setFiles(prev => [...prev, ...pdfFiles]);
    setError('');
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    },
    multiple: true,
  });

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (files.length === 0) return;

    setIsUploading(true);
    setUploadProgress(0);
    setError('');
    setResult(null);

    try {
      const formData = new FormData();
      files.forEach(file => {
        formData.append('files', file);
      });
      formData.append('chunk_size', chunkSize.toString());
      formData.append('overlap', overlap.toString());

      const response = await pdfService.uploadMultiplePDFs(formData);
      setResult(response);
      setUploadProgress(100);
      
      if (response.status === 'completed') {
        setFiles([]);
      }
    } catch (err) {
      setError('Failed to upload files. Please try again.');
      console.error('Upload error:', err);
    } finally {
      setIsUploading(false);
    }
  };

  const clearFiles = () => {
    setFiles([]);
    setResult(null);
    setError('');
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Upload PDF Documents
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Upload one or more PDF files to start chatting with your documents.
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper
            {...getRootProps()}
            sx={{
              p: 4,
              border: '2px dashed',
              borderColor: isDragActive ? 'primary.main' : 'grey.300',
              bgcolor: isDragActive ? 'primary.light' : 'background.paper',
              cursor: 'pointer',
              textAlign: 'center',
              transition: 'all 0.2s ease-in-out',
              '&:hover': {
                borderColor: 'primary.main',
                bgcolor: 'primary.light',
              },
            }}
          >
            <input {...getInputProps()} />
            <UploadIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              {isDragActive ? 'Drop PDF files here' : 'Drag & drop PDF files here'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              or click to select files
            </Typography>
          </Paper>

          {files.length > 0 && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="h6" gutterBottom>
                Selected Files ({files.length})
              </Typography>
              {files.map((file, index) => (
                <Card key={index} sx={{ mb: 1 }}>
                  <CardContent sx={{ py: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <FileIcon sx={{ mr: 1, color: 'error.main' }} />
                        <Typography variant="body2">{file.name}</Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                          ({(file.size / 1024 / 1024).toFixed(2)} MB)
                        </Typography>
                      </Box>
                      <Button
                        size="small"
                        onClick={() => removeFile(index)}
                        color="error"
                      >
                        Remove
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Processing Settings
            </Typography>
            
            <FormControl fullWidth sx={{ mb: 3 }}>
              <FormLabel>Chunk Size (characters)</FormLabel>
              <Slider
                value={chunkSize}
                onChange={(_, value) => setChunkSize(value as number)}
                min={500}
                max={4000}
                step={100}
                marks={[
                  { value: 500, label: '500' },
                  { value: 2000, label: '2000' },
                  { value: 4000, label: '4000' },
                ]}
                valueLabelDisplay="auto"
              />
              <Typography variant="caption" color="text.secondary">
                Larger chunks preserve more context but may be less precise
              </Typography>
            </FormControl>

            <FormControl fullWidth sx={{ mb: 3 }}>
              <FormLabel>Chunk Overlap (characters)</FormLabel>
              <Slider
                value={overlap}
                onChange={(_, value) => setOverlap(value as number)}
                min={0}
                max={1000}
                step={50}
                marks={[
                  { value: 0, label: '0' },
                  { value: 500, label: '500' },
                  { value: 1000, label: '1000' },
                ]}
                valueLabelDisplay="auto"
              />
              <Typography variant="caption" color="text.secondary">
                Overlap helps maintain context between chunks
              </Typography>
            </FormControl>

            <Button
              fullWidth
              variant="contained"
              onClick={handleUpload}
              disabled={files.length === 0 || isUploading}
              sx={{ mb: 2 }}
            >
              {isUploading ? 'Processing...' : 'Upload & Process'}
            </Button>

            {files.length > 0 && (
              <Button
                fullWidth
                variant="outlined"
                onClick={clearFiles}
                disabled={isUploading}
              >
                Clear Files
              </Button>
            )}
          </Paper>
        </Grid>
      </Grid>

      {isUploading && (
        <Box sx={{ mt: 3 }}>
          <Typography variant="body2" gutterBottom>
            Processing files... {uploadProgress}%
          </Typography>
          <LinearProgress variant="determinate" value={uploadProgress} />
        </Box>
      )}

      {result && (
        <Alert
          severity={result.status === 'completed' ? 'success' : 'warning'}
          sx={{ mt: 3 }}
          icon={result.status === 'completed' ? <CheckIcon /> : <ErrorIcon />}
        >
          <Typography variant="body1" gutterBottom>
            {result.message}
          </Typography>
          <Typography variant="body2">
            Documents processed: {result.documents_processed} | 
            Chunks created: {result.chunks_created}
          </Typography>
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mt: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}
    </Box>
  );
};

export default FileUpload;
