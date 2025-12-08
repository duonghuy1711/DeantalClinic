import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ActivityIndicator, 
  ScrollView, 
  Image, 
  SafeAreaView, 
  StatusBar, 
  Platform,
  ImageBackground,
  TouchableOpacity,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { BookingInfo } from '../../types/booking';
import { getBookings } from '../../utils/bookingStorage';
import { ms, scale, verticalScale } from '../../utils/scale';
import LinearGradient from 'react-native-linear-gradient';

const BookingNotificationScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { bookingId } = (route.params as any) || {};
  const [booking, setBooking] = useState<BookingInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const bookings = await getBookings();
        const found = bookings.find(b => b.id === bookingId) || null;
        setBooking(found);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [bookingId]);

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('vi-VN', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  const getStatusInfo = (status: string | number) => {
    const statusNum = typeof status === 'string' ? parseInt(status, 10) : status;
    switch (statusNum) {
      case 0:
        return { text: 'Đã đặt lịch', color: '#90caf9', bgColor: '#e3f2fd' };
      case 1:
        return { text: 'Đang khám', color: '#81c784', bgColor: '#e8f5e9' };
      case 2:
        return { text: 'Đã hoàn thành', color: '#a0a0a0', bgColor: '#f5f5f5' };
      case 3:
        return { text: 'Đã hủy', color: '#e57373', bgColor: '#ffebee' };
      case 4:
        return { text: 'Không đến', color: '#ff9800', bgColor: '#fff3e0' };
      default:
        return { text: 'Không rõ', color: '#a0a0a0', bgColor: '#f5f5f5' };
    }
  };

  const getImageSource = (img: any) => {
    if (!img) return require('../../assets/images/Dentalcheckup.png');
    if (typeof img === 'string') {
      return { uri: img } as any;
    }
    return img as any;
  };

  if (loading) {
    return (
      <ImageBackground 
        source={require('../../../assets/image.png')} 
        style={{ flex: 1 }}
        resizeMode="cover"
      >
        <SafeAreaView style={styles.container}>
          <StatusBar barStyle="dark-content" backgroundColor="#fff" translucent={Platform.OS === 'android'} />
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#00b4d8" />
            <Text style={styles.loadingText}>Đang tải...</Text>
          </View>
        </SafeAreaView>
      </ImageBackground>
    );
  }

  if (!booking) {
    return (
      <ImageBackground 
        source={require('../../../assets/image.png')} 
        style={{ flex: 1 }}
        resizeMode="cover"
      >
        <SafeAreaView style={styles.container}>
          <StatusBar barStyle="dark-content" backgroundColor="#fff" translucent={Platform.OS === 'android'} />
          <View style={styles.center}>
            <Ionicons name="alert-circle-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>Không tìm thấy lịch hẹn</Text>
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.backButtonText}>Quay lại</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </ImageBackground>
    );
  }

  const statusInfo = getStatusInfo(booking.status);

  return (
    <ImageBackground 
      source={require('../../../assets/image.png')} 
      style={{ flex: 1 }}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#00b4d8" translucent={Platform.OS === 'android'} />
        
        {/* Header */}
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
            <TouchableOpacity 
              style={styles.backButtonHeader}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Chi tiết lịch hẹn</Text>
            <View style={styles.headerPlaceholder} />
          </View>
        </LinearGradient>

        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Status Badge */}
          <View style={styles.statusContainer}>
            <View style={[styles.statusBadge, { backgroundColor: statusInfo.bgColor }]}>
              <View style={[styles.statusDot, { backgroundColor: statusInfo.color }]} />
              <Text style={[styles.statusText, { color: statusInfo.color }]}>
                {statusInfo.text}
              </Text>
            </View>
          </View>

          {/* Service Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.iconContainer}>
                <Ionicons name="medical-outline" size={24} color="#00b4d8" />
              </View>
              <Text style={styles.cardTitle}>Dịch vụ</Text>
            </View>
            <View style={styles.serviceInfo}>
              <Image 
                source={getImageSource(booking.service.image)} 
                style={styles.serviceImage}
              />
              <View style={styles.serviceDetails}>
                <Text style={styles.serviceName}>{booking.service.name}</Text>
                <Text style={styles.serviceDescription} numberOfLines={2}>
                  {booking.service.description}
                </Text>
                <Text style={styles.servicePrice}>{formatPrice(booking.service.price)}</Text>
              </View>
            </View>
          </View>

          {/* Doctor Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.iconContainer}>
                <Ionicons name="person-outline" size={24} color="#00b4d8" />
              </View>
              <Text style={styles.cardTitle}>Bác sĩ</Text>
            </View>
            <View style={styles.doctorInfo}>
              <Image 
                source={getImageSource(booking.doctor.avatar)} 
                style={styles.doctorAvatar}
              />
              <View style={styles.doctorDetails}>
                <Text style={styles.doctorName}>{booking.doctor.name}</Text>
                <Text style={styles.doctorSpecialty}>{booking.doctor.specialty}</Text>
                <View style={styles.ratingContainer}>
                  <Ionicons name="star" size={16} color="#ffc107" />
                  <Text style={styles.rating}>{booking.doctor.rating}</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Appointment Details Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.iconContainer}>
                <Ionicons name="calendar-outline" size={24} color="#00b4d8" />
              </View>
              <Text style={styles.cardTitle}>Thông tin lịch hẹn</Text>
            </View>
            
            <View style={styles.detailRow}>
              <View style={styles.detailIcon}>
                <Ionicons name="calendar" size={20} color="#00b4d8" />
              </View>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Ngày</Text>
                <Text style={styles.detailValue}>{formatDate(booking.date)}</Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <View style={styles.detailIcon}>
                <Ionicons name="time-outline" size={20} color="#00b4d8" />
              </View>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Giờ</Text>
                <Text style={styles.detailValue}>{booking.time}</Text>
              </View>
            </View>
          </View>

          {/* Patient Info Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.iconContainer}>
                <Ionicons name="person-circle-outline" size={24} color="#00b4d8" />
              </View>
              <Text style={styles.cardTitle}>Thông tin bệnh nhân</Text>
            </View>
            
            <View style={styles.detailRow}>
              <View style={styles.detailIcon}>
                <Ionicons name="person" size={20} color="#00b4d8" />
              </View>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Họ tên</Text>
                <Text style={styles.detailValue}>{booking.patientName || 'Chưa cập nhật'}</Text>
              </View>
            </View>

            {booking.patientPhone && (
              <View style={styles.detailRow}>
                <View style={styles.detailIcon}>
                  <Ionicons name="call-outline" size={20} color="#00b4d8" />
                </View>
                <View style={styles.detailContent}>
                  <Text style={styles.detailLabel}>Điện thoại</Text>
                  <Text style={styles.detailValue}>{booking.patientPhone}</Text>
                </View>
              </View>
            )}

            {booking.patientEmail && (
              <View style={styles.detailRow}>
                <View style={styles.detailIcon}>
                  <Ionicons name="mail-outline" size={20} color="#00b4d8" />
                </View>
                <View style={styles.detailContent}>
                  <Text style={styles.detailLabel}>Email</Text>
                  <Text style={styles.detailValue}>{booking.patientEmail}</Text>
                </View>
              </View>
            )}
          </View>

          {/* Notes Card */}
          {booking.notes && (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.iconContainer}>
                  <Ionicons name="document-text-outline" size={24} color="#00b4d8" />
                </View>
                <Text style={styles.cardTitle}>Ghi chú</Text>
              </View>
              <Text style={styles.notesText}>{booking.notes}</Text>
            </View>
          )}
        </ScrollView>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(12),
  },
  backButtonHeader: {
    padding: scale(4),
  },
  headerTitle: {
    fontSize: ms(20),
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.3,
  },
  headerPlaceholder: {
    width: scale(32),
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: scale(16),
    paddingBottom: verticalScale(32),
  },
  statusContainer: {
    marginBottom: verticalScale(16),
    alignItems: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(10),
    borderRadius: scale(20),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusDot: {
    width: scale(10),
    height: scale(10),
    borderRadius: scale(5),
    marginRight: scale(8),
  },
  statusText: {
    fontSize: ms(15),
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: scale(16),
    padding: scale(16),
    marginBottom: scale(16),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(16),
  },
  iconContainer: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    backgroundColor: '#e0f7fa',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(12),
  },
  cardTitle: {
    fontSize: ms(18),
    fontWeight: '700',
    color: '#1a1a1a',
    letterSpacing: 0.3,
  },
  serviceInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  serviceImage: {
    width: scale(80),
    height: scale(80),
    borderRadius: scale(12),
    marginRight: scale(12),
    backgroundColor: '#f5f5f5',
  },
  serviceDetails: {
    flex: 1,
  },
  serviceName: {
    fontSize: ms(17),
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: verticalScale(6),
    letterSpacing: 0.2,
  },
  serviceDescription: {
    fontSize: ms(14),
    color: '#666',
    marginBottom: verticalScale(8),
    lineHeight: 20,
  },
  servicePrice: {
    fontSize: ms(18),
    fontWeight: '700',
    color: '#00b4d8',
    letterSpacing: 0.3,
  },
  doctorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  doctorAvatar: {
    width: scale(64),
    height: scale(64),
    borderRadius: scale(32),
    marginRight: scale(12),
    borderWidth: 2,
    borderColor: '#e0f7fa',
  },
  doctorDetails: {
    flex: 1,
  },
  doctorName: {
    fontSize: ms(17),
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: verticalScale(4),
    letterSpacing: 0.2,
  },
  doctorSpecialty: {
    fontSize: ms(14),
    color: '#666',
    marginBottom: verticalScale(6),
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    fontSize: ms(14),
    color: '#333',
    marginLeft: scale(4),
    fontWeight: '600',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: verticalScale(16),
    paddingBottom: verticalScale(16),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  detailIcon: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    backgroundColor: '#e0f7fa',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(12),
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: ms(13),
    color: '#999',
    marginBottom: verticalScale(4),
    fontWeight: '500',
  },
  detailValue: {
    fontSize: ms(16),
    color: '#1a1a1a',
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  notesText: {
    fontSize: ms(15),
    color: '#333',
    lineHeight: 22,
    letterSpacing: 0.2,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: scale(32),
  },
  loadingText: {
    marginTop: verticalScale(16),
    fontSize: ms(16),
    color: '#666',
  },
  emptyText: {
    fontSize: ms(18),
    color: '#666',
    marginTop: verticalScale(16),
    marginBottom: verticalScale(24),
    textAlign: 'center',
  },
  backButton: {
    backgroundColor: '#00b4d8',
    paddingHorizontal: scale(24),
    paddingVertical: verticalScale(12),
    borderRadius: scale(12),
  },
  backButtonText: {
    color: '#fff',
    fontSize: ms(16),
    fontWeight: '600',
  },
});

export default BookingNotificationScreen; 