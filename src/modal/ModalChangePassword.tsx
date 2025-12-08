import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import InputComponent from '../components/InputComponent';
import authApi from '../api/authApi';

interface ModalChangePasswordProps {
  visible: boolean;
  onClose: () => void;
}

const ModalChangePassword: React.FC<ModalChangePasswordProps> = ({
  visible,
  onClose,
}) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [flowStep, setFlowStep] = useState<'change' | 'otp'>('change');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [otpLoading, setOtpLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const otpInputRefs = useRef<Array<TextInput | null>>([]);

  const validatePassword = (password: string) => {
    const hasLength = password.length >= 8 && password.length <= 25;
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    
    return {
      hasLength,
      hasUppercase,
      hasLowercase,
      hasNumber,
      hasSpecial,
      isValid: hasLength && hasUppercase && hasLowercase && hasNumber && hasSpecial
    };
  };

  const passwordValidation = validatePassword(newPassword);

  const handleChangePassword = async () => {
    if (!currentPassword.trim() || !newPassword.trim() || !confirmPassword.trim()) {
      Alert.alert('Lỗi', 'Vui lòng điền đầy đủ thông tin');
      return;
    }

    if (!passwordValidation.isValid) {
      Alert.alert('Lỗi', 'Mật khẩu mới không đáp ứng yêu cầu bảo mật');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Lỗi', 'Mật khẩu mới và xác nhận mật khẩu không khớp');
      return;
    }

    try {
      setLoading(true);
      await authApi.changePassword({
        old_password: currentPassword,
        new_password: newPassword,
      });

      setOtpDigits(['', '', '', '', '', '']);
      setFlowStep('otp');
      Alert.alert('Đã gửi mã OTP', 'Vui lòng nhập mã gồm 6 chữ số để hoàn tất thay đổi.');
    } catch (error) {
      console.log('Change password error:', error);
      Alert.alert(
        'Lỗi',
        (error as any)?.response?.data?.message || 'Không thể thay đổi mật khẩu. Vui lòng thử lại.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (otp: string) => {
    try {
      setOtpLoading(true);
      await authApi.verifyOtpChangePassword(otp);
      Alert.alert('Thành công', 'Mật khẩu của bạn đã được thay đổi.', [
        {
          text: 'OK',
          onPress: handleClose,
        },
      ]);
    } catch (error) {
      Alert.alert(
        'Lỗi',
        (error as any)?.response?.data?.message || 'Mã OTP không hợp lệ. Vui lòng thử lại.'
      );
    } finally {
      setOtpLoading(false);
    }
  };

  const handleResendOtp = async () => {
    try {
      setResendLoading(true);
      await authApi.resendOtpChangePassword();
      Alert.alert('Thành công', 'Một mã OTP mới đã được gửi, vui lòng kiểm tra lại.');
      setOtpDigits(['', '', '', '', '', '']);
      otpInputRefs.current[0]?.focus();
    } catch (error) {
      Alert.alert(
        'Lỗi',
        (error as any)?.response?.data?.message || 'Không thể gửi lại mã OTP. Vui lòng thử lại.'
      );
    } finally {
      setResendLoading(false);
    }
  };

  const handleOtpDigitChange = (value: string, index: number) => {
    const sanitized = value.replace(/[^0-9]/g, '').slice(0, 1);
    const newDigits = [...otpDigits];
    newDigits[index] = sanitized;
    setOtpDigits(newDigits);

    if (sanitized && index < otpInputRefs.current.length - 1) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpSubmit = () => {
    const code = otpDigits.join('');
    if (!/^\d{6}$/.test(code)) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ 6 số OTP.');
      return;
    }
    handleVerifyOtp(code);
  };

  const resetStates = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setFlowStep('change');
    setOtpDigits(['', '', '', '', '', '']);
    setOtpLoading(false);
    setResendLoading(false);
  };

  const handleClose = () => {
    resetStates();
    onClose();
  };

  const renderChangePasswordForm = () => (
            <View style={styles.form}>
              {/* Mật khẩu hiện tại */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>
                  Mật khẩu hiện tại <Text style={styles.required}>*</Text>
                </Text>
                <InputComponent
                  value={currentPassword}
                  placeholder="Nhập mật khẩu hiện tại"
                  onChangeText={setCurrentPassword}
                  secureTextEntry={!showCurrentPassword}
                  rightIcon={
                    <TouchableOpacity onPress={() => setShowCurrentPassword(!showCurrentPassword)}>
                      <Ionicons 
                        name={showCurrentPassword ? "eye-off" : "eye"} 
                        size={20} 
                        color="#666" 
                      />
                    </TouchableOpacity>
                  }
                />
              </View>

              {/* Mật khẩu mới */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>
                  Mật khẩu mới <Text style={styles.required}>*</Text>
                </Text>
                <InputComponent
                  value={newPassword}
                  placeholder="Nhập mật khẩu mới"
                  onChangeText={setNewPassword}
                  secureTextEntry={!showNewPassword}
                  rightIcon={
                    <TouchableOpacity onPress={() => setShowNewPassword(!showNewPassword)}>
                      <Ionicons 
                        name={showNewPassword ? "eye-off" : "eye"} 
                        size={20} 
                        color="#666" 
                      />
                    </TouchableOpacity>
                  }
                />
              </View>

              {/* Xác nhận mật khẩu mới */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>
                  Xác nhận mật khẩu mới <Text style={styles.required}>*</Text>
                </Text>
                <InputComponent
                  value={confirmPassword}
                  placeholder="Nhập mật khẩu mới"
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  rightIcon={
                    <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                      <Ionicons 
                        name={showConfirmPassword ? "eye-off" : "eye"} 
                        size={20} 
                        color="#666" 
                      />
                    </TouchableOpacity>
                  }
                />
              </View>

              {/* Password Requirements */}
              <View style={styles.requirementsContainer}>
                <View style={styles.requirementItem}>
                  <Ionicons 
                    name={passwordValidation.hasLength ? "checkmark-circle" : "ellipse-outline"} 
                    size={16} 
                    color={passwordValidation.hasLength ? "#4CAF50" : "#999"} 
                  />
                  <Text style={[
                    styles.requirementText,
                    passwordValidation.hasLength && styles.requirementTextValid
                  ]}>
                    Độ dài mật khẩu từ 8-25 ký tự
                  </Text>
                </View>
                <View style={styles.requirementItem}>
                  <Ionicons 
                    name={passwordValidation.hasUppercase && passwordValidation.hasLowercase && passwordValidation.hasNumber && passwordValidation.hasSpecial ? "checkmark-circle" : "ellipse-outline"} 
                    size={16} 
                    color={passwordValidation.hasUppercase && passwordValidation.hasLowercase && passwordValidation.hasNumber && passwordValidation.hasSpecial ? "#4CAF50" : "#999"} 
                  />
                  <Text style={[
                    styles.requirementText,
                    passwordValidation.hasUppercase && passwordValidation.hasLowercase && passwordValidation.hasNumber && passwordValidation.hasSpecial && styles.requirementTextValid
                  ]}>
                    Bao gồm chữ hoa, chữ thường, số và ký tự đặc biệt
                  </Text>
                </View>
              </View>

              {/* Action Buttons */}
              <View style={styles.buttonContainer}>
                <TouchableOpacity 
                  style={styles.cancelButton}
                  onPress={handleClose}
                >
                  <Text style={styles.cancelButtonText}>Huỷ bỏ</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.saveButton, loading && styles.disabledButton]}
                  onPress={handleChangePassword}
                  disabled={loading}
                >
                  <Text style={styles.saveButtonText}>
                    {loading ? 'Đang xử lý...' : 'Lưu thay đổi'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
  );

  const renderOtpForm = () => (
    <View style={styles.form}>
      <Text style={styles.otpTitle}>Nhập mã OTP</Text>
      <Text style={styles.otpDescription}>
        Chúng tôi đã gửi mã xác thực gồm 6 chữ số đến email hoặc số điện thoại của bạn. Vui lòng nhập mã bên dưới để hoàn tất.
      </Text>

      <View style={styles.otpContainer}>
        {otpDigits.map((digit, idx) => (
          <TextInput
            key={idx}
            ref={(ref) => {
              otpInputRefs.current[idx] = ref;
            }}
            style={styles.otpInput}
            keyboardType="number-pad"
            maxLength={1}
            value={digit}
            onChangeText={(text) => handleOtpDigitChange(text, idx)}
            editable={!otpLoading}
            selectTextOnFocus
          />
        ))}
      </View>

      <View style={styles.otpButtonWrapper}>
        <TouchableOpacity
          style={[styles.primaryButton, otpLoading && styles.disabledButton]}
          onPress={handleOtpSubmit}
          disabled={otpLoading}
        >
          <Text style={styles.primaryButtonText}>
            {otpLoading ? 'Đang xác minh...' : 'Xác nhận'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.resendContainer}>
        <Text style={styles.resendText}>Bạn chưa nhận được mã? </Text>
        <TouchableOpacity onPress={handleResendOtp} disabled={resendLoading}>
          <Text style={[styles.resendLink, resendLoading && styles.disabledText]}>
            {resendLoading ? 'Đang gửi...' : 'Gửi lại OTP'}
          </Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => {
          setFlowStep('change');
          setOtpDigits(['', '', '', '', '', '']);
        }}
      >
        <Text style={styles.backButtonText}>Quay lại</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>
                {flowStep === 'change' ? 'Thay đổi mật khẩu' : 'Xác minh OTP'}
              </Text>
              <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            {/* Body */}
            {flowStep === 'change' ? renderChangePasswordForm() : renderOtpForm()}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '90%',
    maxWidth: 400,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 0,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E7',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  closeButton: {
    padding: 4,
  },
  form: {
    padding: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#000',
    marginBottom: 8,
  },
  required: {
    color: '#FF3B30',
  },
  requirementsContainer: {
    marginBottom: 24,
    paddingTop: 8,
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
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '500',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#007AFF',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 4,
    elevation: 2,
  },
  disabledButton: {
    backgroundColor: '#B0B0B0',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  otpTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    textAlign: 'center',
    marginBottom: 12,
  },
  otpDescription: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 24,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  otpInput: {
    width: 45,
    height: 50,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    backgroundColor: '#fff',
  },
  resendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  resendText: {
    fontSize: 14,
    color: '#666',
  },
  resendLink: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
  disabledText: {
    color: '#B0B0B0',
  },
  backButton: {
    marginTop: 24,
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  otpButtonWrapper: {
    width: '100%',
    alignItems: 'center',
  },
  primaryButton: {
    width: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ModalChangePassword; 