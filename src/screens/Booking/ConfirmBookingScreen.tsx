import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Alert,
  ImageBackground,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Doctor, DentalService, BookingInfo, Branch } from '../../types/booking';
import { saveBooking } from '../../utils/bookingStorage';
import { showBookingSuccessNotification } from '../../notifications/notificationService';
import appointmentApi from '../../api/appointmentApi';

// Function để decode JWT token
const decodeJWT = (token: string) => {
  try {
    const tokenParts = token.split('.');
    if (tokenParts.length === 3) {
      const base64 = tokenParts[1];
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    }
  } catch (error) {
    console.log('Error decoding JWT:', error);
  }
  return null;
};

const ConfirmBookingScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { service, doctor, branch, date, time } = route.params as {
    service: DentalService;
    doctor: Doctor;
    branch: Branch;
    date: string;
    time: string;
  };

  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);

  useEffect(() => {
    loadUserId();
  }, []);

  const resetBookingFlow = React.useCallback(() => {
    try {
      (navigation as any).reset({
        index: 0,
        routes: [{ name: 'SelectService' }],
      });
    } catch (error) {
      console.warn('Failed to reset booking stack:', error);
      (navigation as any).navigate('SelectService');
    }
  }, [navigation]);

  // Chỉ load user_id để gửi lên API, không cần các thông tin khác
  const loadUserId = async () => {
    try {
      // Thử lấy từ AsyncStorage trước
      let storedUserId = await AsyncStorage.getItem('@user_id');
      
      if (storedUserId) {
        setUserId(parseInt(storedUserId, 10));
        return;
      }
      
      // Nếu không có trong AsyncStorage, decode từ JWT token
      const token = await AsyncStorage.getItem('@access_token');
      if (token) {
        const payload = decodeJWT(token);
        if (payload) {
          console.log('JWT payload:', payload);
          const jwtId = payload.id || payload.user_id || payload.userId || null;
          if (jwtId) {
            const userIdNum = typeof jwtId === 'number' ? jwtId : parseInt(jwtId.toString(), 10);
            setUserId(userIdNum);
            // Lưu lại vào AsyncStorage để lần sau không cần decode lại
            await AsyncStorage.setItem('@user_id', userIdNum.toString());
            console.log('Loaded user_id from JWT:', userIdNum);
          }
        }
      }
    } catch (error) {
      console.log('Error loading user id:', error);
    }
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
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  // Format time chỉ lấy giờ:phút (HH:mm), bỏ giây nếu có
  const formatTime = (time: string): string => {
    if (!time) return '';
    // Nếu có format HH:mm:ss, chỉ lấy HH:mm
    if (time.includes(':') && time.split(':').length === 3) {
      const parts = time.split(':');
      return `${parts[0]}:${parts[1]}`;
    }
    // Nếu đã là HH:mm thì giữ nguyên
    return time;
  };

  // Không cần validate nữa vì thông tin đã có từ đăng ký

  const handleConfirmBooking = async () => {
    setLoading(true);
    
    try {
      // Format date chỉ lấy YYYY-MM-DD (không có time)
      const dateStr = date.includes('T') ? date.split('T')[0] : date;
      
      // Parse time từ "HH:mm" - giữ nguyên format string
      const [hours, minutes] = time.split(':');
      
      // Format appointment_date - tạo ISO string từ date và time
      const appointmentDateISO = new Date(`${dateStr}T${time}:00`).toISOString();
      
      // Format appointment_time thành string "HH:mm"
      const appointmentTimeStr = `${hours.padStart(2, '0')}:${minutes.padStart(2, '0')}`;
      
      // Prepare API request theo đúng format backend yêu cầu
      const appointmentData: any = {
        patient_id: null, // Backend sẽ tự lấy từ JWT token
        branch_id: parseInt(branch.id, 10),
        doctor_id: parseInt(doctor.id, 10),
        appointment_date: appointmentDateISO,
        service_ids: [parseInt(service.id, 10)],
        type: 1,
        appointment_time: appointmentTimeStr,
        notes: notes && notes.trim() ? notes.trim() : '',
      };

      const response = await appointmentApi.create(appointmentData);

      // Lấy thông tin user để lưu vào local storage (nếu cần)
      const storedFullName = await AsyncStorage.getItem('@user_full_name') || '';
      const storedEmail = await AsyncStorage.getItem('@user_email') || '';
      const storedPhone = await AsyncStorage.getItem('@user_phone') || '';

      // Create booking object for local storage
      const newBooking: BookingInfo = {
        id: response?.data?.data?.id?.toString() || Date.now().toString(),
        userId: userId ? userId.toString() : undefined,
        service,
        doctor,
        branch,
        date: date,
        time: time,
        patientName: storedFullName,
        patientPhone: storedPhone,
        patientEmail: storedEmail,
        notes: notes,
        status: 0, // BOOKED - "Đã đặt lịch"
        createdAt: new Date().toISOString(),
      };

      console.log('[ConfirmBookingScreen] Booking created:', {
        id: newBooking.id,
        service: newBooking.service?.name,
        price: newBooking.service?.price,
        hasPromotions: !!newBooking.service?.promotions?.length,
        promotions: newBooking.service?.promotions,
        attachedServices: newBooking.service?.attachedServices,
      });

      // Save booking to local storage
      await saveBooking(newBooking);

      // Show local notification
      await showBookingSuccessNotification({
        bookingId: newBooking.id,
        serviceName: newBooking.service.name,
        doctorName: newBooking.doctor.name,
        date: newBooking.date,
        time: newBooking.time,
      });
      
      Alert.alert(
        'Đặt lịch thành công!',
        'Lịch hẹn của bạn đã được ghi nhận. Chúng tôi sẽ xác nhận và gửi thông tin chi tiết qua email.',
        [
          {
            text: 'Về trang chủ',
            onPress: () => {
              resetBookingFlow();
              // Navigate back to home tab using parent navigator
              const parentNavigation = navigation.getParent();
              if (parentNavigation) {
                parentNavigation.navigate('Home');
              } else {
                (navigation as any).navigate('SelectService');
              }
            },
          },
        ]
      );
    } catch (error: any) {
      console.log('Error creating appointment:', error);
      
      let errorMessage = 'Có lỗi xảy ra khi đặt lịch. Vui lòng thử lại.';
      
      if (!error?.response && error?.request) {
        errorMessage = 'Không thể kết nối đến server. Vui lòng kiểm tra kết nối mạng.';
      } else if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      Alert.alert('Lỗi', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground 
      source={require('../../../assets/image.png')} 
      style={{ flex: 1 }}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Xác nhận đặt lịch</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* Booking Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Thông tin lịch hẹn</Text>
          
          {/* Service Info */}
          <View style={styles.summaryItem}>
            <Image source={service.image} style={styles.serviceImage} />
            <View style={styles.summaryInfo}>
              <Text style={styles.serviceName}>{service.name}</Text>
              <Text style={styles.serviceDescription}>{service.description}</Text>
              <Text style={styles.servicePrice}>{formatPrice(service.price)}</Text>
            </View>
          </View>

          {/* Doctor Info */}
          <View style={styles.summaryItem}>
            <Image source={doctor.avatar} style={styles.doctorAvatar} />
            <View style={styles.summaryInfo}>
              <Text style={styles.doctorName}>{doctor.name}</Text>
              <Text style={styles.doctorSpecialty}>{doctor.specialty}</Text>
              <View style={styles.ratingContainer}>
                <Ionicons name="star" size={16} color="#ffc107" />
                <Text style={styles.rating}>{doctor.rating}</Text>
              </View>
            </View>
          </View>

          {/* Date & Time */}
          <View style={styles.dateTimeContainer}>
            <View style={styles.dateTimeItem}>
              <View style={styles.dateTimeIconContainer}>
                <Ionicons name="calendar-outline" size={20} color="#0066cc" />
              </View>
              <Text style={styles.dateTimeText}>{formatDate(date)}</Text>
            </View>
            <View style={styles.dateTimeItem}>
              <View style={styles.dateTimeIconContainer}>
                <Ionicons name="time-outline" size={20} color="#0066cc" />
              </View>
              <Text style={styles.dateTimeText}>{formatTime(time)}</Text>
            </View>
          </View>
        </View>

        {/* Notes Section */}
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Ghi chú</Text>
          
          <View style={styles.inputGroup}>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              value={notes}
              onChangeText={setNotes}
              placeholder="Nhập ghi chú nếu có (tùy chọn)"
              placeholderTextColor="#999"
              multiline
              numberOfLines={4}
            />
          </View>
        </View>

        {/* Terms and Conditions */}
        <View style={styles.termsCard}>
          <Text style={styles.termsTitle}>Điều khoản và điều kiện</Text>
          <Text style={styles.termsText}>
            • Bạn có thể hủy lịch hẹn trước 24 giờ mà không bị phí{'\n'}
            • Vui lòng đến đúng giờ hẹn{'\n'}
            • Mang theo CMND/CCCD khi đến khám{'\n'}
            • Thông tin cá nhân sẽ được bảo mật tuyệt đối
          </Text>
        </View>
      </ScrollView>

      {/* Confirm Button */}
      <View style={styles.bottomContainer}>
        <TouchableOpacity
          style={[styles.confirmButton, loading && styles.disabledButton]}
          onPress={handleConfirmBooking}
          disabled={loading}
        >
          {loading ? (
            <Text style={styles.confirmButtonText}>Đang xử lý...</Text>
          ) : (
            <Text style={styles.confirmButtonText}>Xác nhận đặt lịch</Text>
          )}
        </TouchableOpacity>
      </View>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  content: {
    flex: 1,
  },
  summaryCard: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  serviceImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginRight: 12,
  },
  doctorAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  summaryInfo: {
    flex: 1,
  },
  serviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  serviceDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  servicePrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0066cc',
  },
  doctorName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  doctorSpecialty: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    fontSize: 14,
    color: '#333',
    marginLeft: 4,
  },
  dateTimeContainer: {
    flexDirection: 'column',
    paddingTop: 16,
    paddingHorizontal: 8,
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
    marginTop: 8,
  },
  dateTimeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    marginBottom: 4,
  },
  dateTimeIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#e6f2ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  dateTimeText: {
    fontSize: 15,
    color: '#333',
    fontWeight: '500',
    flex: 1,
    lineHeight: 20,
  },
  formCard: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#fff',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  termsCard: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  termsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  termsText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  bottomContainer: {
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
  },
  confirmButton: {
    backgroundColor: '#0066cc',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ConfirmBookingScreen;
