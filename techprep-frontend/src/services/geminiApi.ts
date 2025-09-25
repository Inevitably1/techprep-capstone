import axios from 'axios';
import api from './api'

const API_BASE_URL = '/api';

export const geminiApi = {
  /**
   * Test Gemini API connection
   */
  testConnection: async (): Promise<string> => {
    const response = await axios.get(`${API_BASE_URL}/gemini/test/connection`);
    return response.data.data;
  },

  /**
   * Generate text with custom prompt
   */
  generateText: async (prompt: string): Promise<string> => {
    const response = await axios.post(`${API_BASE_URL}/gemini/test/generate`, null, {
      params: { prompt }
    });
    return response.data.data;
  },

  /**
   * Analyze resume against job description with streaming
   */
  analyzeResumeJobMatchStream: async (
    file: File, 
    jobDescription: string, 
    onChunk: (chunk: string) => void
  ): Promise<void> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('jobDescription', jobDescription);

    console.log('Starting streaming resume-job matching analysis for file:', file.name);

    const response = await fetch(`${API_BASE_URL}/gemini/test/analyze-resume-job-match-stream`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    if (!reader) {
      throw new Error('Response body is not readable');
    }

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        if (chunk) {
          onChunk(chunk);
        }
      }
    } finally {
      reader.releaseLock();
    }
  },
  
  // Resume-job matching streaming analysis API
  
  /**
   * Get user conversations
   */
  getUserConversations: async (): Promise<any[]> => {
    const response = await axios.get(`${API_BASE_URL}/conversation/list`);
    return response.data.data || [];
  },

  /**
   * Create new conversation
   */
  createNewConversation: async (title?: string): Promise<any> => {
    const response = await axios.post(`${API_BASE_URL}/conversation/create`, null, {
      params: title ? { title } : {}
    });
    return response.data.data;
  },

  /**
   * Update conversation title
   */
  updateConversationTitle: async (conversationId: number, title: string): Promise<string> => {
    const response = await axios.put(`${API_BASE_URL}/conversation/${conversationId}/title`, null, {
      params: { title }
    });
    return response.data.message || 'Title updated successfully';
  },

  /**
   * Delete conversation
   */
  deleteConversation: async (conversationId: number): Promise<string> => {
    const response = await axios.delete(`${API_BASE_URL}/conversation/${conversationId}`);
    return response.data.message || 'Conversation deleted successfully';
  },

  /**
   * Get chat history for specific conversation
   */
  getConversationHistory: async (conversationId: number): Promise<any[]> => {
    const response = await axios.get(`${API_BASE_URL}/chat/${conversationId}/history`);
    return response.data.data || [];
  },

  /**
   * Send message to specific conversation with streaming
   */
  sendConversationMessageStream: async (
    conversationId: number,
    message: string, 
    onChunk: (chunk: string) => void
  ): Promise<void> => {
    const formData = new FormData();
    formData.append('message', message);

    console.log('Starting streaming chat for conversation:', conversationId);

    const response = await fetch(`${API_BASE_URL}/chat/${conversationId}/send-message-stream`, {
      method: 'POST',
      body: formData,
      credentials: 'include'
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    if (!reader) {
      throw new Error('Response body is not readable');
    }

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        if (chunk) {
          onChunk(chunk);
        }
      }
    } finally {
      reader.releaseLock();
    }
  },

  /**
   * Reset specific conversation
   */
  resetConversation: async (conversationId: number): Promise<string> => {
    const response = await axios.delete(`${API_BASE_URL}/chat/${conversationId}/reset`);
    return response.data.message || 'Conversation reset successfully';
  },

  /**
   * Get chat history (deprecated - use getConversationHistory)
   */
  getChatHistory: async (): Promise<any[]> => {
    const response = await axios.get(`${API_BASE_URL}/chat/history`);
    return response.data.data || [];
  },

  /**
   * Reset chat history (deprecated - use resetConversation)
   */
  resetChat: async (): Promise<string> => {
    const response = await axios.delete(`${API_BASE_URL}/chat/reset`);
    return response.data.message || 'Chat reset successfully';
  },

  /**
   * Analyze question using AI
   */
  analyzeQuestion: async (questionId: number): Promise<string> => {
    const response = await axios.get(`${API_BASE_URL}/question/${questionId}/ai-analysis`);
    return response.data.data || '';
  },

  /**
   * Generate follow-up questions using AI
   */
  generateFollowUpQuestions: async (questionId: number): Promise<string> => {
    const response = await axios.get(`${API_BASE_URL}/question/${questionId}/follow-up-questions`);
    return response.data.data || '';
  },

  /**
   * Generate questions with AI and add to
   question bank
   */
  generateQuestions: (data: {
    questionBankId: number;
    questionCount: number;
  }): Promise<any> => {
    // Set longer timeout for AI generation (300 seconds / 5 minutes)
    return api.post('/admin/ai-question-generation/generate', data, {
    timeout: 300000
  }).then(res => res.data);
},

};