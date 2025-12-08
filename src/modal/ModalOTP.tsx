import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Modal,
  Alert,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface ModalOTPProps {
  visible: boolean;
  email?: string;
  title?: string;
  description?: string;
  onClose: () => void;
  onVerify: (otp: string) => Promise<void>;
  onResend: () => Promise<void>;
}

const ModalOTP: React.FC<ModalOTPProps> = ({
  visible,
  email,
  title = 'Xác minh OTP',
  description = 'Chúng tôi đã gửi mã xác minh đến email của bạn. Vui lòng nhập mã bên dưới.',
  onClose,
  onVerify,
  onResend,
}) => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const inputRefs = useRef<Array<TextInput | null>>([]);

  const handleChange = (text: string, index: number) => {
    // Chỉ cho phép nhập số
    const numericText = text.replace(/[^0-9]/g, '');
    if (numericText.length > 1) return; // Chỉ cho phép 1 ký tự

    const newOtp = [...otp];
    newOtp[index] = numericText;
    setOtp(newOtp);

    // Tự động chuyển sang ô tiếp theo khi nhập
    if (numericText && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const code = otp.join('').trim();
    console.log('OTP code to verify:', code, 'Length:', code.length);
    
    if (code.length !== 6) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ mã OTP (6 chữ số)');
      return;
    }

    // Đảm bảo chỉ có số
    if (!/^\d{6}$/.test(code)) {
      Alert.alert('Lỗi', 'Mã OTP chỉ được chứa số');
      return;
    }

    try {
      setLoading(true);
      await onVerify(code);
      // Reset OTP khi verify thành công
      setOtp(['', '', '', '', '', '']);
    } catch (error) {
      // Error handling is performed by parent through onVerify
      return;
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      setResendLoading(true);
      await onResend();
      setOtp(['', '', '', '', '', '']);
      // Focus vào ô đầu tiên
      inputRefs.current[0]?.focus();
    } catch (error) {
      Alert.alert(
        'Lỗi',
        (error as any)?.response?.data?.message || 'Không thể gửi lại mã OTP. Vui lòng thử lại.'
      );
    } finally {
      setResendLoading(false);
    }
  };

  const handleClose = () => {
    setOtp(['', '', '', '', '', '']);
    setLoading(false);
    setResendLoading(false);
    onClose();
  };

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
              <Text style={styles.title}>{title}</Text>
              <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            {/* Description */}
            <Text style={styles.description}>{description}</Text>

            {/* Email info */}
            {email && (
              <Text style={styles.emailText}>Mã được gửi đến {email}</Text>
            )}

            {/* OTP Input - 6 ô riêng biệt */}
            <View style={styles.otpContainer}>
              {otp.map((digit, index) => (
                <TextInput
                  key={index}
                  ref={ref => {
                    inputRefs.current[index] = ref;
                  }}
                  value={digit}
                  onChangeText={text => handleChange(text, index)}
                  keyboardType="numeric"
                  maxLength={1}
                  style={styles.otpInput}
                  editable={!loading}
                  selectTextOnFocus
                />
              ))}
            </View>

            {/* Verify Button */}
            <TouchableOpacity
              onPress={handleVerify}
              disabled={loading}
              style={[styles.verifyButton, loading && styles.disabledButton]}
            >
              <Text style={styles.verifyButtonText}>
                {loading ? 'Đang xử lý...' : 'Xác minh'}
              </Text>
            </TouchableOpacity>

            {/* Resend OTP */}
            <View style={styles.resendContainer}>
              <Text style={styles.resendText}>Bạn chưa nhận được mã? </Text>
              <TouchableOpacity
                onPress={handleResend}
                disabled={resendLoading}
              >
                <Text style={[styles.resendLink, resendLoading && styles.disabledText]}>
                  {resendLoading ? 'Đang gửi...' : 'Gửi lại ngay'}
                </Text>
              </TouchableOpacity>
            </View>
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
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  closeButton: {
    padding: 4,
  },
  description: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 20,
  },
  emailText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#000',
    textAlign: 'center',
    marginBottom: 24,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingHorizontal: 10,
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
  verifyButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  disabledButton: {
    backgroundColor: '#B0B0B0',
  },
  verifyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  resendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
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
});

export default ModalOTP;

