import { View, Image } from 'react-native'
import React, { useState } from 'react'
import { globalStyles } from '../../constants/globalStyles'
import Swiper from 'react-native-swiper' 
import { appInfo } from '../../constants/appinfo'

const OnbroadingSreen = () => {
    const [index, setIndex] = useState(0);
  return (
    <View style={[globalStyles.container]}>
    <Swiper
        style={{}}
        loop={false}
        onIndexChanged={num => setIndex(num)}
        index={index}
        activeDotColor={'#ffff'}>
        <Image
          source={require('../../assets/images/onbroading1.png')}
          style={{
            width: appInfo.sizes.WIDTH,
            height: appInfo.sizes.HEIGHT * 0.5,
            resizeMode: 'cover',
          }}
        />
        <Image
          source={require('../../assets/images/onbroading2.png')}
          style={{
            flex: 1,
            width: '100%',
            height:  '100%',
            resizeMode: 'cover',
          }}
        />
        <Image
          source={require('../../assets/images/onbroading3.png')}
          style={{
            flex: 1,
            width: '100%',
            height:  '100%',
            resizeMode: 'cover',
          }}
        />
      </Swiper>
      <View
        style={[
          {
            paddingHorizontal: 16,
            paddingVertical: 20,
            position: 'absolute',
            bottom: 20,
            right: 20,
            left: 20,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          },
        ]}>
       
      </View>
    </View>
  );
}

export default OnbroadingSreen