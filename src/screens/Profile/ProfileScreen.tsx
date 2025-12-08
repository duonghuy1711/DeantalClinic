import { View, Text, Image, StyleSheet, TouchableOpacity, ScrollView, Alert, SafeAreaView, StatusBar, Platform, ImageBackground } from 'react-native';
import React, { useEffect, useState, useCallback } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ms, scale, verticalScale } from '../../utils/scale';
import { useFocusEffect } from '@react-navigation/native';

const ProfileScreen = ({ navigation, setIsLoggedIn }: any) => {
  const insets = useSafeAreaInsets();
  const [fullName, setFullName] = useState<string>('');
  const [email, setEmail] = useState<string>('');

  useEffect(() => {
    loadProfile();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [])
  );

  const loadProfile = async () => {
    try {
      // Đọc thông tin từ AsyncStorage
      const storedName = await AsyncStorage.getItem('@user_full_name');
      const storedEmail = await AsyncStorage.getItem('@user_email');
      if (storedName) setFullName(storedName);
      if (storedEmail) setEmail(storedEmail);
    } catch (error) {
      console.log('Lỗi khi load profile:', error);
    }
  };

  const profileOptions = [
    { label: 'Hồ sơ của tôi', icon: 'person-outline', action: 'myProfile' },
    { label: 'Hồ sơ bệnh án', icon: 'document-text-outline', action: 'medicalRecord' },
    { label: 'Yêu thích', icon: 'heart-outline', action: 'favorites' },
    { label: 'Chính sách bảo mật', icon: 'shield-checkmark-outline', action: 'privacy' },
    { label: 'Đăng xuất', icon: 'log-out-outline', action: 'logout' },
  ];

  const handleOptionPress = (action: string) => {
    switch (action) {
      case 'myProfile':
        navigation.navigate('MyProfile');
        break;
      case 'medicalRecord':
        navigation.navigate('MedicalRecord');
        break;
      case 'favorites':
        navigation.navigate('Favorites');
        break;
      case 'privacy':
        navigation.navigate('TermsPolicy');
        break;
      case 'logout':
        confirmLogout();
        break;
      default:
        break;
    }
  };

  const confirmLogout = () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc muốn đăng xuất?', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Đăng xuất', style: 'destructive', onPress: handleLogout },
    ]);
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('@access_token');
      setIsLoggedIn(false);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể đăng xuất');
    }
  };

  return (
    <ImageBackground 
      source={require('../../../assets/image.png')} 
      style={{ flex: 1 }}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" translucent={Platform.OS === 'android'} />
      
      {/* Header */}
      <View style={[
        styles.header,
        { paddingTop: (Platform.OS === 'android' ? insets.top : 0) + verticalScale(6) }
      ]}>
        <Text style={styles.headerTitle}>Quản lý tài khoản</Text>
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Section */}
        <View style={styles.profileSection}>
          <View style={styles.avatarWrapper}>
            <Image
              source={require('../../assets/images/avatar.png')}
              style={styles.avatar}
            />
            <View style={styles.avatarBadge} />
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.name}>{fullName || 'Người dùng'}</Text>
            <Text style={styles.email}>{email || ''}</Text>
          </View>
        </View>

        {/* Options List */}
        <View style={styles.optionsContainer}>
          {profileOptions.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.optionCard,
                item.action === 'logout' && styles.logoutCard,
              ]}
              onPress={() => handleOptionPress(item.action)}
              activeOpacity={0.7}
            >
              <View style={styles.optionLeft}>
                <View style={[
                  styles.iconContainer,
                  item.action === 'logout' && styles.logoutIconContainer,
                ]}>
                  <Ionicons 
                    name={item.icon} 
                    size={20} 
                    color={item.action === 'logout' ? '#e57373' : '#00b4d8'} 
                  />
                </View>
                <Text style={[
                  styles.optionText,
                  item.action === 'logout' && styles.logoutText,
                ]}>
                  {item.label}
                </Text>
              </View>
              <Ionicons 
                name="chevron-forward" 
                size={18} 
                color={item.action === 'logout' ? '#e57373' : '#999'} 
              />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
      </SafeAreaView>
    </ImageBackground>
  );
};

export default ProfileScreen;


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  header: {
    paddingHorizontal: scale(20),
    paddingBottom: verticalScale(16),
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e8e8e8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  headerTitle: {
    fontSize: ms(26),
    fontWeight: '800',
    color: '#1a1a1a',
    letterSpacing: 0.5,
  },
  scrollContent: {
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(20),
    paddingBottom: verticalScale(32),
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: scale(20),
    borderRadius: scale(16),
    marginBottom: verticalScale(24),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#e8e8e8',
  },
  avatarWrapper: {
    position: 'relative',
    marginRight: scale(14),
  },
  avatar: {
    width: scale(72),
    height: scale(72),
    borderRadius: scale(36),
    borderWidth: 3,
    borderColor: '#fff',
  },
  avatarBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#4ade80',
    borderWidth: 2.5,
    borderColor: '#fff',
  },
  userInfo: {
    flex: 1,
  },
  name: {
    fontSize: ms(22),
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  email: {
    fontSize: ms(15),
    color: '#666',
    fontWeight: '400',
    lineHeight: 20,
  },
  optionsContainer: {
    marginTop: verticalScale(8),
  },
  optionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: scale(14),
    padding: scale(16),
    marginBottom: scale(12),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#e8e8e8',
  },
  logoutCard: {
    marginTop: verticalScale(8),
    borderColor: '#f0f0f0',
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    backgroundColor: '#e0f7fa',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(12),
  },
  logoutIconContainer: {
    backgroundColor: '#fff3f0',
  },
  optionText: {
    fontSize: ms(16),
    fontWeight: '500',
    color: '#1a1a1a',
    letterSpacing: 0.2,
  },
  logoutText: {
    color: '#e57373',
    fontWeight: '600',
  },
});
