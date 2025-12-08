import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Animated,
  Image,
} from 'react-native';
import { ChatMessage } from '../types/chatbot';
import chatbotService, { BASE_CHATBOT_PROMPT } from '../api/chatbotApi';
import ChatAvatar from '../components/ChatAvatar';
import serviceApi from '../api/serviceApi';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  StoredServicePreference,
  getSelectedServicePreference,
  clearSelectedServicePreference,
  mapServiceToPreference,
} from '../utils/selectedServiceStorage';
import { stripHtmlTags } from '../utils/htmlUtils';

const ChatbotScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      text: 'Xin chào! 👋 Tôi là trợ lý AI của phòng khám.\n\n🎯 Tôi có thể giúp bạn:\n• Đặt lịch khám nhanh chóng\n• Tư vấn dịch vụ nha khoa\n• Tra cứu giá và khuyến mãi\n• Hướng dẫn sử dụng app\n\nHãy chọn nút bên dưới hoặc gửi câu hỏi nhé! 😊',
      isUser: false,
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [serviceCatalog, setServiceCatalog] = useState<StoredServicePreference[]>([]);
  const [serviceContextLoading, setServiceContextLoading] = useState(false);
  const [serviceContextError, setServiceContextError] = useState<string | null>(null);
  const [selectedServiceInfo, setSelectedServiceInfo] = useState<StoredServicePreference | null>(null);
  const flatListRef = useRef<FlatList>(null);

  const formatCurrency = useCallback((value?: number) => {
    if (typeof value !== 'number' || isNaN(value)) {
      return 'Giá: liên hệ';
    }
    try {
      return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        maximumFractionDigits: 0,
      }).format(value);
    } catch {
      return `${value} VND`;
    }
  }, []);

  const loadServiceCatalog = useCallback(async () => {
    setServiceContextLoading(true);
    try {
      const response = await serviceApi.getAll();
      const apiServices = response?.data?.data || [];
      const mapped = apiServices.slice(0, 12).map((service: any, index: number) =>
        mapServiceToPreference(
          {
            id: service.id ?? index,
            name: service.name,
            description: stripHtmlTags(service.description || 'Dịch vụ nha khoa'),
            price: service.price,
            duration: service.duration ?? service.default_duration ?? 60,
            category: service.category || service.specialty || 'General',
          },
          'chatbot_catalog'
        )
      );
      setServiceCatalog(mapped);
      setServiceContextError(null);
    } catch (error) {
      console.log('Error loading service catalog for chatbot:', error);
      setServiceContextError('Không thể tải danh sách dịch vụ. Nhấn để thử lại.');
    } finally {
      setServiceContextLoading(false);
    }
  }, []);

  const refreshSelectedService = useCallback(async () => {
    const stored = await getSelectedServicePreference();
    setSelectedServiceInfo(stored);
  }, []);

  useEffect(() => {
    loadServiceCatalog();
  }, [loadServiceCatalog]);

  useFocusEffect(
    useCallback(() => {
      refreshSelectedService();
    }, [refreshSelectedService])
  );

  const serviceSummary = useMemo(() => {
    if (!serviceCatalog.length) return '';
    // Chỉ lấy 5 dịch vụ, rút ngắn mô tả để giảm tokens
    const highlight = serviceCatalog.slice(0, 5);
    return highlight
      .map((service, index) => {
        const priceText = service.price ? formatCurrency(service.price) : 'liên hệ';
        return `${index + 1}. ${service.name} (${priceText})`;
      })
      .join(', ');
  }, [serviceCatalog, formatCurrency]);

  const selectedServicePrompt = useMemo(() => {
    if (!selectedServiceInfo) return '';
    const priceText = selectedServiceInfo.price ? formatCurrency(selectedServiceInfo.price) : 'liên hệ';
    return `Khách quan tâm: ${selectedServiceInfo.name} (${priceText}). Tư vấn ngắn gọn.`;
  }, [selectedServiceInfo, formatCurrency]);

  const composeSystemPrompt = useCallback(() => {
    // Rút ngắn prompt để tránh vượt token limit
    let prompt = 'Trợ lý nha khoa. Trả lời ngắn gọn, thân thiện.';
    
    if (selectedServicePrompt) {
      prompt += ` ${selectedServicePrompt}`;
    } else if (serviceSummary) {
      prompt += ` Dịch vụ: ${serviceSummary}`;
    }
    
    return prompt;
  }, [serviceSummary, selectedServicePrompt]);

  const sendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      text: inputText.trim(),
      isUser: true,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    // Add loading message
    const loadingMessage: ChatMessage = {
      id: (Date.now() + 1).toString(),
      text: '',
      isUser: false,
      timestamp: new Date(),
      isLoading: true,
    };
    setMessages(prev => [...prev, loadingMessage]);

    try {
      const response = await chatbotService.sendMessage(userMessage.text, {
        systemPrompt: composeSystemPrompt(),
      });
      
      // Remove loading message and add actual response
      setMessages(prev => {
        const withoutLoading = prev.filter(msg => msg.id !== loadingMessage.id);
        const aiMessage: ChatMessage = {
          id: loadingMessage.id,
          text: response.message,
          isUser: false,
          timestamp: new Date(),
          isLoading: false,
        };
        return [...withoutLoading, aiMessage];
      });
    } catch (error) {
      // Remove loading message and add error message
      setMessages(prev => {
        const withoutLoading = prev.filter(msg => msg.id !== loadingMessage.id);
        const errorMessage: ChatMessage = {
          id: loadingMessage.id,
          text: 'Xin lỗi, có lỗi xảy ra. Vui lòng thử lại.',
          isUser: false,
          timestamp: new Date(),
          isLoading: false,
        };
        return [...withoutLoading, errorMessage];
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearSelectedService = useCallback(async () => {
    await clearSelectedServicePreference();
    setSelectedServiceInfo(null);
  }, []);

  const TypingIndicator = () => {
    const dot1 = useRef(new Animated.Value(0.4)).current;
    const dot2 = useRef(new Animated.Value(0.4)).current;
    const dot3 = useRef(new Animated.Value(0.4)).current;

    useEffect(() => {
      const animate = () => {
        Animated.sequence([
          Animated.timing(dot1, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(dot2, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(dot3, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(dot1, {
            toValue: 0.4,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(dot2, {
            toValue: 0.4,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(dot3, {
            toValue: 0.4,
            duration: 300,
            useNativeDriver: true,
          }),
        ]).start(() => animate());
      };
      animate();
    }, []);

    return (
      <View style={styles.typingContainer}>
        <Animated.View style={[styles.typingDot, { opacity: dot1 }]} />
        <Animated.View style={[styles.typingDot, { opacity: dot2 }]} />
        <Animated.View style={[styles.typingDot, { opacity: dot3 }]} />
      </View>
    );
  };

  const renderMessage = ({ item }: { item: ChatMessage }) => (
    <View style={[
      styles.messageWrapper,
      item.isUser ? styles.userMessageWrapper : styles.aiMessageWrapper
    ]}>
      {/* Avatar */}
      {!item.isUser && (
        <View style={styles.avatarContainer}>
          <ChatAvatar type="chatbot" />
        </View>
      )}
      
      {/* Message Content */}
      <View style={[
        styles.messageContainer,
        item.isUser ? styles.userMessage : styles.aiMessage
      ]}>
        {item.isLoading ? (
          <TypingIndicator />
        ) : (
          <>
            <Text style={[
              styles.messageText,
              item.isUser ? styles.userMessageText : styles.aiMessageText
            ]}>
              {item.text}
            </Text>
            <Text style={styles.timestamp}>
              {item.timestamp.toLocaleTimeString('vi-VN', { 
                hour: '2-digit', 
                minute: '2-digit' 
              })}
            </Text>
          </>
        )}
      </View>

      {/* User Avatar */}
      {item.isUser && (
        <View style={styles.avatarContainer}>
          <ChatAvatar type="user" />
        </View>
      )}
    </View>
  );

  const renderQuickActions = () => (
    <View style={styles.quickActionsContainer}>
      <View style={styles.quickActionsGrid}>
        <TouchableOpacity 
          style={styles.quickActionButton}
          onPress={() => setInputText('Hướng dẫn cách đặt lịch khám')}
        >
          <Text style={styles.quickActionIcon}>📅</Text>
          <Text style={styles.quickActionText}>Cách đặt lịch</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.quickActionButton}
          onPress={() => setInputText('Các dịch vụ nha khoa phổ biến')}
        >
          <Text style={styles.quickActionIcon}>🦷</Text>
          <Text style={styles.quickActionText}>Dịch vụ</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.quickActionButton}
          onPress={() => setInputText('Bảng giá dịch vụ')}
        >
          <Text style={styles.quickActionIcon}>💰</Text>
          <Text style={styles.quickActionText}>Bảng giá</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.quickActionButton}
          onPress={() => setInputText('Giờ hoạt động và liên hệ')}
        >
          <Text style={styles.quickActionIcon}>🕐</Text>
          <Text style={styles.quickActionText}>Giờ & Liên hệ</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.quickActionButton}
          onPress={() => setInputText('Hướng dẫn sử dụng app')}
        >
          <Text style={styles.quickActionIcon}>📱</Text>
          <Text style={styles.quickActionText}>Dùng app</Text>
        </TouchableOpacity>
        {selectedServiceInfo && (
          <TouchableOpacity 
            style={[styles.quickActionButton, { backgroundColor: '#E8F5FF' }]}
            onPress={() =>
              setInputText(`Tư vấn chi tiết về dịch vụ ${selectedServiceInfo.name}`)
            }
          >
            <Text style={styles.quickActionIcon}>✨</Text>
            <Text style={[styles.quickActionText, { color: '#0066CC' }]}>Tư vấn chi tiết</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const renderServiceContextCard = () => (
    <View style={styles.serviceContextWrapper}>
      <View
        style={[
          styles.serviceContextCard,
          !selectedServiceInfo && styles.serviceContextCardMuted,
        ]}
      >
        <View style={styles.serviceContextHeader}>
          <Text style={styles.serviceContextLabel}>
            {selectedServiceInfo ? 'Dịch vụ đang quan tâm' : 'Chưa có dịch vụ cụ thể'}
          </Text>
        <View style={styles.serviceContextActions}>
          {selectedServiceInfo && (
            <TouchableOpacity
              onPress={handleClearSelectedService}
              style={[styles.serviceContextAction, { marginLeft: 0 }]}
            >
              <Text style={styles.serviceContextActionText}>Xóa</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={() => navigation.navigate('SelectService')}
            style={[
              styles.serviceContextAction,
              !selectedServiceInfo && { marginLeft: 0 },
            ]}
          >
            <Text style={styles.serviceContextActionText}>
              {selectedServiceInfo ? 'Thay đổi' : 'Chọn dịch vụ'}
            </Text>
          </TouchableOpacity>
        </View>
        </View>
        {selectedServiceInfo ? (
          <>
            <Text style={styles.serviceContextName}>{selectedServiceInfo.name}</Text>
            <Text style={styles.serviceContextMeta}>
              {selectedServiceInfo.price ? formatCurrency(selectedServiceInfo.price) : 'Giá: liên hệ'} •{' '}
              {selectedServiceInfo.duration ? `${selectedServiceInfo.duration} phút` : 'Thời lượng linh hoạt'}
            </Text>
            <Text style={styles.serviceContextDescription}>{selectedServiceInfo.description}</Text>
          </>
        ) : (
          <Text style={styles.serviceContextDescription}>
            Chọn một dịch vụ để chatbot tư vấn chính xác về quy trình, chi phí và bác sĩ phù hợp nhất.
          </Text>
        )}
        {serviceContextLoading ? (
          <Text style={styles.serviceContextLoading}>Đang đồng bộ dữ liệu dịch vụ...</Text>
        ) : null}
        {serviceContextError ? (
          <TouchableOpacity onPress={loadServiceCatalog}>
            <Text style={styles.serviceContextError}>{serviceContextError}</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );

  useEffect(() => {
    // Auto scroll to bottom when new message is added
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages]);


  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <View style={styles.headerLeft}>
              <View style={styles.headerAvatarContainer}>
                <View style={styles.headerAvatar}>
                  <Image 
                    source={require('../assets/images/logoAI.png')}
                    style={styles.headerAvatarImage}
                    resizeMode="contain"
                  />
                </View>
                <View style={styles.onlineIndicator} />
              </View>
              <View style={styles.headerTextContainer}>
                <Text style={styles.headerTitle}>Trợ lý Nha khoa</Text>
                <Text style={styles.headerSubtitle}>Đang hoạt động</Text>
              </View>
            </View>
            <View style={styles.headerRight}>
              <Text style={styles.headerIcon}>✨</Text>
            </View>
          </View>
        </View>

        {/* Messages */}
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          style={styles.messagesList}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={renderServiceContextCard}
        />

        {/* Quick Actions */}
        {messages.length === 1 && (
          <View style={styles.quickActionsWrapper}>
            {renderQuickActions()}
          </View>
        )}


        {/* Input */}
        <View style={styles.inputContainer}>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.textInput}
              value={inputText}
              onChangeText={setInputText}
              placeholder="Nhập tin nhắn của bạn..."
              placeholderTextColor="#999"
              multiline
              maxLength={500}
              editable={!isLoading}
            />
            <TouchableOpacity
              style={[
                styles.sendButton,
                (!inputText.trim() || isLoading) && styles.sendButtonDisabled
              ]}
              onPress={sendMessage}
              disabled={!inputText.trim() || isLoading}
            >
              <Text style={styles.sendButtonIcon}>➤</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Hỗ trợ 24/7 • Được hỗ trợ bởi AI Nha khoa</Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  header: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    marginRight: 12,
    padding: 4,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerAvatarContainer: {
    position: 'relative',
    marginRight: 15,
  },
  headerAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerAvatarImage: {
    width: 40,
    height: 40,
    borderRadius: 8,
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#22C55E',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  headerRight: {
    padding: 8,
  },
  headerIcon: {
    fontSize: 20,
    color: 'white',
  },
  typingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#999',
    marginHorizontal: 2,
  },
  messagesList: {
    flex: 1,
    backgroundColor: '#ffffff',
    paddingBottom: 0,
  },
  messagesContent: {
    padding: 20,
    paddingBottom: 4,
  },
  messageWrapper: {
    flexDirection: 'row',
    marginVertical: 5,
    alignItems: 'flex-end',
  },
  userMessageWrapper: {
    justifyContent: 'flex-end',
  },
  aiMessageWrapper: {
    justifyContent: 'flex-start',
  },
  avatarContainer: {
    marginHorizontal: 8,
    marginBottom: 5,
  },
  messageContainer: {
    maxWidth: '75%',
    padding: 16,
    borderRadius: 20,
  },
  userMessage: {
    backgroundColor: '#2563EB',
    borderBottomRightRadius: 8,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomLeftRadius: 20,
  },
  aiMessage: {
    backgroundColor: '#F0F9FF',
    borderBottomLeftRadius: 8,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
    borderWidth: 1,
    borderColor: '#E0F2FE',
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  userMessageText: {
    color: 'white',
  },
  aiMessageText: {
    color: '#333',
  },
  timestamp: {
    fontSize: 12,
    color: '#999',
    marginTop: 5,
    textAlign: 'right',
  },
  quickActionsWrapper: {
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  quickActionsContainer: {
    paddingTop: 10,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickActionButton: {
    width: '48%',
    backgroundColor: '#ffffff',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    flexDirection: 'row',
    justifyContent: 'center',
    shadowColor: '#2563EB',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  quickActionIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  quickActionText: {
    fontSize: 14,
    color: '#1E40AF',
    textAlign: 'center',
    fontWeight: '500',
  },
  serviceContextWrapper: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 4,
  },
  serviceContextCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  serviceContextCardMuted: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
  },
  serviceContextHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  serviceContextLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E3A8A',
  },
  serviceContextActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  serviceContextAction: {
    marginLeft: 16,
  },
  serviceContextActionText: {
    fontSize: 13,
    color: '#2563EB',
    fontWeight: '500',
  },
  serviceContextName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  serviceContextMeta: {
    fontSize: 14,
    color: '#475569',
    marginBottom: 6,
  },
  serviceContextDescription: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
  },
  serviceContextLoading: {
    fontSize: 12,
    color: '#2563EB',
    marginTop: 10,
  },
  serviceContextError: {
    fontSize: 12,
    color: '#DC2626',
    marginTop: 10,
  },
  inputContainer: {
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
    borderRadius: 25,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  textInput: {
    flex: 1,
    paddingVertical: 0,
    paddingHorizontal: 0,
    maxHeight: 100,
    fontSize: 16,
    color: '#1E40AF',
    backgroundColor: 'transparent',
  },
  sendButton: {
    backgroundColor: '#2563EB',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  sendButtonDisabled: {
    backgroundColor: '#D1D5DB',
  },
  sendButtonIcon: {
    fontSize: 16,
    color: 'white',
  },
  footer: {
    backgroundColor: '#F0F9FF',
    paddingTop: 8,
    paddingBottom: 8,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#1E40AF',
    textAlign: 'center',
  },
});

export default ChatbotScreen;
