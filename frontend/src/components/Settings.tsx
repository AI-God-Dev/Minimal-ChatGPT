import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  FormControl,
  FormLabel,
  Select,
  MenuItem,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  Switch,
  FormControlLabel,
  Divider,
  Alert,
} from '@mui/material';
import {
  Settings as SettingsIcon,
  Save as SaveIcon,
  Restore as RestoreIcon,
} from '@mui/icons-material';

interface SettingsState {
  embeddingProvider: string;
  embeddingModel: string;
  chatModel: string;
  topK: number;
  chunkSize: number;
  overlap: number;
  darkMode: boolean;
}

const Settings: React.FC = () => {
  const [settings, setSettings] = useState<SettingsState>({
    embeddingProvider: 'openai',
    embeddingModel: 'text-embedding-3-small',
    chatModel: 'gpt-3.5-turbo',
    topK: 5,
    chunkSize: 1800,
    overlap: 200,
    darkMode: false,
  });

  const [saved, setSaved] = useState(false);

  const handleChange = (field: keyof SettingsState) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const value = event.target.type === 'checkbox' 
      ? (event.target as HTMLInputElement).checked 
      : event.target.value;
    
    setSettings(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = () => {
    // Save settings to localStorage
    localStorage.setItem('appSettings', JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleReset = () => {
    const defaultSettings: SettingsState = {
      embeddingProvider: 'openai',
      embeddingModel: 'text-embedding-3-small',
      chatModel: 'gpt-3.5-turbo',
      topK: 5,
      chunkSize: 1800,
      overlap: 200,
      darkMode: false,
    };
    setSettings(defaultSettings);
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Settings
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Configure your PDF chatbot preferences
      </Typography>

      {saved && (
        <Alert severity="success" sx={{ mb: 3 }}>
          Settings saved successfully!
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                <SettingsIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                AI Models
              </Typography>
              
              <FormControl fullWidth sx={{ mb: 3 }}>
                <FormLabel>Embedding Provider</FormLabel>
                <Select
                  value={settings.embeddingProvider}
                  onChange={handleChange('embeddingProvider')}
                >
                  <MenuItem value="openai">OpenAI</MenuItem>
                  <MenuItem value="sentence">Sentence Transformers</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth sx={{ mb: 3 }}>
                <FormLabel>Embedding Model</FormLabel>
                <Select
                  value={settings.embeddingModel}
                  onChange={handleChange('embeddingModel')}
                >
                  <MenuItem value="text-embedding-3-small">text-embedding-3-small</MenuItem>
                  <MenuItem value="text-embedding-ada-002">text-embedding-ada-002</MenuItem>
                  <MenuItem value="all-MiniLM-L6-v2">all-MiniLM-L6-v2</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth sx={{ mb: 3 }}>
                <FormLabel>Chat Model</FormLabel>
                <Select
                  value={settings.chatModel}
                  onChange={handleChange('chatModel')}
                >
                  <MenuItem value="gpt-3.5-turbo">GPT-3.5 Turbo</MenuItem>
                  <MenuItem value="gpt-4">GPT-4</MenuItem>
                  <MenuItem value="gpt-4-turbo">GPT-4 Turbo</MenuItem>
                </Select>
              </FormControl>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Processing Settings
              </Typography>
              
              <TextField
                fullWidth
                label="Top K Results"
                type="number"
                value={settings.topK}
                onChange={handleChange('topK')}
                sx={{ mb: 3 }}
                inputProps={{ min: 1, max: 20 }}
                helperText="Number of relevant chunks to retrieve"
              />

              <TextField
                fullWidth
                label="Chunk Size (characters)"
                type="number"
                value={settings.chunkSize}
                onChange={handleChange('chunkSize')}
                sx={{ mb: 3 }}
                inputProps={{ min: 500, max: 4000 }}
                helperText="Size of text chunks for processing"
              />

              <TextField
                fullWidth
                label="Chunk Overlap (characters)"
                type="number"
                value={settings.overlap}
                onChange={handleChange('overlap')}
                sx={{ mb: 3 }}
                inputProps={{ min: 0, max: 1000 }}
                helperText="Overlap between consecutive chunks"
              />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Interface Settings
              </Typography>
              
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.darkMode}
                    onChange={handleChange('darkMode')}
                  />
                }
                label="Dark Mode"
                sx={{ mb: 2 }}
              />
              
              <Divider sx={{ my: 2 }} />
              
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button
                  variant="contained"
                  startIcon={<SaveIcon />}
                  onClick={handleSave}
                >
                  Save Settings
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<RestoreIcon />}
                  onClick={handleReset}
                >
                  Reset to Defaults
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Settings;
