import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

// Request interceptor for adding auth headers if needed
api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

export const chatService = {
  createSession: async () => {
    const response = await api.post('/chat/session');
    return response.data;
  },

  sendMessage: async (sessionId: string, message: string, topK: number = 5) => {
    const response = await api.post('/chat/message', {
      session_id: sessionId,
      message,
      top_k: topK,
    });
    return response.data;
  },

  getChatHistory: async (sessionId: string, limit: number = 50) => {
    const response = await api.get(`/chat/history/${sessionId}?limit=${limit}`);
    return response.data;
  },

  clearChatHistory: async (sessionId: string) => {
    const response = await api.delete(`/chat/history/${sessionId}`);
    return response.data;
  },
};

export const pdfService = {
  uploadPDF: async (file: File, chunkSize: number = 1800, overlap: number = 200) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('chunk_size', chunkSize.toString());
    formData.append('overlap', overlap.toString());

    const response = await api.post('/pdf/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  uploadMultiplePDFs: async (files: File[], chunkSize: number = 1800, overlap: number = 200) => {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });
    formData.append('chunk_size', chunkSize.toString());
    formData.append('overlap', overlap.toString());

    const response = await api.post('/pdf/upload-multiple', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getDocuments: async () => {
    const response = await api.get('/pdf/documents');
    return response.data;
  },

  clearIndex: async () => {
    const response = await api.delete('/pdf/clear-index');
    return response.data;
  },
};

export const healthService = {
  checkHealth: async () => {
    const response = await api.get('/health');
    return response.data;
  },
};

export default api;
