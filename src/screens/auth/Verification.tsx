import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { globalStyles } from '../../constants/globalStyles';

const Verification = ({ navigation }: any) => {
  const [otp, setOtp] = useState(['', '', '', '']);
  const inputRefs = useRef<Array<TextInput | null>>([]);

  const handleChange = (text: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    if (text && index < 3) {
      inputRefs.current[index + 1]?.focus();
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
        Chúng tôi sẽ gửi mã xác minh đến địa chỉ email của bạn. Vui lòng nhập mã
        xác minh vào ô dưới đây.
      </Text>

      {/* Email info */}
      <Text
        style={[
          [globalStyles.section],
          { fontSize: 15, fontWeight: '500', textAlign: 'center', marginTop: 10 },
        ]}
      >
        Mã được gửi đến huy123@gmail.com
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
          onPress={() => navigation.navigate('ResetPassword')}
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
        <TouchableOpacity onPress={() => navigation.navigate('')}>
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
    width: 50,
    height: 50,
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
