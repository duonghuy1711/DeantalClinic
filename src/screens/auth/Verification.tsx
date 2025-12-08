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

const Verification = ({ navigation, route }: any) => {
  const emailFromRoute = route?.params?.email;
  const [otp, setOtp] = useState('');
  const inputRef = useRef<TextInput | null>(null);

  const handleVerify = async () => {
    const code = otp.trim();
    if (!code) {
      Alert.alert('Vui lòng nhập mã xác minh');
      return;
    }
    try {
      await authApi.verifyOtpChangePassword(code);
      Alert.alert('Xác minh thành công');
      // Ensure email is valid before navigation
      const validEmail = emailFromRoute && typeof emailFromRoute === 'string' && emailFromRoute.trim()
        ? emailFromRoute.trim()
        : '';
      navigation.navigate('ResetPassword', { 
        email: validEmail, 
        otp: code.trim() 
      });
    } catch (error) {
      Alert.alert('Xác minh thất bại', (error as any)?.response?.data?.message || 'Mã OTP không hợp lệ');
    }
  };

  const handleResend = async () => {
    try {
      await authApi.resendOtpChangePassword();
      Alert.alert('Đã gửi lại mã OTP');
    } catch (error) {
      Alert.alert('Gửi lại thất bại', (error as any)?.response?.data?.message || 'Vui lòng thử lại');
    }
  };

  return (
    <View style={globalStyles.container}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingTop: 50,
          paddingHorizontal: 16,
        }}
      >
        {/* Nút quay lại */}
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#807a7a" />
        </TouchableOpacity>

        {/* Tiêu đề căn giữa */}
        <View style={{ flex: 1, alignItems: 'center', marginRight: 24 }}>
          <Text style={{ fontSize: 18, fontWeight: '500' }}>Quên mật khẩu</Text>
        </View>
      </View>

      {/* Description */}
      <Text
        style={[
          globalStyles.section,
          { fontSize: 16, lineHeight: 25, textAlign: 'center', marginTop: 15 },
        ]}
      >
        Chúng tôi đã gửi mã xác minh đến email của bạn. Vui lòng nhập mã bên dưới.
      </Text>

      {/* Email info */}
      {!!emailFromRoute && (
        <Text
          style={[
            [globalStyles.section],
            { fontSize: 15, fontWeight: '500', textAlign: 'center', marginTop: 10 },
          ]}
        >
          Mã được gửi đến {emailFromRoute}
        </Text>
      )}

      {/* OTP Input single */}
      <View style={styles.otpContainerSingle}>
        <TextInput
          ref={ref => { inputRef.current = ref; }}
          value={otp}
          onChangeText={setOtp}
          keyboardType="default"
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="Nhập mã"
          style={styles.otpInputSingle}
        />
      </View>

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
          onPress={handleVerify}
          activeOpacity={0.8}
          style={{
            width: '100%',
            backgroundColor: '#0066cc',
            height: 48,
            borderRadius: 10,
            alignItems: 'center',
            flexDirection: 'row',
            justifyContent: 'center',
          }}
        >
          <Text
            style={{
              color: '#fff',
              fontSize: 16,
              fontWeight: '500',
            }}
          >
            Tiếp tục
          </Text>
        </TouchableOpacity>
      </View>

      <View
        style={[
          globalStyles.section,
          globalStyles.row,
          { top: 20, justifyContent: 'center' },
        ]}
      >
        <Text style={{ fontSize: 15 }}>Bạn chưa nhận được mã? </Text>
        <TouchableOpacity onPress={handleResend}>
          <Text style={{ color: '#0066cc', fontSize: 15, fontWeight: 'bold' }}>
            Gửi lại ngay
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Verification;

const styles = StyleSheet.create({
  otpContainerSingle: {
    marginTop: 30,
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  otpInputSingle: {
    borderWidth: 1,
    borderColor: '#000',
    height: 50,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
    fontWeight: '500',
  },
});
