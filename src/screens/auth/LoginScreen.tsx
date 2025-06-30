import { View, Text, Pressable, TouchableOpacity, Image } from 'react-native';
import React, { useState } from 'react';
import { globalStyles } from '../../constants/globalStyles';
import InputComponent from '../../components/InputComponent';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialDesignIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const LoginScreen = ({ navigation, setIsLoggedIn }: any) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);

  const handleLogin = () => {
    // không cần validate, đăng nhập là vào luôn
    setIsLoggedIn(true);
  };
  return (
    <View style={[globalStyles.container]}>
      <View style={[globalStyles.section, { alignItems: 'center' }]}>
        <Text style={{ marginTop: 150, fontSize: 24, fontWeight: '500' }}>
          Đăng nhập
        </Text>
      </View>

      <View style={[globalStyles.section]}>
        <Text style={{ fontSize: 16, fontWeight: '400' }}>Email</Text>
      </View>

      <View style={[globalStyles.section]}>
        <InputComponent
          placeholder="Nhập Email"
          keyboardType="email-address"
          onChangeText={text => {
            setEmail(text);
          }}
          value={email}
          secureTextEntry={false}
          icon={
            <MaterialCommunityIcons
              name="email-outline"
              size={22}
              color="#807a7a"
            />
          }
        />
      </View>

      <View style={[globalStyles.section]}>
        <Text style={{ fontSize: 16, fontWeight: '400' }}>Mật khẩu</Text>
      </View>

      <View style={[globalStyles.section, { width: '100%' }]}>
        <InputComponent
          placeholder="Nhập mật khẩu"
          secureTextEntry={!showPassword}
          value={password}
          onChangeText={pass => setPassword(pass)}
          icon={
            <MaterialCommunityIcons
              name="lock-outline"
              size={22}
              color="#807a7a"
            />
          }
          rightIcon={
            <MaterialDesignIcons
              name={showPassword ? 'eye-outline' : 'eye-off-outline'}
              size={22}
              color="#807a7a"
              style={{ right: 5 }}
            />
          }
          onRightIconPress={() => setShowPassword(!showPassword)}
        />
      </View>

      <View
        style={[
          globalStyles.section,
          globalStyles.row,
          { justifyContent: 'space-between' },
        ]}
      >
        <TouchableOpacity
          style={{ flexDirection: 'row', alignItems: 'center' }}
          onPress={() => setRemember(!remember)}
        >
          <Text>Ghi nhớ đăng nhập</Text>

          <MaterialCommunityIcons
            style={{ marginLeft: 10, top: 1 }}
            name={remember ? 'checkbox-marked' : 'checkbox-blank-outline'}
            size={20}
            color="#0066cc"
          />
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
          <Text style={{ color: '#0066cc' }}>Quên mật khẩu</Text>
        </TouchableOpacity>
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
          onPress={() => handleLogin()}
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
            Đăng nhập
          </Text>
        </TouchableOpacity>
      </View>
      <View
        style={[
          globalStyles.section,
          {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
          },
        ]}
      >
        <View style={{ flex: 1, height: 1, backgroundColor: '#ccc' }} />
        <Text style={{ marginHorizontal: 12, fontSize: 16, fontWeight: '400' }}>
          OR
        </Text>
        <View style={{ flex: 1, height: 1, backgroundColor: '#ccc' }} />
      </View>

      <View
        style={[
          globalStyles.section,
          {
            flexDirection: 'row',
            backgroundColor: '#f6f6f6',
            borderRadius: 10,
            justifyContent: 'center',
            alignItems: 'center',
            width: 375,
            height: 53,
            left: 20,
            top: 10,
          },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.5}
          style={{ flexDirection: 'row', gap: 20 }}
        >
          <Image
            source={require('../../assets/images/logo_google.png')}
            style={{ width: 25, height: 25 }}
            resizeMode="contain"
          />

          <Text style={{ fontSize: 16, fontWeight: '500', top: 2 }}>
            Google
          </Text>
        </TouchableOpacity>
      </View>

      <View
        style={[
          globalStyles.section,
          {
            flexDirection: 'row',
            backgroundColor: '#f6f6f6',
            borderRadius: 10,
            justifyContent: 'center',
            alignItems: 'center',
            width: 375,
            height: 53,
            left: 20,
            top: 35,
          },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.5}
          style={{ flexDirection: 'row', gap: 20 }}
        >
          <Image
            source={require('../../assets/images/logo_face.png')}
            style={{ width: 25, height: 25 }}
            resizeMode="contain"
          />

          <Text style={{ fontSize: 16, fontWeight: '500', top: 2 }}>
            Facebook
          </Text>
        </TouchableOpacity>
      </View>

      <View
        style={[
          globalStyles.section,
          globalStyles.row,
          { top: 50, justifyContent: 'center' },
        ]}
      >
        <Text style={{ fontSize: 15 }}>Bạn chưa có tài khoản? </Text>
        <TouchableOpacity onPress={() => navigation.navigate('SignUpScreen')}>
          <Text style={{ color: '#0066cc', fontSize: 15 }}>Đăng ký ngay</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default LoginScreen;
