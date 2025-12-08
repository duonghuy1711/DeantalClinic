import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';

const TestNavigationScreen = () => {
  const navigation = useNavigation();

  const testNavigation = () => {
    Alert.alert(
      'Test Navigation',
      'Bạn muốn test navigation nào?',
      [
        {
          text: 'SelectService',
          onPress: () => {
            try {
              (navigation as any).navigate('SelectService');
            } catch (error) {
              Alert.alert('Error', `Navigation failed: ${error}`);
            }
          },
        },
        {
          text: 'MyBookingScreen',
          onPress: () => {
            try {
              (navigation as any).navigate('MyBookingScreen');
            } catch (error) {
              Alert.alert('Error', `Navigation failed: ${error}`);
            }
          },
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Test Navigation</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>Navigation Test</Text>
        <Text style={styles.subtitle}>
          Nhấn nút bên dưới để test navigation
        </Text>

        <TouchableOpacity style={styles.testButton} onPress={testNavigation}>
          <Text style={styles.testButtonText}>Test Navigation</Text>
        </TouchableOpacity>

        <View style={styles.infoContainer}>
          <Text style={styles.infoTitle}>Hướng dẫn:</Text>
          <Text style={styles.infoText}>
            1. Nhấn "Test Navigation"{'\n'}
            2. Chọn "SelectService" để test đặt lịch{'\n'}
            3. Nếu lỗi sẽ hiển thị thông báo
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  content: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 32,
  },
  testButton: {
    backgroundColor: '#0066cc',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 32,
  },
  testButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  infoContainer: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});

export default TestNavigationScreen;
