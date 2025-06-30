import { View, Text, TouchableOpacity, Image } from 'react-native';
import React, { useRef, useState } from 'react';
import { globalStyles } from '../../constants/globalStyles';
import InputComponent from '../../components/InputComponent';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialDesignIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const SignUpScreen = ({navigation}: any) => {
  const [fullname, setFullname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cfPassword, setCfPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showCfPassword, setShowCfPassword] = useState(false);


  return (
    <View style={globalStyles.container}>
      <View style={[globalStyles.section, { alignItems: 'center' }]}>
        <Text style={{ marginTop: 70, fontSize: 24, fontWeight: '500' }}>
          Đăng ký
        </Text>
      </View>

      <View style={[globalStyles.section]}>
        <Text style={{ fontSize: 16, fontWeight: '400' }}>Tên đăng nhập</Text>
      </View>

      <View style={globalStyles.section}>
        <InputComponent
          placeholder="Nhập tên đăng nhập"
          keyboardType="default"
          onChangeText={setFullname}
          value={fullname}
          secureTextEntry={false}
          icon={
            <MaterialDesignIcons
              name="account-outline"
              size={22}
              color="#807a7a"
            />
          }
        />
      </View>

      <View style={[globalStyles.section]}>
        <Text style={{ fontSize: 16, fontWeight: '400' }}>Email</Text>
      </View>

      <View style={globalStyles.section}>
        <InputComponent
          placeholder="Nhập Email"
          keyboardType="email-address"
          onChangeText={setEmail}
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

      <View style={globalStyles.section}>
        <InputComponent
          placeholder="Nhập mật khẩu"
          secureTextEntry={!showPassword}
          value={password}
          onChangeText={setPassword}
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
            />
          }
          onRightIconPress={() => setShowPassword(!showPassword)}
        />
      </View>

      <View style={[globalStyles.section]}>
        <Text style={{ fontSize: 16, fontWeight: '400' }}>
          Xác nhận mật khẩu
        </Text>
      </View>

      <View style={globalStyles.section}>
        <InputComponent
          placeholder="Xác nhận mật khẩu"
          secureTextEntry={!showCfPassword}
          value={cfPassword}
          onChangeText={setCfPassword}
          icon={
            <MaterialCommunityIcons
              name="lock-outline"
              size={22}
              color="#807a7a"
            />
          }
          rightIcon={
            <MaterialDesignIcons
              name={showCfPassword ? 'eye-outline' : 'eye-off-outline'}
              size={22}
              color="#807a7a"
            />
          }
          onRightIconPress={() => setShowCfPassword(!showCfPassword)}
        />
      </View>

      {/* Sign up button */}
      <View style={[globalStyles.section, { alignItems: 'center' }]}>
        <TouchableOpacity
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
          <Text style={{ color: '#fff', fontSize: 16, fontWeight: '500' }}>
            Đăng ký
          </Text>
        </TouchableOpacity>
      </View>

      {/* Divider */}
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

      {/* Google login */}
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
          style={{ flexDirection: 'row', alignItems: 'center' }}
        >
          <Image
            source={require('../../assets/images/logo_google.png')}
            style={{ width: 25, height: 25, marginRight: 10 }}
            resizeMode="contain"
          />
          <Text style={{ fontSize: 16, fontWeight: '500' }}>Google</Text>
        </TouchableOpacity>
      </View>

      {/* Facebook login */}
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
          style={{ flexDirection: 'row', alignItems: 'center' }}
        >
          <Image
            source={require('../../assets/images/logo_face.png')}
            style={{ width: 25, height: 25, marginRight: 10 }}
            resizeMode="contain"
          />
          <Text style={{ fontSize: 16, fontWeight: '500' }}>Facebook</Text>
        </TouchableOpacity>
      </View>

      {/* Already have account */}
      <View
        style={[
          globalStyles.section,
          globalStyles.row,
          { top: 50, justifyContent: 'center' },
        ]}
      >
        <Text style={{ fontSize: 15 }}>Bạn đã có tài khoản? </Text>
        <TouchableOpacity
            onPress={() => navigation.navigate('LoginScreen')}
        >
          <Text style={{ color: '#0066cc', fontSize: 15 }}>Đăng nhập ngay</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default SignUpScreen;
