import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Platform,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NotificationItem } from '../api/notificationApi';
import { ms, scale, verticalScale } from '../utils/scale';

const stripHtml = (html: string) => html.replace(/<[^>]*>/g, '').trim();

const NotificationDetailScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const route = useRoute<any>();
  const notification = route.params?.notification as NotificationItem | undefined;

  if (!notification) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Không tìm thấy thông báo.</Text>
          <TouchableOpacity style={styles.backLink} onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={18} color="#0077b6" />
            <Text style={styles.backLinkText}>Quay lại</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const cleanMessage = stripHtml(notification.message || '');

  const renderAttachment = (attachment: NotificationItem['attachments'][number]) => {
    if (attachment.attachment_type.startsWith('image/')) {
      return (
        <Image
          key={attachment.id}
          source={{ uri: attachment.main_key_url }}
          style={styles.attachmentImage}
          resizeMode="cover"
        />
      );
    }

    return (
      <View key={attachment.id} style={styles.attachmentFile}>
        <Ionicons name="document-text-outline" size={18} color="#0077b6" />
        <Text style={styles.attachmentFileName} numberOfLines={1}>
          {attachment.file_name || 'Tệp đính kèm'}
        </Text>
      </View>
    );
  };

  const formattedDate = notification.sent_date
    ? new Date(notification.sent_date).toLocaleString('vi-VN')
    : '';

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" translucent={Platform.OS === 'android'} />
      <View
        style={[
          styles.header,
          { paddingTop: (Platform.OS === 'android' ? insets.top : 0) + verticalScale(6) },
        ]}
      >
        <TouchableOpacity style={styles.headerButton} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={22} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chi tiết thông báo</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Text style={styles.title}>{notification.title}</Text>
          {!!formattedDate && (
            <View style={styles.metaRow}>
              <View style={styles.metaBadge}>
                <Ionicons name="time-outline" size={13} color="#0f172a" />
                <Text style={styles.metaText}>{formattedDate}</Text>
              </View>
            </View>
          )}

          <View style={styles.messageBlock}>
            <View style={styles.messageHeader}>
              <Ionicons name="document-text-outline" size={18} color="#0f172a" />
              <Text style={styles.messageHeaderText}>Nội dung chi tiết</Text>
            </View>
            <Text style={styles.message}>{cleanMessage || 'Không có nội dung chi tiết.'}</Text>
          </View>

          {notification.attachments && notification.attachments.length > 0 && (
            <View style={styles.attachmentSection}>
              <Text style={styles.sectionTitle}>Tài liệu đính kèm</Text>
              <Text style={styles.sectionSubtitle}>
                {notification.attachments.length} tệp đi kèm
              </Text>
              <View style={styles.attachmentList}>
                {notification.attachments.map(renderAttachment)}
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: scale(16),
    paddingBottom: verticalScale(10),
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  headerButton: {
    padding: scale(4),
  },
  headerTitle: {
    fontSize: ms(18),
    fontWeight: '700',
    color: '#1f2937',
  },
  headerPlaceholder: {
    width: scale(24),
  },
  content: {
    padding: scale(16),
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: scale(20),
    padding: scale(18),
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 14,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#eef2ff',
    gap: verticalScale(14),
  },
  title: {
    fontSize: ms(18),
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: verticalScale(4),
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(10),
  },
  metaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: scale(14),
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(4),
    backgroundColor: '#eef2ff',
    borderWidth: 1,
    borderColor: '#c7d2fe',
  },
  metaText: {
    fontSize: ms(12),
    fontWeight: '600',
    color: '#0f172a',
    marginLeft: 4,
  },
  messageBlock: {
    backgroundColor: '#f8fafc',
    borderRadius: scale(16),
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: scale(14),
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(8),
  },
  messageHeaderText: {
    fontSize: ms(14),
    fontWeight: '700',
    color: '#0f172a',
    marginLeft: 6,
  },
  message: {
    fontSize: ms(14),
    lineHeight: 22,
    color: '#0f172a',
  },
  attachmentSection: {
    marginTop: verticalScale(16),
  },
  sectionTitle: {
    fontSize: ms(15),
    fontWeight: '700',
    color: '#0f172a',
  },
  sectionSubtitle: {
    fontSize: ms(12),
    color: '#475569',
    marginBottom: verticalScale(10),
  },
  attachmentList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(10),
  },
  attachmentImage: {
    width: scale(120),
    height: scale(120),
    borderRadius: scale(14),
    borderWidth: 1,
    borderColor: '#e0e7ff',
  },
  attachmentFile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: '#c7d2fe',
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(8),
    backgroundColor: '#eef2ff',
    maxWidth: scale(180),
  },
  attachmentFileName: {
    fontSize: ms(12.5),
    color: '#1e1b4b',
    flex: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: scale(24),
  },
  emptyText: {
    fontSize: ms(15),
    color: '#475569',
    marginBottom: verticalScale(12),
  },
  backLink: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backLinkText: {
    color: '#0077b6',
    fontSize: ms(14),
    fontWeight: '600',
  },
});

export default NotificationDetailScreen;

