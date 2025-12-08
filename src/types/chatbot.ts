export interface ChatMessage {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  isLoading?: boolean;
}

export interface ChatbotResponse {
  message: string;
  success: boolean;
  error?: string;
}

export interface ChatbotConfig {
  model: string;
  temperature: number;
  maxTokens: number;
  systemPrompt: string;
}
