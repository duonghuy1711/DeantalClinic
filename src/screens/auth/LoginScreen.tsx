import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ScrollView,
  ImageBackground,
  Image,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import InputComponent from '../../components/InputComponent';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialDesignIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import authApi from '../../api/authApi';
import AsyncStorage from '@react-native-async-storage/async-storage';

const appLogo = require('../../assets/images/logo.png');

// Thêm function để decode UTF-8 đúng cách
const decodeJWT = (token: string) => {
  try {
    const tokenParts = token.split('.');
    if (tokenParts.length === 3) {
      // Decode base64 và xử lý UTF-8 đúng cách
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

const LoginScreen = ({ navigation, setIsLoggedIn }: any) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);

  useEffect(() => {
    const loadRememberedData = async () => {
      const savedEmail =
        (await AsyncStorage.getItem('@remember_email')) ||
        (await AsyncStorage.getItem('@remember_username')); // backward compat
      const savedPassword = await AsyncStorage.getItem('@remember_password');

      if (savedEmail && savedPassword) {
        setEmail(savedEmail);
        setPassword(savedPassword);
        setRemember(true);
      }
    };

    loadRememberedData();
  }, []);

  const handleLogin = async () => {
    const emailTrimmed = email.trim();
    const passwordTrimmed = password.trim();

    if (!emailTrimmed || !passwordTrimmed) {
      Alert.alert('Thông báo', 'Vui lòng nhập đầy đủ email và mật khẩu');
      return;
    }

    try {
      // Backend expects `username` which is actually email
      const payload = { username: emailTrimmed, password: passwordTrimmed };
      const response = await authApi.login(payload as any);

      const accessToken = response?.data?.data?.access_token;
      const profileName = response?.data?.data?.user?.full_name || response?.data?.data?.user?.name || '';
      const profileEmail = response?.data?.data?.user?.email || emailTrimmed;

      console.log('Login response:', { profileName, profileEmail, fullResponse: response?.data });

      if (accessToken) {
        await AsyncStorage.setItem('@access_token', accessToken);
        console.log('Login success - access token:', accessToken);
        
        // Decode JWT với UTF-8 đúng cách
        try {
          const payload = decodeJWT(accessToken);
          if (payload) {
            console.log('JWT payload (UTF-8 decoded):', payload);
            
            // Lấy fullName từ JWT (đây là tên thật)
            const jwtFullName = payload.fullName || payload.full_name || '';
            const jwtEmail = payload.email || '';
            const jwtId = payload.id || payload.user_id || payload.userId || null;
            
            if (jwtFullName) {
              await AsyncStorage.setItem('@user_full_name', jwtFullName);
              console.log('Saved fullName from JWT (UTF-8):', jwtFullName);
            }
            
            if (jwtEmail) {
              await AsyncStorage.setItem('@user_email', jwtEmail);
              console.log('Saved email from JWT:', jwtEmail);
            }
            
            if (jwtId) {
              await AsyncStorage.setItem('@user_id', jwtId.toString());
              console.log('Saved user_id from JWT:', jwtId);
            }
          }
        } catch (jwtError) {
          console.log('Error decoding JWT:', jwtError);
          // Fallback: dùng thông tin từ response
          if (profileName) {
            await AsyncStorage.setItem('@user_full_name', profileName);
            console.log('Saved full_name from response:', profileName);
          } else if (profileEmail) {
            const emailName = profileEmail.split('@')[0];
            await AsyncStorage.setItem('@user_full_name', emailName);
            console.log('Using email as name:', emailName);
          }
          
          if (profileEmail) {
            await AsyncStorage.setItem('@user_email', profileEmail);
            console.log('Saved email from response:', profileEmail);
          }
        }

        if (remember) {
          await AsyncStorage.setItem('@remember_email', emailTrimmed);
          await AsyncStorage.setItem('@remember_password', passwordTrimmed);
          await AsyncStorage.removeItem('@remember_username');
        } else {
          await AsyncStorage.removeItem('@remember_email');
          await AsyncStorage.removeItem('@remember_password');
          await AsyncStorage.removeItem('@remember_username');
        }

        setIsLoggedIn(true);
        Alert.alert('Đăng nhập thành công');
      } else {
        Alert.alert('Đăng nhập thất bại', 'Không nhận được token từ server');
      }
    } catch (error) {
      Alert.alert(
        'Đăng nhập không thành công',
        'Vui lòng kiểm tra lại thông tin và thử lại.'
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
            <Image source={appLogo} style={styles.logo} resizeMode="contain" />
          </View>

          <View style={styles.fieldWrapper}>
            <Text style={styles.label}>Email</Text>
            <InputComponent
              placeholder="Nhập email của bạn"
              keyboardType="email-address"
              onChangeText={text => {
                setEmail(text);
              }}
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
              placeholder="Nhập mật khẩu của bạn"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={pass => setPassword(pass)}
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
                  style={{ right: 5 }}
                />
              }
              onRightIconPress={() => setShowPassword(!showPassword)}
            />
          </View>

          <View style={styles.rowBetween}>
            <TouchableOpacity
              style={styles.rememberRow}
              onPress={() => setRemember(!remember)}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons
                style={{ marginRight: 8 }}
                name={remember ? 'checkbox-marked' : 'checkbox-blank-outline'}
                size={22}
                color="#0a8bcf"
              />
              <Text style={styles.rememberText}>Ghi nhớ đăng nhập</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
              <Text style={styles.forgotText}>Quên mật khẩu?</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={() => handleLogin()}
            activeOpacity={0.85}
            style={styles.primaryButton}
          >
            <Text style={styles.primaryButtonText}>Đăng nhập</Text>
          </TouchableOpacity>

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Bạn chưa có tài khoản? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('SignUpScreen')}>
              <Text style={styles.linkText}>Đăng ký</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ImageBackground>
  );
};

export default LoginScreen;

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
  logo: {
    width: 200,
    height: 200,
    marginBottom: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#0b6c9b',
    marginBottom: 10,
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
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rememberText: {
    color: '#4f6f83',
    fontSize: 14,
  },
  forgotText: {
    color: '#0a8bcf',
    fontSize: 14,
    fontWeight: '600',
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
    marginTop: 6,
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

