import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialDesignIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { globalStyles } from '../../constants/globalStyles';
import InputComponent from '../../components/InputComponent';
import ModalForgotPassword from '../../modal/ModalForgotPassword';

const ResetPassword = ({ navigation }: any) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  const handleConfirm = () => {
    if (!password || !confirmPassword) return;
    if (password !== confirmPassword) return;
    if (password.length < 6) return;

    setModalVisible(true);
  };

  return (
    <View style={globalStyles.container}>
      {/* Header */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingTop: 50,
          paddingHorizontal: 16,
        }}
      >
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#807a7a" />
        </TouchableOpacity>

        <View style={{ flex: 1, alignItems: 'center', marginRight: 24 }}>
          <Text style={{ fontSize: 18, fontWeight: '500' }}>
            Đặt lại mật khẩu
          </Text>
        </View>
      </View>

      {/* Text */}
      <View style={[globalStyles.section]}>
        <Text
          style={{
            fontSize: 16,
            fontWeight: '400',
            lineHeight: 25,
            textAlign: 'center',
          }}
        >
          Nhập mật khẩu mới để thay đổi thông tin đăng nhập của bạn.
        </Text>
      </View>

      {/* Password */}
      <View style={[globalStyles.section]}>
        <InputComponent
          placeholder="Mật khẩu mới"
          secureTextEntry={!showPassword}
          value={password}
          onChangeText={setPassword}
          icon={<MaterialCommunityIcons name="lock-outline" size={22} color="#807a7a" />}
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

      {/* Confirm Password */}
      <View style={[globalStyles.section]}>
        <InputComponent
          placeholder="Xác nhận mật khẩu"
          secureTextEntry={!showConfirm}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          icon={<MaterialCommunityIcons name="lock-outline" size={22} color="#807a7a" />}
          rightIcon={
            <MaterialDesignIcons
              name={showConfirm ? 'eye-outline' : 'eye-off-outline'}
              size={22}
              color="#807a7a"
            />
          }
          onRightIconPress={() => setShowConfirm(!showConfirm)}
        />
      </View>

      {/* Button */}
      <View style={[globalStyles.section, { width: '100%', alignItems: 'center' }]}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleConfirm}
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
            Xác nhận
          </Text>
        </TouchableOpacity>
      </View>

      {/* Success Modal */}
      <ModalForgotPassword
        visible={modalVisible}
        title="Thành công!"
        message="Mật khẩu của bạn đã được thay đổi thành công."
        buttonText="Đăng nhập"
        onClose={() => setModalVisible(false)}
        onPress={() => {
          setModalVisible(false);
          navigation.navigate('LoginScreen');
        }}
      />
    </View>
  );
};

export default ResetPassword;
