import {ImageBackground, Image, StatusBar, View, Animated, Easing} from 'react-native';
import React from 'react';
import { appInfo } from '../constants/appinfo';
import LinearGradient from 'react-native-linear-gradient';

const SplashScreen = () => {
  const scale = React.useRef(new Animated.Value(0.9)).current;
  const opacity = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(scale, {
        toValue: 1,
        duration: 900,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 700,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();
  }, [scale, opacity]);

  return (
    <>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent
      />
      <LinearGradient
        colors={["#eef5ff", "#f9fbff"]}
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Animated.Image
          source={require('../assets/images/logo.png')}
          style={{
            marginBottom: 100,
            width: appInfo.sizes.WIDTH * 0.8,
            resizeMode: 'contain',
            opacity,
            transform: [{ scale }],
          }}
        />
      </LinearGradient>
    </>
  );
};

export default SplashScreen;