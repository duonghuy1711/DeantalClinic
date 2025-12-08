import { ChatbotResponse, ChatbotConfig } from '../types/chatbot';
import geminiService from './geminiApi';

// Chatbot configuration
export const BASE_CHATBOT_PROMPT = `Bạn là một trợ lý AI chuyên về nha khoa. Bạn có thể giúp bệnh nhân với:
- Tư vấn về các vấn đề răng miệng
- Hướng dẫn chăm sóc răng miệng
- Giải thích các thủ thuật nha khoa
- Đặt lịch hẹn và thông tin về dịch vụ
- Trả lời câu hỏi về chi phí và bảo hiểm

Hãy trả lời một cách chuyên nghiệp, thân thiện và hữu ích. Nếu không chắc chắn về thông tin y tế, hãy khuyên bệnh nhân đến gặp bác sĩ trực tiếp.`;

const DEFAULT_CONFIG: ChatbotConfig = {
  model: 'gemini-1.5-flash', // Using Google Gemini (Free!)
  temperature: 0.7,
  maxTokens: 1000,
  systemPrompt: BASE_CHATBOT_PROMPT,
};

class ChatbotService {
  constructor() {
    console.log('Chatbot Service initialized with Google Gemini');
  }

  async sendMessage(
    message: string, 
    config: Partial<ChatbotConfig> = {}
  ): Promise<ChatbotResponse> {
    try {
      console.log('Sending message to Gemini AI...');
      
      // Use Gemini API (Free and unlimited!)
      const finalConfig = { ...DEFAULT_CONFIG, ...config };
      const response = await geminiService.sendMessage(message, finalConfig.systemPrompt);
      
      return response;

    } catch (error) {
      console.error('Chatbot API Error:', error);
      
      // Fallback response
      return {
        message: 'Xin lỗi, tôi đang gặp sự cố kỹ thuật. Vui lòng thử lại sau hoặc liên hệ trực tiếp với phòng khám qua hotline: 1900-xxxx',
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  // Method to test API connection
  async testConnection(): Promise<boolean> {
    try {
      const response = await this.sendMessage('Xin chào');
      return response.success;
    } catch (error) {
      console.error('API connection test failed:', error);
      return false;
    }
  }

  // Method to get API status
  getApiStatus(): { isConfigured: boolean; model: string; provider: string } {
    return {
      isConfigured: true,
      model: 'gemini-1.5-flash',
      provider: 'Google Gemini (Free)'
    };
  }
}

export default new ChatbotService();
