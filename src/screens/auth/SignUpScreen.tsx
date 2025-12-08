import { View, Text, TouchableOpacity, Alert, StyleSheet, ScrollView, ImageBackground } from 'react-native';
import React, { useState } from 'react';
import InputComponent from '../../components/InputComponent';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialDesignIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import authApi from '../../api/authApi';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SignUpScreen = ({ navigation }: any) => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cfPassword, setCfPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showCfPassword, setShowCfPassword] = useState(false);
  const [agree, setAgree] = useState(true);

  const handleSignUp = async () => {
    const usernameTrimmed = username.trim();
    const emailTrimmed = email.trim();
    const passwordTrimmed = password.trim();
    const cfPasswordTrimmed = cfPassword.trim();

    if (!emailTrimmed || !passwordTrimmed || !cfPasswordTrimmed) {
      Alert.alert('Vui lòng nhập đầy đủ thông tin');
      return;
    }

    // Username: người dùng có thể nhập bất kỳ gì, nếu để trống thì dùng email
    const usernameToUse = usernameTrimmed || emailTrimmed;

    const emailRegex = /[^\s@]+@[^\s@]+\.[^\s@]+/;
    if (!emailRegex.test(emailTrimmed)) {
      Alert.alert('Email không hợp lệ');
      return;
    }

    if (passwordTrimmed !== cfPasswordTrimmed) {
      Alert.alert('Mật khẩu xác nhận không khớp');
      return;
    }

    try {
      const fallbackName = usernameToUse || emailTrimmed.split('@')[0];
      const payload = {
        full_name: fallbackName,
        username: usernameToUse,
        email: emailTrimmed,
        password: passwordTrimmed,
        password_confirmation: cfPasswordTrimmed,
      };

      console.log('Payload gửi lên:', payload);
      await authApi.register(payload);

      Alert.alert('Đăng ký thành công!', 'Mã OTP đã được gửi về email.');
      try {
        await AsyncStorage.setItem('@user_full_name', fallbackName || '');
        await AsyncStorage.setItem('@user_email', emailTrimmed);
      } catch {}
      // Ensure email is not empty before navigation
      if (emailTrimmed && emailTrimmed.trim()) {
        navigation.navigate('ConfirmEmail', { email: emailTrimmed.trim() });
      } else {
        Alert.alert('Lỗi', 'Email không hợp lệ');
      } 
    } catch (error) {
      const apiError: any = error as any;
      const data = apiError?.response?.data;
      const detailMessage =
        data?.message ||
        (typeof data === 'string' ? data : '') ||
        'Lỗi không xác định';

      let fieldErrors = '';
      const errors = data?.errors || data?.error || {};
      if (errors && typeof errors === 'object') {
        fieldErrors = Object.keys(errors)
          .map((k) => {
            const val = (errors as any)[k];
            if (Array.isArray(val)) return `- ${k}: ${val[0]}`;
            if (typeof val === 'string') return `- ${k}: ${val}`;
            return '';
          })
          .filter(Boolean)
          .join('\n');
      }

      console.log('Chi tiết lỗi:', data);
      Alert.alert(
        'Đăng ký thất bại!',
        fieldErrors ? `${detailMessage}\n${fieldErrors}` : detailMessage,
      );
    }
  };

  // Safe image source - fallback if image not found
  const backgroundImage = require('../../../assets/image.png');
  
  return (
    <ImageBackground
      source={backgroundImage}
      style={styles.bg}
      resizeMode="cover"
    >
      <View style={styles.overlay} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>Đăng ký tài khoản</Text>
            <Text style={styles.subtitle}>Nhập thông tin để tạo tài khoản mới</Text>
          </View>

          <View style={styles.fieldWrapper}>
            <Text style={styles.label}>Họ và tên</Text>
            <InputComponent
              placeholder="Nhập họ và tên"
              keyboardType="default"
              onChangeText={setUsername}
              value={username}
              secureTextEntry={false}
              placeholderTextColor="#5c7f95"
              containerStyle={styles.input}
              icon={
                <MaterialCommunityIcons
                  name="account-outline"
                  size={22}
                  color="#5c7f95"
                />
              }
            />
          </View>

          <View style={styles.fieldWrapper}>
            <Text style={styles.label}>Email</Text>
            <InputComponent
              placeholder="Nhập email của bạn"
              keyboardType="email-address"
              onChangeText={setEmail}
              value={email}
              secureTextEntry={false}
              placeholderTextColor="#5c7f95"
              containerStyle={styles.input}
              icon={
                <MaterialCommunityIcons
                  name="email-outline"
                  size={22}
                  color="#5c7f95"
                />
              }
            />
          </View>

          <View style={styles.fieldWrapper}>
            <Text style={styles.label}>Mật khẩu</Text>
            <InputComponent
              placeholder="Nhập mật khẩu"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
              placeholderTextColor="#5c7f95"
              containerStyle={styles.input}
              icon={
                <MaterialCommunityIcons
                  name="lock-outline"
                  size={22}
                  color="#5c7f95"
                />
              }
              rightIcon={
                <MaterialDesignIcons
                  name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                  size={22}
                  color="#5c7f95"
                />
              }
              onRightIconPress={() => setShowPassword(!showPassword)}
            />
          </View>

          <View style={styles.fieldWrapper}>
            <Text style={styles.label}>Xác nhận mật khẩu</Text>
            <InputComponent
              placeholder="Nhập lại mật khẩu"
              secureTextEntry={!showCfPassword}
              value={cfPassword}
              onChangeText={setCfPassword}
              placeholderTextColor="#5c7f95"
              containerStyle={styles.input}
              icon={
                <MaterialCommunityIcons
                  name="lock-outline"
                  size={22}
                  color="#5c7f95"
                />
              }
              rightIcon={
                <MaterialDesignIcons
                  name={showCfPassword ? 'eye-outline' : 'eye-off-outline'}
                  size={22}
                  color="#5c7f95"
                />
              }
              onRightIconPress={() => setShowCfPassword(!showCfPassword)}
            />
          </View>

          <TouchableOpacity
            style={styles.consentRow}
            activeOpacity={0.8}
            onPress={() => setAgree(!agree)}
          >
            <MaterialCommunityIcons
              name={agree ? 'checkbox-marked' : 'checkbox-blank-outline'}
              size={22}
              color="#0a8bcf"
              style={{ marginRight: 8 }}
            />
            <Text style={styles.consentText}>
              Tôi đồng ý cho phép xử lý dữ liệu cá nhân
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.primaryButton}
            onPress={handleSignUp}
          >
            <Text style={styles.primaryButtonText}>Đăng ký</Text>
          </TouchableOpacity>

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Đã có tài khoản? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('LoginScreen')}>
              <Text style={styles.linkText}>Đăng nhập</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ImageBackground>
  );
};

export default SignUpScreen;

const styles = StyleSheet.create({
  bg: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
  },
  card: {
    width: '94%',
    backgroundColor: '#f7fcff',
    borderRadius: 24,
    padding: 22,
    shadowColor: '#5bb4d8',
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  header: {
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0b6c9b',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    color: '#4f6f83',
    textAlign: 'center',
    lineHeight: 20,
  },
  fieldWrapper: {
    marginBottom: 16,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1c4c63',
    marginBottom: 8,
  },
  input: {
    borderRadius: 14,
    borderColor: '#9fd3e6',
    backgroundColor: '#ffffff',
  },
  consentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  consentText: {
    color: '#4f6f83',
    fontSize: 14,
    flex: 1,
    lineHeight: 18,
  },
  primaryButton: {
    backgroundColor: '#0a8bcf',
    borderRadius: 14,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    shadowColor: '#0a8bcf',
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    color: '#4f6f83',
    fontSize: 14,
  },
  linkText: {
    color: '#0a8bcf',
    fontSize: 14,
    fontWeight: '700',
  },
});
