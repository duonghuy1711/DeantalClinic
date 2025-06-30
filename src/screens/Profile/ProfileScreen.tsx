import { View, Text, Image, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import React from 'react';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';

const ProfileScreen = () => {
  const profileOptions = [
    { label: 'My profile', icon: 'person-outline' },
    { label: 'Favourites', icon: 'heart-outline' },
    { label: 'Privacy policy', icon: 'shield-checkmark-outline' },
    { label: 'Settings', icon: 'settings-outline' },
    { label: 'About us', icon: 'information-circle-outline' },
    { label: 'Log Out', icon: 'log-out-outline' },
  ];
 
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Profile</Text>

      <View style={styles.profileSection}>
        <Image
          source={require('../../assets/images/avatar.png')} // thay ảnh avatar bạn cần
          style={styles.avatar}
        />
        <View style={{ marginLeft: 12 }}>
          <Text style={styles.name}>Dev Cooper</Text>
          <Text style={styles.email}>devcooper@gmail.com</Text>
        </View>
      </View>

      {profileOptions.map((item, index) => (
        <TouchableOpacity key={index} style={styles.optionCard}>
          <View style={styles.optionLeft}>
            <Ionicons name={item.icon} size={20} color="#000" />
            <Text style={styles.optionText}>{item.label}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#888" />
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  container: {
    paddingVertical: 20,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    flexGrow: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    alignSelf: 'center',
  },
  profileSection: {
    marginTop: 50,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },
  email: {
    fontSize: 14,
    color: '#888',
    marginTop: 2,
  },
  optionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fafafa',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#eee',
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionText: {
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 12,
    color: '#000',
  },
});
