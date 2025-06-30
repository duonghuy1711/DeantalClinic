import { View, Text } from 'react-native';
import React, { useEffect, useState } from 'react';
import SplashScreen from '../screens/SplashScreen';
import AuthNavigator from './AuthNavigator';
import TabNavigator from './TabNavigator';

const AppRouter = () => {
  const [isShowSplash, setIsShowSplash] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false); // Thêm

  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsShowSplash(false);
    }, 2000);
    return () => clearTimeout(timeout);
  }, []);

  if (isShowSplash) return <SplashScreen />;

  return isLoggedIn ? (
    <TabNavigator />
  ) : (
    <AuthNavigator setIsLoggedIn={setIsLoggedIn} />
  );
};

export default AppRouter;
