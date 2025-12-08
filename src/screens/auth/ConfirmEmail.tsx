import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { globalStyles } from '../../constants/globalStyles';
import authApi from '../../api/authApi';

const ConfirmEmail = ({ navigation, route }: any) => {
  // Validate email from params - ensure it's not nil/undefined
  const emailFromParams = route?.params?.email;
  const validEmail = emailFromParams && typeof emailFromParams === 'string' && emailFromParams.trim() 
    ? emailFromParams.trim() 
    : '';
  
  const [email] = useState(validEmail);
  const [otp, setOtp] = useState(['', '', '', '', '', '']); 
  const inputRefs = useRef<Array<TextInput | null>>([]);
  const [loading, setLoading] = useState(false);

  // Validate email on mount
  React.useEffect(() => {
    if (!validEmail) {
      Alert.alert('Lỗi', 'Email không hợp lệ. Vui lòng đăng ký lại.');
      navigation.goBack();
    }
  }, []);

  const handleChange = (text: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    if (text && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleVerifyOtp = async () => {
    const otpCode = otp.join('');
    if (otpCode.length !== 6) {
      Alert.alert('Vui lòng nhập đầy đủ mã OTP (6 chữ số)');
      return;
    }

    // Validate email before API call
    if (!email || !email.trim()) {
      Alert.alert('Lỗi', 'Email không hợp lệ. Vui lòng đăng ký lại.');
      navigation.goBack();
      return;
    }

    try {
      setLoading(true);
      // Ensure both email and otp are valid strings
      await authApi.completeRegisterWithOtp({ 
        email: email.trim(), 
        otp: otpCode.trim() 
      });
      Alert.alert('Thành công', 'Tài khoản đã được xác thực.');
      navigation.navigate('LoginScreen');
    } catch (error) {
      console.log('Xác thực OTP lỗi:', error);
      Alert.alert(
        'Lỗi xác thực',
        (error as any)?.response?.data?.message || 'Mã OTP không đúng hoặc đã hết hạn'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    // Validate email before API call
    if (!email || !email.trim()) {
      Alert.alert('Lỗi', 'Email không hợp lệ. Vui lòng đăng ký lại.');
      navigation.goBack();
      return;
    }

    try {
      setLoading(true);
      await authApi.resendOtpToRegister(email.trim());
      Alert.alert('Đã gửi lại OTP', 'Vui lòng kiểm tra email của bạn.');
    } catch (error) {
      console.log('Lỗi gửi lại OTP:', error);
      Alert.alert(
        'Lỗi',
        (error as any)?.response?.data?.message || 'Không thể gửi lại OTP'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={globalStyles.container}>
      {/* Header */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingTop: 50,
          paddingHorizontal: 16,
        }}
      >
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#807a7a" />
        </TouchableOpacity>

        <View style={{ flex: 1, alignItems: 'center', marginRight: 24 }}>
          <Text style={{ fontSize: 18, fontWeight: '500' }}>Xác nhận Email</Text>
        </View>
      </View>

      {/* Mô tả */}
      <Text
        style={[
          globalStyles.section,
          { fontSize: 16, lineHeight: 25, textAlign: 'center', marginTop: 15 },
        ]}
      >
        Vui lòng nhập mã xác minh đã được gửi tới địa chỉ email:
      </Text>

      {/* Email info */}
      <Text
        style={[
          [globalStyles.section],
          { fontSize: 15, fontWeight: '500', textAlign: 'center', marginTop: 10 },
        ]}
      >
        {email}
      </Text>

      {/* OTP Inputs */}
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
          />
        ))}
      </View>

      {/* Xác thực */}
      <View
        style={[
          globalStyles.section,
          {
            width: '100%',
            alignItems: 'center',
          },
        ]}
      >
        <TouchableOpacity
          onPress={handleVerifyOtp}
          activeOpacity={0.8}
          disabled={loading}
          style={{
            width: '100%',
            backgroundColor: '#0066cc',
            height: 48,
            borderRadius: 10,
            alignItems: 'center',
            flexDirection: 'row',
            justifyContent: 'center',
            opacity: loading ? 0.6 : 1,
          }}
        >
          <Text
            style={{
              color: '#fff',
              fontSize: 16,
              fontWeight: '500',
            }}
          >
            Xác thực OTP
          </Text>
        </TouchableOpacity>
      </View>

      {/* Gửi lại mã */}
      <View
        style={[
          globalStyles.section,
          globalStyles.row,
          { top: 20, justifyContent: 'center' },
        ]}
      >
        <Text style={{ fontSize: 15 }}>Bạn chưa nhận được mã? </Text>
        <TouchableOpacity onPress={handleResendOtp} disabled={loading}>
          <Text style={{ color: '#0066cc', fontSize: 15, fontWeight: 'bold' }}>
            Gửi lại ngay
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default ConfirmEmail;

const styles = StyleSheet.create({
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 30,
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  otpInput: {
    borderWidth: 1,
    borderColor: '#000',
    width: 45,
    height: 50,
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
