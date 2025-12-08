import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ProfileInputField from '../../components/ProfileInputField';
import InputComponent from '../../components/InputComponent';
import ModalChangePassword from '../../modal/ModalChangePassword';
import { useSafeAreaInsets, SafeAreaView } from 'react-native-safe-area-context';
import { ms, scale, verticalScale } from '../../utils/scale';

const MyProfileScreen = ({ navigation, setIsLoggedIn }: any) => {
  const insets = useSafeAreaInsets();
  const [isEditing, setIsEditing] = useState(false);
  const [userInfo, setUserInfo] = useState({
    fullName: '',
    email: '',
    language: 'Tiếng Việt',
    birth_date: '',
    description: '',
    gender: '',
    address: '',
    phone: '',
    emergency_contact: '',
    insurance_number: '',
    created_date: '',
  });

  const [tempUserInfo, setTempUserInfo] = useState(userInfo);

  // Inline change password states
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [changing, setChanging] = useState(false);

  useEffect(() => {
    loadUserInfo();
  }, []);

  const convertIsoToDisplay = (date: string): string => {
    if (!date) return '';
    const match = date.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!match) return date;
    const [, year, month, day] = match;
    return `${day}/${month}/${year}`;
  };

  const convertDisplayToIso = (date: string): string | null => {
    if (!date) return '';
    const match = date.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!match) return null;
    const [, dayStr, monthStr, yearStr] = match;
    const day = parseInt(dayStr, 10);
    const month = parseInt(monthStr, 10);
    const year = parseInt(yearStr, 10);

    const jsDate = new Date(year, month - 1, day);
    if (
      jsDate.getFullYear() !== year ||
      jsDate.getMonth() !== month - 1 ||
      jsDate.getDate() !== day
    ) {
      return null;
    }

    return `${yearStr}-${monthStr}-${dayStr}`;
  };

  const loadUserInfo = async () => {
    try {
      // Lấy thông tin từ dữ liệu đăng nhập có sẵn
      const storedFullName = await AsyncStorage.getItem('@user_full_name');
      const storedEmail = await AsyncStorage.getItem('@user_email');
      const storedLanguage = await AsyncStorage.getItem('@user_language');

      const storedBirthDate = await AsyncStorage.getItem('@user_birth_date');
      const storedDescription = await AsyncStorage.getItem('@user_description');
      const storedGender = await AsyncStorage.getItem('@user_gender');
      const storedAddress = await AsyncStorage.getItem('@user_address');
      const storedPhone = await AsyncStorage.getItem('@user_phone');
      const storedEmergency = await AsyncStorage.getItem('@user_emergency_contact');
      const storedInsurance = await AsyncStorage.getItem('@user_insurance_number');
      const storedCreated = await AsyncStorage.getItem('@user_created_date');

      const userData = {
        fullName: storedFullName || '',
        email: storedEmail || '',
        language: storedLanguage || 'Tiếng Việt',
        birth_date: convertIsoToDisplay(storedBirthDate || ''),
        description: storedDescription || '',
        gender: storedGender || '',
        address: storedAddress || '',
        phone: storedPhone || '',
        emergency_contact: storedEmergency || '',
        insurance_number: storedInsurance || '',
        created_date: storedCreated || '',
      };

      setUserInfo(userData);
      setTempUserInfo(userData);
    } catch (error) {
      console.log('Lỗi khi load thông tin user:', error);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
    setTempUserInfo(userInfo);
  };

  const validatePhone = (phone: string) => {
    const digitsOnly = phone.replace(/[^0-9]/g, '');
    return digitsOnly.length >= 9 && digitsOnly.length <= 15;
  };

  const validateDate = (date: string) => {
    if (!date) return true; // optional
    const display = /^\d{2}\/\d{2}\/\d{4}$/;
    if (!display.test(date)) return false;
    return convertDisplayToIso(date) !== null;
  };

  const handleSave = async () => {
    try {
      // Validate
      if (tempUserInfo.phone && !validatePhone(tempUserInfo.phone)) {
        Alert.alert('Lỗi', 'Số điện thoại không hợp lệ (9-15 chữ số)');
        return;
      }
      if (!validateDate(tempUserInfo.birth_date)) {
        Alert.alert('Lỗi', 'Ngày sinh không hợp lệ. Định dạng: DD/MM/YYYY');
        return;
      }

      const birthDateForStorage = convertDisplayToIso(tempUserInfo.birth_date);
      if (tempUserInfo.birth_date && !birthDateForStorage) {
        Alert.alert('Lỗi', 'Ngày sinh không hợp lệ. Định dạng: DD/MM/YYYY');
        return;
      }

      // Lưu thông tin vào local
      await AsyncStorage.setItem('@user_full_name', tempUserInfo.fullName);
      await AsyncStorage.setItem('@user_language', tempUserInfo.language);

      await AsyncStorage.setItem('@user_birth_date', birthDateForStorage || '');
      await AsyncStorage.setItem('@user_description', tempUserInfo.description || '');
      await AsyncStorage.setItem('@user_gender', tempUserInfo.gender || '');
      await AsyncStorage.setItem('@user_address', tempUserInfo.address || '');
      await AsyncStorage.setItem('@user_phone', tempUserInfo.phone || '');
      await AsyncStorage.setItem('@user_emergency_contact', tempUserInfo.emergency_contact || '');
      await AsyncStorage.setItem('@user_insurance_number', tempUserInfo.insurance_number || '');

      // created_date chỉ hiển thị, nếu chưa có thì set lần đầu
      const existedCreated = await AsyncStorage.getItem('@user_created_date');
      if (!existedCreated) {
        const now = new Date();
        const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
        await AsyncStorage.setItem('@user_created_date', iso);
      }

      setUserInfo({
        ...userInfo,
        fullName: tempUserInfo.fullName,
        language: tempUserInfo.language,
        birth_date: tempUserInfo.birth_date,
        description: tempUserInfo.description,
        gender: tempUserInfo.gender,
        address: tempUserInfo.address,
        phone: tempUserInfo.phone,
        emergency_contact: tempUserInfo.emergency_contact,
        insurance_number: tempUserInfo.insurance_number,
        created_date: (await AsyncStorage.getItem('@user_created_date')) || userInfo.created_date,
      });
      setIsEditing(false);
      Alert.alert('Thành công', 'Thông tin đã được cập nhật');
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể cập nhật thông tin');
    }
  };

  const handleCancel = () => {
    setTempUserInfo(userInfo);
    setIsEditing(false);
  };

  const toggleChangePassword = () => {
    setShowChangePassword((prev) => !prev);
  };

  const validatePassword = (password: string) => {
    const hasLength = password.length >= 8 && password.length <= 25;
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    return {
      hasLength,
      complex: hasUppercase && hasLowercase && hasNumber && hasSpecial,
      isValid: hasLength && hasUppercase && hasLowercase && hasNumber && hasSpecial,
    };
  };

  const pwdCheck = validatePassword(newPassword);

  const handleChangePassword = async () => {
    if (!currentPassword.trim() || !newPassword.trim() || !confirmPassword.trim()) {
      Alert.alert('Lỗi', 'Vui lòng điền đầy đủ thông tin');
      return;
    }
    if (!pwdCheck.isValid) {
      Alert.alert('Lỗi', 'Mật khẩu mới không đáp ứng yêu cầu bảo mật');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Lỗi', 'Mật khẩu mới và xác nhận mật khẩu không khớp');
      return;
    }

    try {
      setChanging(true);
      // TODO: call change password API when available
      Alert.alert('Thành công', 'Mật khẩu đã được thay đổi');
      // reset form
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);
      setShowChangePassword(false);
    } catch (e) {
      Alert.alert('Lỗi', 'Không thể thay đổi mật khẩu');
    } finally {
      setChanging(false);
    }
  };

  const GenderSelector = ({ value, onChange, disabled }: { value: string; onChange: (v: string) => void; disabled?: boolean }) => {
    const options = [
      { key: 'NAM', label: 'Nam' },
      { key: 'NU', label: 'Nữ' },
      { key: 'KHAC', label: 'Khác' },
    ];
    return (
      <View style={styles.genderRow}>
        {options.map((opt) => (
          <TouchableOpacity
            key={opt.key}
            style={[styles.genderChip, value === opt.key && styles.genderChipActive, disabled && styles.genderChipDisabled]}
            disabled={!!disabled}
            onPress={() => onChange(opt.key)}
          >
            <Text style={[styles.genderChipText, value === opt.key && styles.genderChipTextActive]}>{opt.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={[
          styles.header,
          { paddingTop: Platform.OS === 'ios' ? 12 : verticalScale(16) }
        ]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Hồ sơ của tôi</Text>
          <View style={styles.headerSpacer} />
        </View>

      {/* Thông tin tài khoản */}
      <View style={styles.accountSection}>
        <View style={styles.accountHeader}>
          <Text style={styles.accountTitle}>Thông tin tài khoản</Text>
          <Text style={styles.accountSubtitle}>
            Thay đổi thông tin cài đặt tài khoản của bạn
          </Text>
        </View>
        
        <View style={styles.buttonContainer}>
          {!isEditing ? (
            <TouchableOpacity style={styles.editButton} onPress={handleEdit}>
              <Ionicons name="pencil" size={16} color="#007AFF" />
              <Text style={styles.editButtonText}>Chỉnh sửa</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.actionButtons}>
              <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.saveButtonText}>Lưu</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>

      {/* Thông tin cá nhân */}
      <View style={styles.personalSection}>
        <View style={styles.infoCard}>
          <ProfileInputField
            label="Họ và tên"
            value={isEditing ? tempUserInfo.fullName : userInfo.fullName}
            onChangeText={(text: string) => setTempUserInfo({...tempUserInfo, fullName: text})}
            editable={isEditing}
            icon="person-outline"
            placeholder="Nhập họ và tên"
          />
          
          <ProfileInputField
            label="Địa chỉ Email"
            value={userInfo.email}
            onChangeText={() => {}}
            editable={false}
            icon="mail-outline"
            placeholder="Email không thể thay đổi"
          />

          <ProfileInputField
            label="Ngày sinh"
            value={isEditing ? tempUserInfo.birth_date : userInfo.birth_date}
            onChangeText={(text: string) => setTempUserInfo({ ...tempUserInfo, birth_date: text })}
            editable={isEditing}
            icon="calendar-outline"
            placeholder="DD/MM/YYYY"
          />

          <View style={styles.genderContainer}>
            <Text style={styles.genderLabel}>Giới tính</Text>
            <View style={styles.genderWrapper}>
              <GenderSelector
                value={isEditing ? tempUserInfo.gender : userInfo.gender}
                onChange={(v) => setTempUserInfo({ ...tempUserInfo, gender: v })}
                disabled={!isEditing}
              />
            </View>
          </View>

          <ProfileInputField
            label="Địa chỉ"
            value={isEditing ? tempUserInfo.address : userInfo.address}
            onChangeText={(text: string) => setTempUserInfo({ ...tempUserInfo, address: text })}
            editable={isEditing}
            icon="home-outline"
            placeholder="Nhập địa chỉ"
          />

          <ProfileInputField
            label="Số điện thoại"
            value={isEditing ? tempUserInfo.phone : userInfo.phone}
            onChangeText={(text: string) => setTempUserInfo({ ...tempUserInfo, phone: text })}
            editable={isEditing}
            icon="call-outline"
            placeholder="Nhập số điện thoại"
          />

          <ProfileInputField
            label="Liên hệ khẩn cấp"
            value={isEditing ? tempUserInfo.emergency_contact : userInfo.emergency_contact}
            onChangeText={(text: string) => setTempUserInfo({ ...tempUserInfo, emergency_contact: text })}
            editable={isEditing}
            icon="alert-circle-outline"
            placeholder="Nhập số liên hệ khẩn cấp"
          />

          <ProfileInputField
            label="Số bảo hiểm"
            value={isEditing ? tempUserInfo.insurance_number : userInfo.insurance_number}
            onChangeText={(text: string) => setTempUserInfo({ ...tempUserInfo, insurance_number: text })}
            editable={isEditing}
            icon="shield-checkmark-outline"
            placeholder="Nhập số bảo hiểm"
          />

          <ProfileInputField
            label="Mô tả"
            value={isEditing ? tempUserInfo.description : userInfo.description}
            onChangeText={(text: string) => setTempUserInfo({ ...tempUserInfo, description: text })}
            editable={isEditing}
            icon="document-text-outline"
            placeholder="Giới thiệu ngắn..."
          />

          <ProfileInputField
            label="Ngày tạo"
            value={userInfo.created_date}
            onChangeText={() => {}}
            editable={false}
            icon="time-outline"
            placeholder="--"
          />
          
          {/* Thay đổi mật khẩu */}
          <View style={styles.passwordSection}>
            <Text style={styles.passwordLabel}>Bảo mật</Text>
            <TouchableOpacity 
              style={styles.changePasswordButton}
              onPress={() => setShowChangePassword(true)}
            >
              <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.passwordIcon} />
              <Text style={styles.passwordText}>Thay đổi mật khẩu</Text>
              <Ionicons name={'chevron-forward'} size={18} color="#999" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Bottom spacing */}
      <View style={[styles.bottomSpacing, { height: insets.bottom + 40 }]} />

      {/* Change Password Modal */}
      <ModalChangePassword
        visible={showChangePassword}
        onClose={() => setShowChangePassword(false)}
      />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Platform.OS === 'ios' ? 20 : 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Platform.OS === 'ios' ? 16 : scale(20),
    paddingBottom: Platform.OS === 'ios' ? 12 : verticalScale(16),
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E7',
  },
  backButton: {
    padding: Platform.OS === 'ios' ? 4 : scale(4),
  },
  headerTitle: {
    fontSize: Platform.OS === 'ios' ? 18 : ms(18),
    fontWeight: '600',
    color: '#000',
  },
  headerSpacer: {
    width: Platform.OS === 'ios' ? 32 : scale(32),
  },
  accountSection: {
    paddingHorizontal: Platform.OS === 'ios' ? 16 : scale(20),
    paddingTop: Platform.OS === 'ios' ? 24 : verticalScale(32),
    paddingBottom: Platform.OS === 'ios' ? 20 : verticalScale(24),
    backgroundColor: '#fff',
    marginBottom: Platform.OS === 'ios' ? 8 : scale(8),
  },
  accountHeader: {
    alignItems: 'center',
    marginBottom: Platform.OS === 'ios' ? 20 : verticalScale(24),
  },
  accountTitle: {
    fontSize: Platform.OS === 'ios' ? 20 : ms(20),
    fontWeight: '700',
    color: '#000',
    marginBottom: Platform.OS === 'ios' ? 8 : scale(8),
    textAlign: 'center',
  },
  accountSubtitle: {
    fontSize: Platform.OS === 'ios' ? 14 : ms(14),
    color: '#666',
    lineHeight: Platform.OS === 'ios' ? 20 : 20,
    textAlign: 'center',
    paddingHorizontal: Platform.OS === 'ios' ? 20 : scale(20),
  },
  buttonContainer: {
    alignItems: 'center',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F8FF',
    paddingHorizontal: Platform.OS === 'ios' ? 18 : scale(20),
    paddingVertical: Platform.OS === 'ios' ? 10 : verticalScale(12),
    borderRadius: Platform.OS === 'ios' ? 12 : scale(12),
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  editButtonText: {
    color: '#007AFF',
    fontSize: Platform.OS === 'ios' ? 16 : ms(16),
    fontWeight: '600',
    marginLeft: Platform.OS === 'ios' ? 6 : scale(6),
  },
  actionButtons: {
    flexDirection: 'row',
    gap: Platform.OS === 'ios' ? 12 : scale(12),
  },
  cancelButton: {
    paddingHorizontal: Platform.OS === 'ios' ? 18 : scale(20),
    paddingVertical: Platform.OS === 'ios' ? 10 : verticalScale(12),
    borderRadius: Platform.OS === 'ios' ? 12 : scale(12),
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#fff',
  },
  cancelButtonText: {
    color: '#6B7280',
    fontSize: Platform.OS === 'ios' ? 16 : ms(16),
    fontWeight: '500',
  },
  saveButton: {
    paddingHorizontal: Platform.OS === 'ios' ? 18 : scale(20),
    paddingVertical: Platform.OS === 'ios' ? 10 : verticalScale(12),
    borderRadius: Platform.OS === 'ios' ? 12 : scale(12),
    backgroundColor: '#007AFF',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: Platform.OS === 'ios' ? 16 : ms(16),
    fontWeight: '600',
  },
  personalSection: {
    paddingHorizontal: Platform.OS === 'ios' ? 16 : scale(20),
    paddingBottom: Platform.OS === 'ios' ? 20 : verticalScale(24),
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: Platform.OS === 'ios' ? 16 : scale(16),
    padding: Platform.OS === 'ios' ? 20 : scale(24),
    borderWidth: 1,
    borderColor: '#E5E5E7',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: Platform.OS === 'ios' ? 1 : 2,
    },
    shadowOpacity: Platform.OS === 'ios' ? 0.04 : 0.05,
    shadowRadius: Platform.OS === 'ios' ? 6 : 8,
    elevation: Platform.OS === 'android' ? 2 : 0,
  },
  genderContainer: {
    marginBottom: Platform.OS === 'ios' ? 20 : verticalScale(24),
  },
  genderLabel: {
    fontSize: Platform.OS === 'ios' ? 14 : ms(14),
    fontWeight: '500',
    color: '#000',
    marginBottom: Platform.OS === 'ios' ? 8 : scale(8),
  },
  genderWrapper: {
    backgroundColor: '#F8F9FA',
    borderRadius: Platform.OS === 'ios' ? 8 : scale(8),
    borderWidth: 1,
    borderColor: '#E5E5E7',
    paddingHorizontal: Platform.OS === 'ios' ? 12 : scale(12),
    paddingVertical: Platform.OS === 'ios' ? 8 : verticalScale(8),
  },
  passwordSection: {
    marginTop: Platform.OS === 'ios' ? 8 : scale(8),
    paddingTop: Platform.OS === 'ios' ? 20 : verticalScale(20),
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  passwordLabel: {
    fontSize: Platform.OS === 'ios' ? 14 : ms(14),
    fontWeight: '500',
    color: '#000',
    marginBottom: Platform.OS === 'ios' ? 12 : scale(12),
  },
  changePasswordButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: Platform.OS === 'ios' ? 12 : scale(12),
    borderWidth: 1,
    borderColor: '#E5E5E7',
    paddingHorizontal: Platform.OS === 'ios' ? 16 : scale(16),
    paddingVertical: Platform.OS === 'ios' ? 14 : verticalScale(16),
  },
  passwordIcon: {
    marginRight: Platform.OS === 'ios' ? 12 : scale(12),
  },
  passwordText: {
    flex: 1,
    fontSize: Platform.OS === 'ios' ? 16 : ms(16),
    color: '#000',
  },
  changePasswordForm: {
    marginTop: 16,
  },
  cpInputGroup: {
    marginBottom: 16,
  },
  cpLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#000',
    marginBottom: 8,
  },
  requirements: {
    marginTop: 4,
    marginBottom: 16,
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  requirementText: {
    fontSize: 12,
    color: '#999',
    marginLeft: 8,
    flex: 1,
  },
  requirementTextValid: {
    color: '#4CAF50',
  },
  cpActions: {
    flexDirection: 'row',
    gap: 12,
  },
  bottomSpacing: {
    height: Platform.OS === 'ios' ? 40 : verticalScale(40),
  },
  genderRow: {
    flexDirection: 'row',
    gap: Platform.OS === 'ios' ? 8 : scale(8),
  },
  genderChip: {
    paddingHorizontal: Platform.OS === 'ios' ? 12 : scale(12),
    paddingVertical: Platform.OS === 'ios' ? 8 : verticalScale(8),
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: Platform.OS === 'ios' ? 16 : scale(16),
    backgroundColor: '#fff',
  },
  genderChipActive: {
    backgroundColor: '#E6F0FF',
    borderColor: '#3B82F6',
  },
  genderChipDisabled: {
    opacity: 0.6,
  },
  genderChipText: {
    fontSize: Platform.OS === 'ios' ? 14 : ms(14),
    color: '#374151',
  },
  genderChipTextActive: {
    fontSize: Platform.OS === 'ios' ? 14 : ms(14),
    color: '#1D4ED8',
    fontWeight: '600',
  },
});

export default MyProfileScreen; 