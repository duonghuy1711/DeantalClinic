import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  RefreshControl,
  Alert,
  ImageBackground,
} from 'react-native';
import { Platform } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { BookingInfo } from '../../types/booking';
import { ms, scale, verticalScale } from '../../utils/scale';
import { getBookings, updateBookingStatus, clearAllBookings } from '../../utils/bookingStorage';
import AsyncStorage from '@react-native-async-storage/async-storage';

const MyBookingScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [bookings, setBookings] = useState<BookingInfo[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    clearLegacyBookingsIfNeeded();
  }, []);

  const clearLegacyBookingsIfNeeded = async () => {
    const MIGRATION_KEY = '@booking_storage_cleared_v1';
    try {
      const migrated = await AsyncStorage.getItem(MIGRATION_KEY);
      if (!migrated) {
        await clearAllBookings();
        await AsyncStorage.setItem(MIGRATION_KEY, 'true');
        setBookings([]);
      }
    } catch (error) {
      console.log('Error clearing legacy bookings:', error);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      loadBookings();
    }, [])
  );

  const loadBookings = async () => {
    setLoading(true);
    try {
      const savedBookings = await getBookings();
      setBookings(savedBookings);
    } catch (error) {
      console.log('Error loading bookings:', error);
      Alert.alert('Lỗi', 'Không thể tải danh sách lịch hẹn');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBookings();
    setRefreshing(false);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatPromotionDate = (dateString?: string) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return null;
    }
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  // Status theo backend: 0=BOOKED, 1=PENDING, 2=COMPLETED, 3=CANCEL, 4=NOT_ARRIVED
  const getStatusColor = (status: string | number) => {
    // Convert status to number, handle cả string và number
    let statusNum: number;
    if (typeof status === 'string') {
      // Nếu là string, thử parse
      statusNum = parseInt(status, 10);
      // Nếu parse không được, thử check string values cũ
      if (isNaN(statusNum)) {
        if (status === 'pending') return '#90caf9';
        if (status === 'confirmed') return '#81c784';
        if (status === 'completed') return '#a0a0a0';
        if (status === 'cancelled') return '#e57373';
        return '#a0a0a0';
      }
    } else {
      statusNum = status;
    }
    
    switch (statusNum) {
      case 0: // BOOKED - "Đã đặt lịch"
        return '#90caf9';
      case 1: // PENDING - "Đang khám"
        return '#81c784';
      case 2: // COMPLETED - "Đã hoàn thành"
        return '#a0a0a0';
      case 3: // CANCEL - "Đã hủy"
        return '#e57373';
      case 4: // NOT_ARRIVED - "Không đến"
        return '#ff9800';
      default:
        console.warn('Unknown status:', status, 'type:', typeof status);
        return '#a0a0a0';
    }
  };

  const getStatusText = (status: string | number) => {
    // Convert status to number, handle cả string và number
    let statusNum: number;
    if (typeof status === 'string') {
      // Nếu là string, thử parse
      statusNum = parseInt(status, 10);
      // Nếu parse không được, thử check string values cũ
      if (isNaN(statusNum)) {
        if (status === 'pending') return 'Đã đặt lịch';
        if (status === 'confirmed') return 'Đang khám';
        if (status === 'completed') return 'Đã hoàn thành';
        if (status === 'cancelled') return 'Đã hủy';
        console.warn('Unknown status string:', status);
        return 'Không rõ';
      }
    } else {
      statusNum = status;
    }
    
    switch (statusNum) {
      case 0: // BOOKED
        return 'Đã đặt lịch';
      case 1: // PENDING
        return 'Đang khám';
      case 2: // COMPLETED
        return 'Đã hoàn thành';
      case 3: // CANCEL
        return 'Đã hủy';
      case 4: // NOT_ARRIVED
        return 'Không đến';
      default:
        console.warn('Unknown status number:', statusNum, 'original:', status);
        return 'Không rõ';
    }
  };

  const handleCancelBooking = async (id: string) => {
    Alert.alert('Xác nhận', 'Bạn có chắc muốn hủy lịch hẹn này?', [
      { text: 'Không', style: 'cancel' },
      {
        text: 'Hủy lịch',
        style: 'destructive',
        onPress: async () => {
          await updateBookingStatus(id, 3); // CANCEL - "Đã hủy"
          loadBookings();
        },
      },
    ]);
  };

  const getImageSource = (img: any) => {
    if (!img) return undefined as any;
    if (typeof img === 'string') {
      return { uri: img } as any;
    }
    // react-native local image is a number from require()
    return img as any;
  };

  const renderAttachedServices = (attached?: BookingInfo['service']['attachedServices']) => {
    if (!attached || attached.length === 0) {
      return null;
    }

    return (
      <View style={styles.attachedServicesBox}>
        <Text style={styles.attachedServicesTitle}>Dịch vụ đi kèm</Text>
        {attached.map((service, index) => (
          <View key={`${service.id}-${index}`} style={styles.attachedServiceRow}>
            <View style={styles.attachedDot} />
            <View style={styles.attachedInfo}>
              <Text style={styles.attachedName}>{service.name}</Text>
              <Text style={styles.attachedMeta}>
                {formatPrice(service.price || 0)} • {service.duration || 0} phút
              </Text>
            </View>
          </View>
        ))}
      </View>
    );
  };

  const renderPromotions = (promotions?: BookingInfo['service']['promotions']) => {
    if (!promotions || promotions.length === 0) {
      return null;
    }

    return (
      <View style={styles.promotionBox}>
        <View style={styles.promotionTitleRow}>
          <Ionicons name="gift-outline" size={14} color="#ff6b6b" />
          <Text style={styles.promotionTitle}>Khuyến mãi áp dụng</Text>
        </View>
        {promotions.map((promotion, index) => (
          <View
            key={promotion.id}
            style={[
              styles.promotionRow,
              index === 0 && styles.firstPromotionRow,
            ]}
          >
            <View style={styles.promotionHeader}>
              <Text style={styles.promotionName}>{promotion.name}</Text>
              {promotion.discountPercent ? (
                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>-{promotion.discountPercent}%</Text>
                </View>
              ) : null}
            </View>
            <View style={styles.promotionPriceRow}>
              {promotion.originalPrice ? (
                <Text style={styles.originalPriceText}>{formatPrice(promotion.originalPrice)}</Text>
              ) : null}
              {promotion.promotionPrice ? (
                <Text style={styles.promotionPriceText}>{formatPrice(promotion.promotionPrice)}</Text>
              ) : null}
            </View>
            {promotion.description ? (
              <Text style={styles.promotionDescription}>{promotion.description}</Text>
            ) : null}
            {promotion.startDate || promotion.endDate ? (
              <Text style={styles.promotionDuration}>
                {promotion.startDate ? `Từ ${formatPromotionDate(promotion.startDate)}` : ''}
                {promotion.startDate && promotion.endDate ? ' • ' : ''}
                {promotion.endDate ? `Đến ${formatPromotionDate(promotion.endDate)}` : ''}
              </Text>
            ) : null}
          </View>
        ))}
      </View>
    );
  };

  const renderBookingItem = ({ item }: { item: BookingInfo }) => {
    // Debug: log status để kiểm tra
    console.log('Booking item status:', item.status, 'type:', typeof item.status);
    
    return (
      <View style={styles.bookingCard}>
        <View style={styles.bookingHeader}>
          <View style={styles.serviceInfo}>
            <Image
              source={getImageSource(item.service.image)}
              style={styles.serviceImage}
            />
            <View style={styles.serviceDetails}>
              <Text style={styles.serviceName}>{item.service.name}</Text>
              <Text style={styles.serviceDescription}>{item.service.description}</Text>
              <Text style={styles.servicePrice}>{formatPrice(item.service.price)}</Text>
              {renderPromotions(item.service.promotions)}
              {renderAttachedServices(item.service.attachedServices)}
            </View>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
          </View>
        </View>

      <View style={styles.bookingDetails}>
        <View style={styles.doctorInfo}>
          <Image source={getImageSource(item.doctor.avatar)} style={styles.doctorAvatar} />
          <View style={styles.doctorDetails}>
            <Text style={styles.doctorName}>{item.doctor.name}</Text>
            <Text style={styles.doctorSpecialty}>{item.doctor.specialty}</Text>
          </View>
        </View>
        <View style={styles.dateTimeInfo}>
          <View style={styles.dateTimeItem}>
            <Ionicons name="calendar-outline" size={16} color="#666" />
            <Text style={styles.dateTimeText}>{formatDate(item.date)}</Text>
          </View>
          <View style={styles.dateTimeItem}>
            <Ionicons name="time-outline" size={16} color="#666" />
            <Text style={styles.dateTimeText}>{item.time}</Text>
          </View>
        </View>
      </View>

      {/* Hiển thị action buttons cho BOOKED(0) và PENDING(1) */}
      {(() => {
        const statusNum = typeof item.status === 'string' ? parseInt(item.status, 10) : item.status;
        return statusNum === 0 || statusNum === 1;
      })() && (
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => handleCancelBooking(item.id)}
            activeOpacity={0.8}
          >
            <Ionicons name="close-circle-outline" size={18} color="#dc3545" />
            <Text style={styles.cancelButtonText}>Hủy lịch</Text>
          </TouchableOpacity>
          <View style={{ flex: 1 }} />
        </View>
      )}
    </View>
    );
  };

  const renderEmptyState = (
    <View style={styles.emptyState}>
      <Ionicons name="calendar-outline" size={64} color="#ccc" />
      <Text style={styles.emptyStateTitle}>Chưa có lịch hẹn nào</Text>
      <Text style={styles.emptyStateText}>
        Hãy đặt lịch hẹn để được chăm sóc sức khỏe răng miệng tốt nhất
      </Text>
    </View>
  );

  return (
    <ImageBackground 
      source={require('../../../assets/image.png')} 
      style={{ flex: 1 }}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#00b4d8" translucent />
      
      {/* Header with Gradient */}
      <LinearGradient
        colors={['#00b4d8', '#0096c7']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.headerGradient,
          { paddingTop: (Platform.OS === 'android' ? insets.top : 0) + verticalScale(6) }
        ]}
      >
        <View style={styles.header}>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle} numberOfLines={2}>Lịch hẹn của tôi</Text>
            <Text style={styles.headerSubtitle} numberOfLines={1}>Quản lý lịch hẹn của bạn</Text>
          </View>
          <TouchableOpacity 
            style={styles.treatmentButton}
            onPress={() => (navigation as any).navigate('TreatmentPlanScreen')}
            activeOpacity={0.8}
          >
            <Ionicons name="medical-outline" size={18} color="#fff" />
            <Text style={styles.treatmentButtonText}>Kế hoạch điều trị</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {loading ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Đang tải...</Text>
        </View>
      ) : (
        <FlatList
          data={bookings}
          renderItem={renderBookingItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={renderEmptyState}
          showsVerticalScrollIndicator={false}
        />
      )}
      </SafeAreaView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  headerGradient: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    paddingHorizontal: scale(20),
    paddingVertical: Platform.OS === 'ios' ? verticalScale(12) : verticalScale(16),
  },
  headerTextContainer: {
    flex: 1,
    flexShrink: 1,
    paddingRight: scale(12),
  },
  headerTitle: {
    fontSize: ms(21),
    fontWeight: '800',
    color: '#fff',
    marginBottom: 2,
    letterSpacing: 0.3,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  headerSubtitle: {
    fontSize: ms(14),
    color: 'rgba(255,255,255,0.95)',
    fontWeight: '400',
    letterSpacing: 0.2,
  },
  treatmentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    marginTop: verticalScale(8),
    backgroundColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(8),
    borderRadius: scale(20),
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.5)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  treatmentButtonText: {
    fontSize: ms(13),
    color: '#fff',
    fontWeight: '700',
    marginLeft: 6,
    letterSpacing: 0.3,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: ms(16),
    color: '#666',
  },
  listContainer: {
    padding: scale(18),
  },
  bookingCard: {
    backgroundColor: '#fff',
    padding: scale(16),
    marginBottom: scale(12),
    borderRadius: scale(10),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#e8e8e8',
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  serviceInfo: {
    flexDirection: 'row',
    flex: 1,
    alignItems: 'flex-start',
  },
  serviceImage: {
    width: scale(56),
    height: scale(56),
    borderRadius: scale(10),
    marginRight: scale(10),
    backgroundColor: '#f5f5f5',
  },
  serviceDetails: {
    flex: 1,
  },
  serviceName: {
    fontSize: ms(16),
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  serviceDescription: {
    fontSize: ms(13),
    color: '#666',
    marginBottom: 4,
  },
  servicePrice: {
    fontSize: ms(16),
    fontWeight: '700',
    color: '#333',
    marginTop: 4,
  },
  attachedServicesBox: {
    marginTop: verticalScale(8),
    padding: scale(10),
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: '#e0e7ff',
    backgroundColor: '#f8faff',
  },
  attachedServicesTitle: {
    fontSize: ms(12),
    fontWeight: '600',
    color: '#4c6ef5',
    marginBottom: verticalScale(4),
  },
  attachedServiceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(4),
  },
  attachedDot: {
    width: scale(6),
    height: scale(6),
    borderRadius: scale(3),
    backgroundColor: '#4c6ef5',
    marginRight: scale(8),
  },
  attachedInfo: {
    flex: 1,
  },
  attachedName: {
    fontSize: ms(12.5),
    color: '#333',
    fontWeight: '600',
  },
  attachedMeta: {
    fontSize: ms(11.5),
    color: '#666',
    marginTop: 2,
  },
  promotionBox: {
    marginTop: verticalScale(8),
    padding: scale(10),
    borderRadius: scale(10),
    borderWidth: 1,
    borderColor: '#ffe3e3',
    backgroundColor: '#fff5f5',
  },
  promotionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(6),
  },
  promotionTitle: {
    marginLeft: 6,
    fontSize: ms(12),
    fontWeight: '700',
    color: '#ff6b6b',
  },
  promotionRow: {
    paddingVertical: verticalScale(6),
    borderTopWidth: 1,
    borderTopColor: '#ffe3e3',
  },
  firstPromotionRow: {
    borderTopWidth: 0,
    paddingTop: 0,
  },
  promotionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  promotionName: {
    fontSize: ms(12.5),
    fontWeight: '600',
    color: '#c92a2a',
    flex: 1,
    paddingRight: scale(10),
  },
  discountBadge: {
    paddingHorizontal: scale(8),
    paddingVertical: verticalScale(2),
    borderRadius: scale(10),
    backgroundColor: '#ff8787',
  },
  discountText: {
    color: '#fff',
    fontSize: ms(10.5),
    fontWeight: '700',
  },
  promotionPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(4),
  },
  originalPriceText: {
    fontSize: ms(11.5),
    color: '#94a3b8',
    textDecorationLine: 'line-through',
    marginRight: scale(8),
  },
  promotionPriceText: {
    fontSize: ms(13.5),
    fontWeight: '700',
    color: '#d9480f',
  },
  promotionDescription: {
    fontSize: ms(11.5),
    color: '#7c2d12',
    marginTop: verticalScale(3),
  },
  promotionDuration: {
    fontSize: ms(11),
    color: '#c2410c',
    marginTop: verticalScale(4),
  },
  statusBadge: {
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(5),
    borderRadius: scale(9),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 0.5 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
    elevation: 1,
  },
  statusText: {
    fontSize: ms(11),
    color: '#fff',
    fontWeight: '500',
  },
  bookingDetails: {
    marginBottom: 12,
  },
  doctorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  doctorAvatar: {
    width: scale(44),
    height: scale(44),
    borderRadius: scale(22),
    marginRight: scale(10),
    borderWidth: 1.5,
    borderColor: '#e0e0e0',
  },
  doctorDetails: {
    flex: 1,
  },
  doctorName: {
    fontSize: ms(14),
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  doctorSpecialty: {
    fontSize: ms(12),
    color: '#666',
  },
  dateTimeInfo: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginTop: 4,
  },
  dateTimeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: scale(16),
  },
  dateTimeText: {
    fontSize: ms(13),
    color: '#666',
    marginLeft: 6,
    fontWeight: '400',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: verticalScale(12),
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    marginTop: 8,
  },
  cancelButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(14),
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginRight: scale(8),
    backgroundColor: '#fff',
  },
  cancelButtonText: {
    color: '#e57373',
    fontSize: ms(13),
    fontWeight: '500',
    marginLeft: 6,
  },
  rescheduleButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(14),
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginLeft: scale(8),
    backgroundColor: '#fff',
  },
  rescheduleButtonText: {
    color: '#666',
    fontSize: ms(13),
    fontWeight: '500',
    marginLeft: 6,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scale(32),
    paddingVertical: verticalScale(64),
  },
  emptyStateTitle: {
    fontSize: ms(20),
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: ms(15),
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
});

export default MyBookingScreen;
