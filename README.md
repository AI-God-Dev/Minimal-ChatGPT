# Mini ChatGPT PDF - Professional Full-Stack Application

A professional PDF chatbot application with vector search capabilities, built with FastAPI backend and React frontend.

## 🚀 Features

- **Professional UI**: Modern React frontend with Material-UI components
- **FastAPI Backend**: Robust API with proper error handling and validation
- **Vector Search**: ChromaDB for efficient similarity search
- **Multiple Embeddings**: OpenAI and sentence-transformers support
- **Chat Interface**: Real-time chat with source attribution
- **File Management**: Upload, process, and manage PDF documents
- **Docker Support**: Easy deployment with Docker Compose
- **Responsive Design**: Works on desktop and mobile devices

## 🏗️ Architecture

```
mini-chatgpt-pdf/
├── backend/                 # FastAPI backend
│   ├── api/                # API routes
│   ├── models/             # Database models and schemas
│   ├── services/           # Business logic
│   └── utils/              # Utility functions
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── services/       # API services
│   │   └── types/          # TypeScript types
│   └── public/            # Static assets
├── docker-compose.yml      # Docker configuration
└── nginx.conf             # Nginx reverse proxy
```

## 🛠️ Setup

### Prerequisites
- Python 3.11+
- Node.js 18+
- Docker & Docker Compose (optional)

### Option 1: Docker Deployment (Recommended)

1. **Clone and setup**:
```bash
git clone <repository>
cd mini-chatgpt-pdf
```

2. **Configure environment**:
```bash
cp env.example .env
# Edit .env with your OpenAI API key
```

3. **Deploy with Docker**:
```bash
docker-compose up -d
```

4. **Access the application**:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- Full Stack: http://localhost (via Nginx)

### Option 2: Local Development

#### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

#### Frontend Setup
```bash
cd frontend
npm install
npm start
```

## 🔧 Configuration

### Environment Variables
```bash
# Required
OPENAI_API_KEY=your_api_key_here

# Optional
EMBEDDINGS_PROVIDER=openai  # or sentence
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
OPENAI_CHAT_MODEL=gpt-3.5-turbo
```

### API Endpoints

#### PDF Management
- `POST /api/pdf/upload` - Upload single PDF
- `POST /api/pdf/upload-multiple` - Upload multiple PDFs
- `GET /api/pdf/documents` - List documents
- `DELETE /api/pdf/clear-index` - Clear vector index

#### Chat
- `POST /api/chat/session` - Create chat session
- `POST /api/chat/message` - Send message
- `GET /api/chat/history/{session_id}` - Get chat history
- `DELETE /api/chat/history/{session_id}` - Clear chat history

## 📱 Usage

1. **Upload PDFs**: Use the upload interface to add your documents
2. **Configure Settings**: Adjust chunk size, overlap, and AI models
3. **Start Chatting**: Ask questions about your uploaded documents
4. **View Sources**: See which parts of your documents were used for answers

## 🎨 UI Components

- **Chat Interface**: Real-time messaging with source attribution
- **File Upload**: Drag-and-drop PDF upload with progress tracking
- **Document Library**: Manage and view uploaded documents
- **Settings Panel**: Configure AI models and processing parameters
- **Responsive Design**: Works seamlessly on all device sizes

## 🔒 Security Features

- Input validation and sanitization
- File type restrictions (PDF only)
- API rate limiting
- CORS configuration
- Environment variable protection

## 🚀 Production Deployment

### Docker Production
```bash
docker-compose -f docker-compose.prod.yml up -d
```

### Manual Production
1. Build frontend: `npm run build`
2. Serve with Nginx or similar
3. Run backend with Gunicorn: `gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker`

## 📊 Performance

- **Vector Search**: Sub-second similarity search with ChromaDB
- **Concurrent Processing**: Multiple PDFs processed in parallel
- **Caching**: Embeddings cached for faster retrieval
- **Optimized Chunking**: Configurable chunk size and overlap

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For issues and questions:
- Check the documentation
- Open an issue on GitHub
- Review the API documentation at `/docs` (Swagger UI)

---

**Built with ❤️ using FastAPI, React, and ChromaDB**