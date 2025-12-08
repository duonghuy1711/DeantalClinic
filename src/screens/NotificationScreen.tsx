import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  Alert,
  Dimensions,
  SafeAreaView,
  StatusBar,
  Platform,
  ImageBackground,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import notificationApi, { NotificationItem } from '../api/notificationApi';
import { ms, scale, verticalScale } from '../utils/scale';
import { useNotificationBadgeStore } from '../store/notificationBadgeStore';

const { width } = Dimensions.get('window');

const NotificationScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { setCount, markRead, getReadIds } = useNotificationBadgeStore();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadNotifications = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await notificationApi.getAllByCurrentUser();
      
      if (response.data.success) {
        const readIds = await getReadIds();
        const normalized = response.data.data.map((item) => ({
          ...item,
          is_viewed: readIds.has(item.id),
        }));
        setNotifications(normalized);
        const unreadCount = response.data.data.filter((item) => !readIds.has(item.id)).length;
        setCount(unreadCount);
      } else {
        Alert.alert('Lỗi', response.data.message || 'Không thể tải thông báo');
      }
    } catch (error) {
      console.log('Error loading notifications:', error);
      Alert.alert('Lỗi', 'Không thể tải thông báo. Vui lòng thử lại.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    loadNotifications(true);
  };

  useFocusEffect(
    useCallback(() => {
      loadNotifications();
    }, [])
  );

  const renderAttachment = (attachment: any) => {
    if (attachment.attachment_type.startsWith('image/')) {
      return (
        <Image
          source={{ uri: attachment.main_key_url }}
          style={styles.attachmentImage}
          resizeMode="cover"
        />
      );
    }
    return (
      <View style={styles.attachmentFile}>
        <Ionicons name="document-outline" size={16} color="#666" />
        <Text style={styles.attachmentFileName} numberOfLines={1}>
          {attachment.file_name}
        </Text>
      </View>
    );
  };

  const handleNotificationPress = async (item: NotificationItem) => {
    setNotifications((prev) =>
      prev.map((notification) =>
        notification.id === item.id ? { ...notification, is_viewed: true } : notification
      )
    );
    await markRead(item.id);
    // navigate to detail screen
    (navigation as any)?.navigate?.('NotificationDetail', { notification: item });
  };

  const renderNotificationItem = ({ item }: { item: NotificationItem }) => {
    // Lấy ảnh đầu tiên làm avatar
    const firstImageAttachment = item.attachments?.find(attachment => 
      attachment.attachment_type.startsWith('image/')
    );

    return (
      <TouchableOpacity
        style={[
          styles.notificationItem,
          !item.is_viewed && styles.unreadNotification,
        ]}
        activeOpacity={0.7}
        onPress={() => handleNotificationPress(item)}
      >
        <View style={styles.avatarContainer}>
          {firstImageAttachment ? (
            <Image
              source={{ uri: firstImageAttachment.main_key_url }}
              style={styles.avatar}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.defaultAvatar}>
              <Ionicons name="notifications-outline" size={20} color="#00b4d8" />
            </View>
          )}
          {!item.is_viewed && <View style={styles.unreadDot} />}
        </View>

        <View style={styles.contentContainer}>
          <View style={styles.textContainer}>
            <Text style={styles.title} numberOfLines={2}>
              {item.title}
            </Text>
            <Text style={styles.message} numberOfLines={2}>
              {item.message.replace(/<[^>]*>/g, '')}
            </Text>
          </View>

          {/* Render remaining attachments */}
          {item.attachments && item.attachments.length > 1 && (
            <View style={styles.attachmentsContainer}>
              {item.attachments.slice(1, 3).map((attachment, index) => (
                <View key={attachment.id} style={styles.attachmentWrapper}>
                  {renderAttachment(attachment)}
                </View>
              ))}
              {item.attachments.length > 3 && (
                <View style={styles.moreAttachments}>
                  <Text style={styles.moreAttachmentsText}>
                    +{item.attachments.length - 3}
                  </Text>
                </View>
              )}
            </View>
          )}

          <Text style={styles.time}>
            {formatTime(item.sent_date)}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInMinutes < 1) {
      return 'Vừa xong';
    } else if (diffInMinutes < 60) {
      return `${diffInMinutes} phút trước`;
    } else if (diffInHours < 24) {
      return `${diffInHours} giờ trước`;
    } else if (diffInDays === 1) {
      return 'Hôm qua';
    } else if (diffInDays < 7) {
      return `${diffInDays} ngày trước`;
    } else {
      return date.toLocaleDateString('vi-VN');
    }
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIcon}>
        <Ionicons name="notifications-outline" size={48} color="#ccc" />
      </View>
      <Text style={styles.emptyText}>Chưa có thông báo nào</Text>
      <Text style={styles.emptySubtext}>
        Các thông báo về lịch hẹn và cập nhật sẽ xuất hiện ở đây
      </Text>
    </View>
  );

  if (loading && notifications.length === 0) {
    return (
      <ImageBackground 
        source={require('../../assets/image.png')} 
        style={{ flex: 1 }}
        resizeMode="cover"
      >
        <SafeAreaView style={styles.container}>
          <StatusBar barStyle="dark-content" backgroundColor="#fff" translucent={Platform.OS === 'android'} />
        <View style={[
          styles.header,
          { paddingTop: (Platform.OS === 'android' ? insets.top : 0) + verticalScale(6) }
        ]}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Thông báo</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#00b4d8" />
          <Text style={styles.loadingText}>Đang tải thông báo...</Text>
        </View>
      </SafeAreaView>
      </ImageBackground>
    );
  }

  return (
    <ImageBackground 
      source={require('../../assets/image.png')} 
      style={{ flex: 1 }}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" translucent={Platform.OS === 'android'} />
      <View style={[
        styles.header,
        { paddingTop: (Platform.OS === 'android' ? insets.top : 0) + verticalScale(6) }
      ]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Thông báo</Text>
        <View style={styles.placeholder} />
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderNotificationItem}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={handleRefresh}
            colors={['#00b4d8']}
            tintColor="#00b4d8"
          />
        }
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
      />
      </SafeAreaView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: scale(16),
    paddingBottom: verticalScale(12),
    borderBottomWidth: 1,
    borderBottomColor: '#e8e8e8',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  backButton: {
    padding: scale(4),
  },
  headerTitle: {
    fontSize: ms(20),
    fontWeight: '700',
    color: '#1a1a1a',
    letterSpacing: 0.3,
  },
  placeholder: {
    width: scale(40),
  },
  listContainer: {
    flexGrow: 1,
  },
  notificationItem: {
    flexDirection: 'row',
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(14),
    backgroundColor: '#fff',
    marginHorizontal: scale(16),
    marginTop: scale(8),
    borderRadius: scale(12),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#e8e8e8',
  },
  unreadNotification: {
    backgroundColor: '#f0f9ff',
    borderLeftWidth: 3,
    borderLeftColor: '#00b4d8',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: scale(12),
  },
  avatar: {
    width: scale(48),
    height: scale(48),
    borderRadius: scale(24),
    borderWidth: 1.5,
    borderColor: '#e0e0e0',
  },
  defaultAvatar: {
    width: scale(48),
    height: scale(48),
    borderRadius: scale(24),
    backgroundColor: '#e0f7fa',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#b3e5fc',
  },
  unreadDot: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#00b4d8',
    borderWidth: 2.5,
    borderColor: '#fff',
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  textContainer: {
    marginBottom: scale(8),
  },
  title: {
    fontSize: ms(16),
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 4,
    lineHeight: 22,
    letterSpacing: 0.2,
  },
  message: {
    fontSize: ms(14),
    color: '#666',
    lineHeight: 20,
  },
  attachmentsContainer: {
    flexDirection: 'row',
    marginBottom: scale(8),
  },
  attachmentWrapper: {
    marginRight: scale(8),
  },
  attachmentImage: {
    width: scale(50),
    height: scale(50),
    borderRadius: scale(10),
  },
  attachmentFile: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f9ff',
    paddingHorizontal: scale(8),
    paddingVertical: verticalScale(6),
    borderRadius: scale(8),
    maxWidth: scale(100),
    borderWidth: 1,
    borderColor: '#e0f7fa',
  },
  attachmentFileName: {
    fontSize: ms(11),
    color: '#666',
    marginLeft: 4,
    flex: 1,
  },
  moreAttachments: {
    width: scale(50),
    height: scale(50),
    borderRadius: scale(10),
    backgroundColor: '#e0f7fa',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#b3e5fc',
  },
  moreAttachmentsText: {
    fontSize: ms(11),
    color: '#00b4d8',
    fontWeight: '600',
  },
  time: {
    fontSize: ms(12),
    color: '#999',
    fontWeight: '400',
    marginTop: 2,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scale(32),
    paddingVertical: verticalScale(64),
  },
  emptyIcon: {
    width: scale(80),
    height: scale(80),
    borderRadius: scale(40),
    backgroundColor: '#e0f7fa',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: scale(16),
  },
  emptyText: {
    fontSize: ms(18),
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: ms(14),
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: scale(12),
    fontSize: ms(16),
    color: '#666',
  },
});

export default NotificationScreen; 