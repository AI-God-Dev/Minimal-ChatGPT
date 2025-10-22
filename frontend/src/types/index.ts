export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  sources?: SourceInfo[];
  timestamp?: Date;
}

export interface SourceInfo {
  source: string;
  distance: number;
  snippet: string;
}

export interface Document {
  id: number;
  filename: string;
  file_path: string;
  upload_date: string;
  status: string;
  chunk_count: number;
}

export interface ChatRequest {
  message: string;
  session_id: string;
  top_k: number;
}

export interface ChatResponse {
  message: string;
  sources: SourceInfo[];
  session_id: string;
}

export interface ProcessingStatus {
  status: string;
  message: string;
  documents_processed: number;
  chunks_created: number;
}

export interface UploadResult {
  status: string;
  message: string;
  documents_processed: number;
  chunks_created: number;
}
