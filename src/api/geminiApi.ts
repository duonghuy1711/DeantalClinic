import { ChatbotResponse } from '../types/chatbot';

// Google Gemini API Configuration
const GEMINI_CONFIG = {
  apiKey: 'AIzaSyA44BPaER2-dcb2QnuUWCZwA7G1e4rq3jU',
  model: 'gemini-2.5-flash',
  baseUrl: 'https://generativelanguage.googleapis.com/v1beta/models',
};

const SYSTEM_PROMPT = `Bạn là trợ lý AI của Phòng Khám Nha Khoa. Trả lời NGẮN GỌN (2-3 câu), thân thiện, chuyên nghiệp.

DỊCH VỤ CHÍNH:
• Khám tổng quát, Tẩy trắng răng, Niềng răng
• Trám răng, Nhổ răng khôn, Làm răng sứ
• Chữa tủy, Điều trị nướu, Cấy ghép implant
• Chăm sóc răng trẻ em, Chỉnh nha invisalign

QUY TRÌNH ĐẶT LỊCH:
1. Chọn dịch vụ → 2. Chọn chi nhánh → 3. Chọn bác sĩ → 4. Chọn giờ → 5. Xác nhận

GIỜ HOẠT ĐỘNG: T2-T6: 8h-20h | T7: 8h-17h | CN: 8h-12h
HOTLINE: 1900-xxxx

Hãy hướng dẫn user đặt lịch qua app nếu họ hỏi về booking.`;

class GeminiService {
  private apiKey: string;
  private model: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = GEMINI_CONFIG.apiKey;
    this.model = GEMINI_CONFIG.model;
    this.baseUrl = GEMINI_CONFIG.baseUrl;
  }

  async sendMessage(
    message: string,
    systemPrompt?: string
  ): Promise<ChatbotResponse> {
    try {
      // Validate API key
      if (!this.apiKey || this.apiKey === 'YOUR_GEMINI_API_KEY_HERE') {
        return this.fallbackResponse(message, 'API key not configured');
      }

      const url = `${this.baseUrl}/${this.model}:generateContent?key=${this.apiKey}`;
      
      console.log('🤖 Calling Gemini API...');
      
      const requestBody = {
        contents: [{
          parts: [{
            text: `${systemPrompt || SYSTEM_PROMPT}\n\nCâu hỏi: ${message}\n\nTrả lời:`
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2000, // Tăng limit
          topP: 0.95,
        }
      };

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      // Check response status
      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Gemini API Error:', response.status, errorText);
        return this.fallbackResponse(message, `API error: ${response.status}`);
      }

      // Parse JSON response
      const data = await response.json();
      
      // Extract text from response
      const candidate = data?.candidates?.[0];
      const text = candidate?.content?.parts?.[0]?.text;
      
      // Check if response was cut off due to max tokens
      if (candidate?.finishReason === 'MAX_TOKENS') {
        console.warn('⚠️ Response hit max tokens, using fallback');
        return this.fallbackResponse(message, 'Max tokens reached');
      }
      
      if (!text || text.trim() === '') {
        console.error('❌ Empty response from Gemini');
        console.error('Response data:', JSON.stringify(data).substring(0, 500));
        return this.fallbackResponse(message, 'Empty response');
      }

      console.log('✅ Gemini response received, length:', text.length);

      return {
        message: text.trim(),
        success: true
      };

    } catch (error) {
      console.error('❌ Gemini Service Error:', error);
      return this.fallbackResponse(
        message,
        error instanceof Error ? error.message : 'Unknown error'
      );
    }
  }

  private fallbackResponse(message: string, errorMsg: string): ChatbotResponse {
    const normalized = message.toLowerCase();

    let fallbackText = '';

    if (/chào|hello|hi|xin chào/.test(normalized)) {
      fallbackText = 'Xin chào! 👋 Tôi là trợ lý AI của phòng khám.\n\n🔍 Bạn có thể hỏi tôi về:\n• Các dịch vụ nha khoa\n• Cách đặt lịch khám\n• Giá dịch vụ và khuyến mãi\n• Giờ hoạt động của phòng khám';
    } else if (/đặt lịch|booking|hẹn|book/.test(normalized)) {
      fallbackText = '📱 ĐẶT LỊCH QUA APP (4 bước):\n\n1️⃣ Vào tab "Đặt lịch" ở menu dưới\n2️⃣ Chọn dịch vụ bạn cần\n3️⃣ Chọn chi nhánh & bác sĩ\n4️⃣ Chọn giờ và xác nhận\n\n📞 Hoặc gọi hotline: 1900-xxxx\n\nBạn cần đặt dịch vụ gì?';
    } else if (/giờ|thời gian|mở|hoạt động/.test(normalized)) {
      fallbackText = '🕐 GIỜ HOẠT ĐỘNG:\n\n• Thứ 2 - 6: 8:00 - 20:00\n• Thứ 7: 8:00 - 17:00\n• Chủ nhật: 8:00 - 12:00\n\n📍 Hotline: 1900-xxxx';
    } else if (/dịch vụ|service|làm gì/.test(normalized)) {
      fallbackText = '🦷 DỊCH VỤ PHỔ BIẾN:\n\n✅ Khám & tư vấn tổng quát\n✅ Tẩy trắng răng\n✅ Niềng răng (mắc cài/trong suốt)\n✅ Trám răng/chữa tủy\n✅ Nhổ răng khôn\n✅ Làm răng sứ/Implant\n✅ Điều trị nướu\n\nXem chi tiết tại tab "Dịch vụ"!';
    } else if (/giá|chi phí|cost|bao nhiêu/.test(normalized)) {
      fallbackText = '💰 BẢNG GIÁ THAM KHẢO:\n\n• Khám tổng quát: 200k\n• Tẩy trắng: 1.5 - 3 triệu\n• Trám răng: 150k - 500k\n• Niềng răng: 25 - 45 triệu\n• Răng sứ: 3 - 8 triệu/răng\n• Nhổ răng khôn: 500k - 2 triệu\n\n💡 Xem đầy đủ tại tab "Dịch vụ"';
    } else if (/app|ứng dụng|sử dụng|hướng dẫn/.test(normalized)) {
      fallbackText = '📱 HƯỚNG DẪN SỬ DỤNG APP:\n\n🏠 Trang chủ: Xem dịch vụ & ưu đãi\n📅 Đặt lịch: Book lịch hẹn nhanh\n📋 Lịch hẹn: Quản lý cuộc hẹn\n💬 Chat AI: Tư vấn 24/7 (đang dùng!)\n👤 Hồ sơ: Quản lý thông tin\n\nBạn cần hỗ trợ gì thêm?';
    } else {
      fallbackText = '🤖 Tôi có thể giúp bạn:\n\n📅 Hướng dẫn đặt lịch\n🦷 Tư vấn dịch vụ nha khoa\n💰 Tra cứu bảng giá\n⏰ Giờ hoạt động\n📱 Cách dùng app\n\nHãy hỏi tôi bất cứ điều gì!';
    }

    return {
      message: fallbackText,
      success: false,
      error: errorMsg
    };
  }

  async testConnection(): Promise<boolean> {
    try {
      const response = await this.sendMessage('Test');
      return response.success;
    } catch {
      return false;
    }
  }
}

export default new GeminiService();

