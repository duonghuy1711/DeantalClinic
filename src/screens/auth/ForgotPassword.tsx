import { View, Text, TouchableOpacity, Alert } from 'react-native';
import React, { useState } from 'react';
import { globalStyles } from '../../constants/globalStyles';
import Ionicons from 'react-native-vector-icons/Ionicons';
import InputComponent from '../../components/InputComponent';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import authApi from '../../api/authApi';

const ForgotPassword = ({ navigation }: any) => {
  const [email, setEmail] = useState('');

  const handleRequest = async () => {
    const emailTrimmed = email.trim();
    const emailRegex = /[^\s@]+@[^\s@]+\.[^\s@]+/;
    if (!emailTrimmed || !emailRegex.test(emailTrimmed)) {
      Alert.alert('Email không hợp lệ');
      return;
    }
    try {
      await authApi.sendResetPasswordEmail(emailTrimmed);
      Alert.alert('Thành công', 'Vui lòng kiểm tra email để lấy mật khẩu tạm thời và đăng nhập lại.');
      navigation.navigate('LoginScreen', { email: emailTrimmed });
    } catch (error) {
      Alert.alert(
        'Gửi mã thất bại',
        (error as any)?.response?.data?.message || 'Vui lòng thử lại sau',
      );
    }
  };

  return (
    <View style={globalStyles.container}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingTop: 50,
          paddingHorizontal: 16,
        }}
      >
        {/* Nút quay lại */}
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#807a7a" />
        </TouchableOpacity>

        {/* Tiêu đề căn giữa */}
        <View style={{ flex: 1, alignItems: 'center', marginRight: 24 }}>
          <Text style={{ fontSize: 18, fontWeight: '500' }}>Quên mật khẩu</Text>
        </View>
      </View>

      <View style={[globalStyles.section]}>
        <Text style={{ fontSize: 16, fontWeight: '400', lineHeight: 25, textAlign: 'center' }}>
          Vui lòng nhập địa chỉ email của bạn để yêu cầu đặt lại mật khẩu
        </Text>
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
            onPress={handleRequest}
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
            Tiếp tục
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default ForgotPassword;

//Vui lòng nhập địa chỉ email của bạn để yêu cầu đặt lại mật khẩu
