import {ImageBackground, Image, StatusBar} from 'react-native';
import React from 'react';
import { appInfo } from '../constants/appinfo';

const SplashScreen = () => {
  return (
    <>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent
      />
      <ImageBackground
        source={require('../assets/images/splash.png')}
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
        }}
        imageStyle={{ flex: 1 }}
      >
        <Image
          source={require('../assets/images/logo.png')}
          style={{
            marginBottom: 100,
            width: appInfo.sizes.WIDTH * 0.9,
            resizeMode: 'contain',
          }}
        ></Image>
      </ImageBackground>
    </>
  );
};

export default SplashScreen;