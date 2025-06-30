import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import SplashScreen from './src/screens/SplashScreen';
import AppRouter from './src/navigation/AppRouter';

const App = () => {
  const [isSplashVisible, setSplashVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setSplashVisible(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  return isSplashVisible ? (
    <SplashScreen />
  ) : (
    <NavigationContainer>
      <AppRouter />
    </NavigationContainer>
  );
};

export default App;
