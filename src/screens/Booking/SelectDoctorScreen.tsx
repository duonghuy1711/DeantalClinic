import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  ActivityIndicator,
  Animated,
  Alert,
  Platform,
  TextInput,
  Modal,
  ImageBackground,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import doctorApi from '../../api/doctorApi';
import { Doctor, TimeSlot, DentalService, Branch } from '../../types/booking';
import { stripHtmlTags } from '../../utils/htmlUtils';

const SelectDoctorScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { service, branch } = route.params as { 
    service: DentalService; 
    branch: Branch; 
  };
  
  const [selectedDoctor, setSelectedDoctor] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [availableTimeSlots, setAvailableTimeSlots] = useState<TimeSlot[]>([]);
  const shimmer = useRef(new Animated.Value(0)).current;
  const [error, setError] = useState<string | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [datePickerDate, setDatePickerDate] = useState(new Date());
  const [calendarMonth, setCalendarMonth] = useState(new Date());

  const formatDateKey = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const parseDateKey = (dateKey: string) => {
    const [year, month, day] = dateKey.split('-').map(Number);
    return new Date(year, (month || 1) - 1, day || 1);
  };

  const generateCalendarMatrix = (monthDate: Date) => {
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    const firstWeekday = firstDayOfMonth.getDay(); // 0=Sunday
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const matrix: (Date | null)[][] = [];
    let currentDay = 1 - firstWeekday;

    for (let row = 0; row < 6; row++) {
      const week: (Date | null)[] = [];
      for (let col = 0; col < 7; col++) {
        const cellDate = new Date(year, month, currentDay);
        if (currentDay < 1 || currentDay > daysInMonth) {
          week.push(null);
        } else {
          week.push(new Date(cellDate));
        }
        currentDay++;
      }
      matrix.push(week);
    }

    return matrix;
  };

  const isSameDay = (date1: Date, date2: Date) => {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  };

  const isDateBeforeToday = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const compareDate = new Date(date);
    compareDate.setHours(0, 0, 0, 0);
    return compareDate < today;
  };

  useEffect(() => {
    if (branch?.id) {
      fetchDoctors();
    }
  }, [branch]);

  useEffect(() => {
    if (loading) {
      shimmer.setValue(0);
      Animated.loop(
        Animated.timing(shimmer, { toValue: 1, duration: 1200, useNativeDriver: true })
      ).start();
    }
  }, [loading, shimmer]);

  const fetchDoctors = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await AsyncStorage.getItem('@access_token');
      if (!token) {
        setError('Bạn chưa đăng nhập');
        setDoctors([]);
        return;
      }
      
      console.log('Fetching doctors for branch:', branch.id);
      
      const res = await doctorApi.getAllByBranch(branch.id);
      console.log('Doctors API Response:', res?.data);
      
      // Sửa logic mapping - API trả về object thay vì array
      const responseData = res?.data?.data || res?.data;
      let apiDoctors = [];
      
      if (Array.isArray(responseData)) {
        // Nếu API trả về array
        apiDoctors = responseData;
      } else if (responseData && typeof responseData === 'object') {
        // Nếu API trả về object (như hiện tại), chuyển thành array
        apiDoctors = [responseData];
      }
      
      console.log('Processed doctors count:', apiDoctors.length);
      
      if (apiDoctors.length === 0) {
        setError('Không tìm thấy bác sĩ nào cho chi nhánh này');
        setDoctors([]);
        return;
      }
      
      // Map API data to our Doctor interface
      const mappedDoctors: Doctor[] = apiDoctors.map((doctor: any, index: number) => ({
        id: doctor.id?.toString() || (index + 1).toString(),
        name: doctor.full_name || doctor.name || 'Bác sĩ',
        specialty: doctor.specialty || doctor.specialization || 'Nha khoa tổng quát',
        experience: doctor.experience || doctor.yearsOfExperience || 5,
        rating: doctor.rating || doctor.averageRating || 4.5,
        avatar: getDoctorImage(index),
        branchId: branch.id,
        availableSlots: [], // Sẽ được load từ API khi chọn ngày
      }));
      
      console.log('Mapped doctors:', mappedDoctors);
      setDoctors(mappedDoctors);
    } catch (e: any) {
      console.log('Error fetching doctors:', e);
      const status = e?.response?.status;
      if (status === 401 || status === 403) {
        setError('Phiên đăng nhập hết hạn hoặc không hợp lệ. Vui lòng đăng nhập lại.');
      } else {
        setError(e?.response?.data?.message || 'Không tải được danh sách bác sĩ');
      }
    } finally {
      setLoading(false);
    }
  };

  const getDoctorImage = (index: number) => {
    const images = [
      require('../../assets/images/doctor1.png'),
      require('../../assets/images/doctor2.png'),
      require('../../assets/images/doctor3.png'),
      require('../../assets/images/doctor4.png'),
      require('../../assets/images/doctor5.png'),
    ];
    return images[index % images.length];
  };

  // Lấy lịch ca khám từ API
  const fetchShiftSchedule = async (doctorId: string, date: string) => {
    setLoadingSlots(true);
    setAvailableTimeSlots([]);
    try {
      // Đảm bảo format date đúng YYYY-MM-DD
      const dateStr = date.includes('T') ? date.split('T')[0] : date;
      
      console.log('Fetching shift schedule for doctor:', doctorId, 'date:', dateStr);
      const res = await doctorApi.getAllShiftSchedule(doctorId, dateStr);
      console.log('Shift schedule API Response:', JSON.stringify(res?.data, null, 2));
      
      // Parse response - API có thể trả về nhiều format khác nhau
      let responseData = res?.data;
      
      // Thử các cách parse khác nhau
      if (responseData?.data) {
        responseData = responseData.data;
      }
      
      // Map response to TimeSlot format
      let slots: TimeSlot[] = [];
      
      if (Array.isArray(responseData)) {
        // Nếu API trả về array
        slots = responseData
          .map((slot: any, index: number) => {
            // Thử nhiều cách lấy time
            const time = slot.time || 
                        slot.shift_time || 
                        slot.appointment_time || 
                        slot.start_time ||
                        slot.time_slot ||
                        '';
            
            // Thử nhiều cách check available
            const isAvailable = slot.available !== false && 
                               slot.is_available !== false && 
                               slot.isAvailable !== false &&
                               slot.status !== 'booked' &&
                               slot.status !== 'BOOKED' &&
                               slot.is_booked !== true;
            
            // Format time chỉ lấy HH:mm
            const formattedTime = time ? (time.includes(':') && time.split(':').length === 3 
              ? `${time.split(':')[0]}:${time.split(':')[1]}` 
              : time) : '';
            
            return {
              id: slot.id?.toString() || `${doctorId}-${dateStr}-${index}`,
              date: dateStr,
              time: formattedTime,
              isAvailable: isAvailable && formattedTime !== '',
            };
          })
          .filter((slot: TimeSlot) => slot.time && slot.isAvailable);
      } else if (responseData && typeof responseData === 'object') {
        // Nếu API trả về object
        Object.keys(responseData).forEach((key, index) => {
          const slot = responseData[key];
          if (slot && typeof slot === 'object') {
            const time = slot.time || 
                        slot.shift_time || 
                        slot.appointment_time || 
                        slot.start_time ||
                        key;
            
            const isAvailable = slot.available !== false && 
                               slot.is_available !== false && 
                               slot.isAvailable !== false &&
                               slot.status !== 'booked' &&
                               slot.status !== 'BOOKED';
            
            if (time && isAvailable) {
              // Format time chỉ lấy HH:mm
              const formattedTime = time ? (time.includes(':') && time.split(':').length === 3 
                ? `${time.split(':')[0]}:${time.split(':')[1]}` 
                : time) : '';
              
              if (formattedTime) {
                slots.push({
                  id: slot.id?.toString() || `${doctorId}-${dateStr}-${index}`,
                  date: dateStr,
                  time: formattedTime,
                  isAvailable: true,
                });
              }
            }
          } else if (typeof slot === 'string' && /^\d{2}:\d{2}/.test(slot)) {
            // Nếu value là string time trực tiếp, format chỉ lấy HH:mm
            const formattedTime = slot.includes(':') && slot.split(':').length === 3 
              ? `${slot.split(':')[0]}:${slot.split(':')[1]}` 
              : slot;
            slots.push({
              id: `${doctorId}-${dateStr}-${index}`,
              date: dateStr,
              time: formattedTime,
              isAvailable: true,
            });
          }
        });
      }
      
      // Sắp xếp theo thời gian
      slots.sort((a, b) => a.time.localeCompare(b.time));
      
      console.log('Mapped time slots:', slots);
      setAvailableTimeSlots(slots);
      
      if (slots.length === 0) {
        console.warn('No available time slots found for this date');
      }
    } catch (e: any) {
      console.log('Error fetching shift schedule:', e);
      const errorMsg = e?.response?.data?.message || 'Không thể tải lịch ca khám. Vui lòng thử lại.';
      Alert.alert('Lỗi', errorMsg);
      setAvailableTimeSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  };

  const handleDoctorSelect = (doctorId: string) => {
    setSelectedDoctor(doctorId);
    setSelectedDate(null);
    setSelectedTime(null);
    setAvailableTimeSlots([]);
    console.log('Selected doctor:', doctorId);
  };

  const handleDateSelect = (dateKey: string) => {
    setSelectedDate(dateKey);
    setSelectedTime(null);
    setDatePickerDate(parseDateKey(dateKey));
    // useEffect sẽ tự động gọi API khi selectedDate thay đổi
  };

  const openDatePicker = () => {
    const baseDate = selectedDate ? parseDateKey(selectedDate) : new Date();
    setCalendarMonth(baseDate);
    setDatePickerDate(baseDate);
    setShowDatePicker(true);
  };

  const handleDatePickerChange = (event: any, selectedDate?: Date) => {
    console.log('Date picker change:', event.type, selectedDate);
    
    if (Platform.OS === 'android') {
      if (event.type === 'set' && selectedDate) {
        setDatePickerDate(selectedDate);
        const dateStr = formatDateKey(selectedDate);
        handleDateSelect(dateStr);
        setShowDatePicker(false);
      } else if (event.type === 'dismissed') {
        setShowDatePicker(false);
      }
    } else {
      // iOS: chỉ cập nhật state, không đóng picker (đợi user nhấn Chọn)
      if (selectedDate) {
        setDatePickerDate(selectedDate);
      }
    }
  };

  const formatDisplayDate = (dateString: string | null): string => {
    if (!dateString) return '';
    const date = parseDateKey(dateString);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };
  
  // Khi chọn bác sĩ và đã có ngày, tự động load lịch từ API
  useEffect(() => {
    if (selectedDoctor && selectedDate) {
      fetchShiftSchedule(selectedDoctor, selectedDate);
    }
  }, [selectedDoctor, selectedDate]);

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
  };

  const handleContinue = () => {
    if (!selectedDoctor || !selectedDate || !selectedTime) {
      Alert.alert('Thông báo', 'Vui lòng chọn đầy đủ bác sĩ, ngày và giờ');
      return;
    }

    const selectedDoctorData = doctors.find(d => d.id === selectedDoctor);
    if (selectedDoctorData) {
      (navigation as any).navigate('ConfirmBooking', {
        service,
        doctor: selectedDoctorData,
        branch,
        date: selectedDate,
        time: selectedTime,
      });
    }
  };


  const getAvailableTimes = () => {
    return availableTimeSlots;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (date.toDateString() === today.toDateString()) {
      return 'Hôm nay';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Ngày mai';
    } else {
      return date.toLocaleDateString('vi-VN', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      });
    }
  };

  // Thêm function để lấy tên cơ sở dựa trên branch_id
  const getBranchName = (branchId: string) => {
    const branchNames: { [key: string]: string } = {
      '1': 'Cơ sở 1',
      '4': 'Cơ sở 2',
      '5': 'Cơ sở 3',
    };
    return branchNames[branchId] || `Cơ sở ${branchId}`;
  };

  const renderDoctorItem = ({ item }: { item: Doctor }) => (
    <TouchableOpacity
      style={[
        styles.doctorItem,
        selectedDoctor === item.id && styles.selectedDoctor,
      ]}
      onPress={() => handleDoctorSelect(item.id)}
    >
      <Image source={item.avatar} style={styles.doctorAvatar} />
      <View style={styles.doctorInfo}>
        <Text style={styles.doctorName}>{item.name}</Text>
        <Text style={styles.doctorSpecialty}>{item.specialty}</Text>
        <Text style={styles.doctorBranch}>{getBranchName(item.branchId || '')}</Text>
        <View style={styles.doctorDetails}>
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={16} color="#ffc107" />
            <Text style={styles.rating}>{item.rating}</Text>
          </View>
          <Text style={styles.experience}>{item.experience} năm kinh nghiệm</Text>
        </View>
      </View>
      {selectedDoctor === item.id && (
        <Ionicons name="checkmark-circle" size={24} color="#0066cc" />
      )}
    </TouchableOpacity>
  );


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

  // Xác định ca sáng, chiều hay tối dựa trên giờ
  const getShiftType = (time: string): 'morning' | 'afternoon' | 'evening' => {
    const formattedTime = formatTime(time);
    const hour = parseInt(formattedTime.split(':')[0], 10);
    if (hour < 12) {
      return 'morning'; // Ca sáng: 0:00 - 11:59
    } else if (hour < 18) {
      return 'afternoon'; // Ca chiều: 12:00 - 17:59
    } else {
      return 'evening'; // Ca tối: 18:00 - 23:59
    }
  };

  const renderTimeItem = (timeSlot: TimeSlot) => {
    const shiftType = getShiftType(timeSlot.time);
    const isSelected = selectedTime === timeSlot.time;
    const isAvailable = timeSlot.isAvailable;

    return (
      <TouchableOpacity
        key={timeSlot.id}
        style={[
          styles.timeItem,
          // Chỉ áp dụng màu ca nếu giờ khả dụng
          isAvailable && shiftType === 'morning' && styles.morningShift,
          isAvailable && shiftType === 'afternoon' && styles.afternoonShift,
          isAvailable && shiftType === 'evening' && styles.eveningShift,
          // Giờ không khả dụng sẽ có màu xám
          !isAvailable && styles.unavailableShift,
          isSelected && styles.selectedTime,
        ]}
        onPress={() => isAvailable && handleTimeSelect(timeSlot.time)}
        disabled={!isAvailable}
      >
        <Text style={[
          styles.timeText,
          // Chỉ áp dụng màu text ca nếu giờ khả dụng
          isAvailable && shiftType === 'morning' && styles.morningShiftText,
          isAvailable && shiftType === 'afternoon' && styles.afternoonShiftText,
          isAvailable && shiftType === 'evening' && styles.eveningShiftText,
          // Giờ không khả dụng sẽ có màu xám
          !isAvailable && styles.unavailableShiftText,
          isSelected && styles.selectedTimeText,
        ]}>
          {formatTime(timeSlot.time)}
        </Text>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <ImageBackground 
        source={require('../../../assets/image.png')} 
        style={{ flex: 1 }}
        resizeMode="cover"
      >
        <SafeAreaView style={styles.container}>
          <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <View style={{ margin: 16 }}>
          {[1,2,3].map((i) => (
            <View key={i} style={styles.skeletonDoctor}>
              <View style={styles.skeletonAvatar} />
              <View style={{ flex: 1 }}>
                <View style={styles.skeletonTitle} />
                <View style={[styles.skeletonLine, { width: '60%' }]} />
                <View style={[styles.skeletonLine, { width: '40%', marginBottom: 0 }]} />
              </View>
              <Animated.View
                style={[
                  styles.doctorShimmer,
                  { transform: [{ translateX: shimmer.interpolate({ inputRange: [0,1], outputRange: [-220, 220] }) }] },
                ]}
              />
            </View>
          ))}
        </View>
      </SafeAreaView>
      </ImageBackground>
    );
  }

  if (error) {
    return (
      <ImageBackground 
        source={require('../../../assets/image.png')} 
        style={{ flex: 1 }}
        resizeMode="cover"
      >
        <SafeAreaView style={styles.container}>
          <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={48} color="#ff6b6b" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchDoctors}>
            <Text style={styles.retryButtonText}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
      </ImageBackground>
    );
  }

  const availableTimes = getAvailableTimes(); // Lấy từ API (availableTimeSlots)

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
        <Text style={styles.headerTitle}>Chọn bác sĩ & thời gian</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* Service Info */}
        <View style={styles.serviceInfo}>
          <Image source={service.image} style={styles.serviceImage} />
          <View style={styles.serviceDetails}>
            <Text style={styles.serviceName}>{service.name}</Text>
            <Text style={styles.serviceDescription}>{stripHtmlTags(service.description || '')}</Text>
          </View>
        </View>

        {/* Doctors List */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Chọn bác sĩ</Text>
          <FlatList
            data={doctors}
            renderItem={renderDoctorItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
          />
        </View>

        {/* Date Selection */}
        {selectedDoctor && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Chọn ngày</Text>
            <TouchableOpacity 
              style={styles.dateInputContainer}
              onPress={() => {
                console.log('Date input pressed, showing picker');
                openDatePicker();
              }}
              activeOpacity={0.7}
            >
              <TextInput
                style={styles.dateInput}
                value={formatDisplayDate(selectedDate)}
                placeholder="Chọn ngày khám"
                placeholderTextColor="#999"
                editable={false}
                pointerEvents="none"
              />
              <TouchableOpacity 
                onPress={() => {
                  console.log('Calendar icon pressed, showing picker');
                  openDatePicker();
                }}
                activeOpacity={0.7}
              >
                <Ionicons name="calendar-outline" size={20} color="#666" style={styles.dateInputIcon} />
              </TouchableOpacity>
            </TouchableOpacity>
            
            {/* Modal chứa Date Picker */}
            <Modal
              visible={showDatePicker}
              transparent={true}
              animationType="slide"
              onRequestClose={() => setShowDatePicker(false)}
            >
              <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>Chọn ngày khám</Text>
                    <TouchableOpacity 
                      onPress={() => setShowDatePicker(false)}
                      style={styles.modalCloseButton}
                    >
                      <Ionicons name="close" size={24} color="#333" />
                    </TouchableOpacity>
                  </View>
                  
                  <View style={styles.datePickerContainer}>
                  <View style={styles.calendarHeader}>
                    <TouchableOpacity
                      style={styles.monthNavButton}
                      onPress={() => {
                        const prevMonth = new Date(calendarMonth);
                        prevMonth.setMonth(prevMonth.getMonth() - 1);
                        setCalendarMonth(prevMonth);
                      }}
                    >
                      <Ionicons name="chevron-back" size={20} color="#111" />
                    </TouchableOpacity>
                    <Text style={styles.calendarMonthText}>
                      {`Tháng ${calendarMonth.getMonth() + 1} ${calendarMonth.getFullYear()}`}
                    </Text>
                    <TouchableOpacity
                      style={styles.monthNavButton}
                      onPress={() => {
                        const nextMonth = new Date(calendarMonth);
                        nextMonth.setMonth(nextMonth.getMonth() + 1);
                        setCalendarMonth(nextMonth);
                      }}
                    >
                      <Ionicons name="chevron-forward" size={20} color="#111" />
                    </TouchableOpacity>
                  </View>
                  <View style={styles.weekDaysRow}>
                    {['CN','T2','T3','T4','T5','T6','T7'].map((day) => (
                      <Text key={day} style={styles.weekDayText}>{day}</Text>
                    ))}
                  </View>
                  <View style={styles.calendarMatrix}>
                    {generateCalendarMatrix(calendarMonth).map((week, rowIdx) => (
                      <View key={`week-${rowIdx}`} style={styles.calendarWeekRow}>
                        {week.map((cell, colIdx) => {
                          if (!cell) {
                            return <View key={`empty-${rowIdx}-${colIdx}`} style={styles.calendarCell} />;
                          }
                          const cellDateStr = formatDateKey(cell);
                          const isSelected = selectedDate === cellDateStr;
                          const isToday = isSameDay(cell, new Date());
                          const isPast = isDateBeforeToday(cell);

                          return (
                            <TouchableOpacity
                              key={cellDateStr}
                              style={[
                                styles.calendarCell,
                                isSelected && styles.calendarCellSelected,
                                isToday && !isSelected && styles.calendarCellToday,
                                isPast && styles.calendarCellDisabled,
                              ]}
                              disabled={isPast}
                              onPress={() => handleDateSelect(cellDateStr)}
                            >
                              <Text
                                style={[
                                  styles.calendarCellText,
                                  isSelected && styles.calendarCellTextSelected,
                                  isPast && styles.calendarCellTextDisabled,
                                ]}
                              >
                                {cell.getDate()}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    ))}
                  </View>
                  </View>
                  
                  <View style={styles.modalActions}>
                    <TouchableOpacity 
                      style={[styles.modalButton, styles.modalButtonCancel]}
                      onPress={() => setShowDatePicker(false)}
                    >
                      <Text style={styles.modalButtonCancelText}>Hủy</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={[styles.modalButton, styles.modalButtonConfirm]}
                      onPress={() => {
                        if (!selectedDate) {
                          const dateStr = formatDateKey(datePickerDate);
                          handleDateSelect(dateStr);
                        }
                        setShowDatePicker(false);
                      }}
                    >
                      <Text style={styles.modalButtonConfirmText}>Chọn</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </Modal>
          </View>
        )}

        {/* Time Selection */}
        {selectedDoctor && selectedDate && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Chọn giờ</Text>
            
            {/* Legend */}
            <View style={styles.legendContainer}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, styles.morningDot]} />
                <Text style={styles.legendText}>Ca sáng</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, styles.afternoonDot]} />
                <Text style={styles.legendText}>Ca chiều</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, styles.eveningDot]} />
                <Text style={styles.legendText}>Ca tối</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, styles.unavailableDot]} />
                <Text style={styles.legendText}>Không khả dụng</Text>
              </View>
            </View>

            {loadingSlots ? (
              <View style={styles.loadingSlotsContainer}>
                <ActivityIndicator size="small" color="#0066cc" />
                <Text style={styles.loadingSlotsText}>Đang tải ca khám...</Text>
              </View>
            ) : availableTimes.length > 0 ? (
              <View style={styles.timesContainer}>
                {availableTimes.map(renderTimeItem)}
              </View>
            ) : (
              <View style={styles.noSlotsContainer}>
                <Text style={styles.noSlotsText}>Không có ca khám trống trong ngày này</Text>
              </View>
            )}
            
            <Text style={styles.timeNote}>
              Các giờ khám có sẵn dựa trên lịch ca của bác sĩ. Giờ khám đã được đặt sẽ bị vô hiệu hóa.
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Continue Button */}
      <View style={styles.bottomContainer}>
        <TouchableOpacity
          style={[
            styles.continueButton,
            (!selectedDoctor || !selectedDate || !selectedTime) && styles.disabledButton,
          ]}
          onPress={handleContinue}
          disabled={!selectedDoctor || !selectedDate || !selectedTime}
        >
          <Text style={styles.continueButtonText}>Tiếp tục</Text>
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
  serviceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    margin: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  serviceImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 16,
  },
  serviceDetails: {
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
  },
  section: {
    margin: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  doctorItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  selectedDoctor: {
    borderWidth: 2,
    borderColor: '#0066cc',
  },
  doctorAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 16,
  },
  doctorInfo: {
    flex: 1,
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
    marginBottom: 8,
  },
  doctorBranch: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  doctorDetails: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  rating: {
    fontSize: 14,
    color: '#333',
    marginLeft: 4,
  },
  experience: {
    fontSize: 14,
    color: '#666',
  },
  dateInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginTop: 8,
  },
  dateInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    padding: 0,
  },
  dateInputIcon: {
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 20,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  modalCloseButton: {
    padding: 4,
  },
  datePickerContainer: {
    padding: 16,
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  monthNavButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f1f5f9',
  },
  calendarMonthText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
  },
  weekDaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  weekDayText: {
    flex: 1,
    textAlign: 'center',
    color: '#94a3b8',
    fontSize: 13,
    fontWeight: '600',
  },
  calendarMatrix: {
    borderTopWidth: 1,
    borderColor: '#f1f5f9',
    paddingTop: 12,
  },
  calendarWeekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  calendarCell: {
    flex: 1,
    marginHorizontal: 4,
    aspectRatio: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  calendarCellSelected: {
    backgroundColor: '#0066cc',
    borderColor: '#0066cc',
    shadowColor: '#0066cc',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  calendarCellToday: {
    borderColor: '#adc8ff',
    backgroundColor: '#f0f4ff',
  },
  calendarCellDisabled: {
    backgroundColor: '#f8fafc',
    borderColor: '#e2e8f0',
  },
  calendarCellText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
  },
  calendarCellTextSelected: {
    color: '#fff',
  },
  calendarCellTextDisabled: {
    color: '#cbd5f5',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalButtonCancel: {
    backgroundColor: '#f0f0f0',
  },
  modalButtonConfirm: {
    backgroundColor: '#0066cc',
  },
  modalButtonCancelText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
  },
  modalButtonConfirmText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
  timesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  timeItem: {
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
    alignItems: 'center',
    justifyContent: 'center',
    width: '31%',
  },
  morningShift: {
    backgroundColor: '#d4edda',
    borderColor: '#28a745',
  },
  afternoonShift: {
    backgroundColor: '#cce5ff',
    borderColor: '#0066cc',
  },
  eveningShift: {
    backgroundColor: '#fff3cd',
    borderColor: '#ffc107',
  },
  unavailableShift: {
    backgroundColor: '#e9ecef',
    borderColor: '#adb5bd',
    opacity: 0.7,
  },
  selectedTime: {
    backgroundColor: '#0066cc',
    borderColor: '#0066cc',
    borderWidth: 2,
  },
  timeText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  morningShiftText: {
    color: '#155724',
  },
  afternoonShiftText: {
    color: '#004085',
  },
  eveningShiftText: {
    color: '#856404',
  },
  unavailableShiftText: {
    color: '#6c757d',
    textDecorationLine: 'line-through',
  },
  selectedTimeText: {
    color: '#fff',
    fontWeight: '600',
  },
  legendContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
    paddingVertical: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 4,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 6,
  },
  morningDot: {
    backgroundColor: '#28a745',
  },
  afternoonDot: {
    backgroundColor: '#0066cc',
  },
  eveningDot: {
    backgroundColor: '#ffc107',
  },
  unavailableDot: {
    backgroundColor: '#6c757d',
  },
  legendText: {
    fontSize: 12,
    color: '#666',
  },
  timeNote: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
    marginTop: 8,
    lineHeight: 16,
  },
  bottomContainer: {
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
  },
  continueButton: {
    backgroundColor: '#0066cc',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  skeletonDoctor: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f2f3f5',
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  skeletonAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#e6e8eb',
    marginRight: 16,
  },
  skeletonTitle: {
    height: 16,
    backgroundColor: '#e6e8eb',
    borderRadius: 8,
    marginBottom: 8,
    width: '70%',
  },
  skeletonLine: {
    height: 12,
    backgroundColor: '#e6e8eb',
    borderRadius: 8,
    marginBottom: 8,
    width: '90%',
  },
  doctorShimmer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 140,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f8f9fa',
  },
  errorText: {
    textAlign: 'center',
    color: '#ff6b6b',
    fontSize: 16,
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#0066cc',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingSlotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  loadingSlotsText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#666',
  },
  noSlotsContainer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  noSlotsText: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
  },
});

export default SelectDoctorScreen;
