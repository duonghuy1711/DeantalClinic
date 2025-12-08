import React, { useEffect, useState } from 'react';
import SplashScreen from '../screens/SplashScreen';
import AuthNavigator from './AuthNavigator';
import TabNavigator from './TabNavigator';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RootNavigator from './RootNavigator';

const AppRouter = () => {
  const [isShowSplash, setIsShowSplash] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Kiểm tra access_token từ AsyncStorage
  useEffect(() => {
    const start = Date.now();
    const splashMinMs = 2000; // tối thiểu 2s

    const checkLoginStatus = async () => {
      try {
        const token = await AsyncStorage.getItem('@access_token');
        console.log('App startup - access token from storage:', token);
        if (token) {
          setIsLoggedIn(true);
          // Xóa phần gọi API /auth/me vì không tồn tại
          // Thông tin user đã được lưu khi đăng nhập/đăng ký
        }
      } catch (error) {
        console.log('Error reading access_token:', error);
      } finally {
        const elapsed = Date.now() - start;
        const remain = Math.max(0, splashMinMs - elapsed);
        setTimeout(() => setIsShowSplash(false), remain);
      }
    };

    checkLoginStatus();
  }, []);

  if (isShowSplash) return <SplashScreen />;

  return isLoggedIn ? (
    <RootNavigator setIsLoggedIn={setIsLoggedIn} /> 
  ) : (
    <AuthNavigator setIsLoggedIn={setIsLoggedIn} />
  );
};

export default AppRouter;
