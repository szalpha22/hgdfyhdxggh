import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface ChatMessage {
  role: 'user' | 'assistant' | 'agent';
  content: string;
  agent?: string;
  timestamp?: string;
}

export interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'directory';
  children?: FileNode[];
}

export interface Checkpoint {
  id: string;
  timestamp: string;
  message: string;
  metadata?: Record<string, any>;
  hash?: string;
}

export const chatAPI = {
  sendMessage: async (message: string) => {
    return api.post('/api/chat', { message });
  },
};

export const workspaceAPI = {
  getFileTree: async () => {
    const response = await api.get<FileNode[]>('/api/workspace/tree');
    return response.data;
  },
  
  getFile: async (path: string) => {
    const response = await api.get('/api/workspace/file', { params: { path } });
    return response.data;
  },
  
  saveFile: async (path: string, content: string) => {
    return api.post('/api/workspace/save', { path, content });
  },
};

export const checkpointAPI = {
  list: async () => {
    const response = await api.get<Checkpoint[]>('/api/checkpoints');
    return response.data;
  },
  
  create: async (message: string, metadata?: Record<string, any>) => {
    return api.post('/api/checkpoints/create', { message, metadata });
  },
  
  restore: async (id: string) => {
    return api.post('/api/checkpoints/restore', { id });
  },
  
  compare: async (id: string) => {
    const response = await api.get(`/api/checkpoints/compare/${id}`);
    return response.data;
  },
};

export const settingsAPI = {
  get: async () => {
    const response = await api.get('/api/settings');
    return response.data;
  },
  
  update: async (settings: Record<string, any>) => {
    return api.post('/api/settings', settings);
  },
};

export const analyzeAPI = {
  analyzeProject: async (projectPath: string) => {
    return api.post('/api/analyze', { projectPath });
  },
};

export function createWebSocket(onMessage: (data: any) => void) {
  const wsUrl = API_URL.replace('http', 'ws');
  const ws = new WebSocket(wsUrl);
  
  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      onMessage(data);
    } catch (error) {
      console.error('Failed to parse WebSocket message:', error);
    }
  };
  
  return ws;
}
