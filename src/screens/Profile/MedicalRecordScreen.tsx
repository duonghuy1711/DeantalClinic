import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  Platform,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import medicalRecordApi, { MedicalRecord } from '../../api/medicalRecordApi';
import { ms, scale, verticalScale } from '../../utils/scale';

const MedicalRecordScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [record, setRecord] = useState<MedicalRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMedicalRecords();
  }, []);

  const fetchMedicalRecords = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await AsyncStorage.getItem('@access_token');
      if (!token) {
        setError('Bạn chưa đăng nhập');
        setRecord(null);
        return;
      }

      const response = await medicalRecordApi.getByPatientId();
      console.log('Medical record response:', response?.data);
      const data = response?.data?.data;
      if (data) {
        setRecord(data);
      } else {
        setRecord(null);
      }
    } catch (e: any) {
      console.log('Error fetching medical records:', e);
      const status = e?.response?.status;
      if (status === 401 || status === 403) {
        setError('Phiên đăng nhập hết hạn hoặc không hợp lệ. Vui lòng đăng nhập lại.');
      } else {
        setError(e?.response?.data?.message || 'Không tải được hồ sơ bệnh án');
      }
      setRecord(null);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  const renderRecordCard = (record: MedicalRecord) => {
    return (
      <View style={styles.recordCard}>
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <View style={styles.iconContainer}>
              <Ionicons name="document-text" size={20} color="#00b4d8" />
            </View>
            <View style={styles.cardHeaderText}>
              <Text style={styles.cardTitle}>Hồ sơ bệnh án</Text>
              {record.patient && (
                <Text style={styles.cardSubtitle}>{record.patient.full_name}</Text>
              )}
              {record.created_date && (
                <Text style={styles.cardDate}>{formatDate(record.created_date)}</Text>
              )}
            </View>
          </View>
        </View>

        <View style={styles.cardContent}>
          {record.patient && (
            <View style={styles.infoRow}>
              <Ionicons name="person-circle" size={18} color="#666" style={styles.infoIcon} />
              <Text style={styles.infoLabel}>Mã bệnh nhân: </Text>
              <Text style={styles.infoValue}>{record.patient.code}</Text>
            </View>
          )}

          {record.medical_history && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="medical" size={18} color="#00b4d8" />
                <Text style={styles.sectionTitle}>Tiểu sử bệnh</Text>
              </View>
              <Text style={styles.sectionContent}>{record.medical_history}</Text>
            </View>
          )}

          {record.allergies && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="warning" size={18} color="#ff9800" />
                <Text style={styles.sectionTitle}>Dị ứng</Text>
              </View>
              <Text style={styles.sectionContent}>{record.allergies}</Text>
            </View>
          )}

          {record.current_medications && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="flask" size={18} color="#4caf50" />
                <Text style={styles.sectionTitle}>Thuốc đang sử dụng</Text>
              </View>
              <Text style={styles.sectionContent}>{record.current_medications}</Text>
            </View>
          )}

          {record.dental_history && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="time" size={18} color="#9c27b0" />
                <Text style={styles.sectionTitle}>Lịch sử nha khoa</Text>
              </View>
              <Text style={styles.sectionContent}>{record.dental_history}</Text>
            </View>
          )}

          {record.updated_date && (
            <View style={styles.footer}>
              <Text style={styles.footerText}>
                Cập nhật lần cuối: {formatDate(record.updated_date)}
              </Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  const renderLoading = () => (
    <View style={styles.centerContainer}>
      <ActivityIndicator size="large" color="#00b4d8" />
      <Text style={styles.loadingText}>Đang tải hồ sơ bệnh án...</Text>
    </View>
  );

  const renderError = () => (
    <View style={styles.centerContainer}>
      <Ionicons name="alert-circle-outline" size={64} color="#e57373" />
      <Text style={styles.errorText}>{error}</Text>
      <TouchableOpacity
        style={styles.retryButton}
        onPress={fetchMedicalRecords}
      >
        <Text style={styles.retryButtonText}>Thử lại</Text>
      </TouchableOpacity>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.centerContainer}>
      <Ionicons name="document-outline" size={64} color="#ccc" />
      <Text style={styles.emptyText}>Chưa có hồ sơ bệnh án</Text>
      <Text style={styles.emptySubtext}>
        Hồ sơ bệnh án của bạn sẽ được hiển thị sau khi khám
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" translucent={Platform.OS === 'android'} />
      
      {/* Header */}
      <View style={[
        styles.header,
        { paddingTop: Platform.OS === 'ios' ? 12 : verticalScale(16) }
      ]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Hồ sơ bệnh án</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Content */}
      {loading ? (
        renderLoading()
      ) : error ? (
        renderError()
      ) : !record ? (
        renderEmpty()
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {renderRecordCard(record)}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Platform.OS === 'ios' ? 16 : scale(20),
    paddingBottom: Platform.OS === 'ios' ? 12 : verticalScale(16),
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E7',
  },
  backButton: {
    padding: Platform.OS === 'ios' ? 4 : scale(4),
  },
  headerTitle: {
    fontSize: Platform.OS === 'ios' ? 18 : ms(18),
    fontWeight: '600',
    color: '#000',
  },
  headerSpacer: {
    width: Platform.OS === 'ios' ? 32 : scale(32),
  },
  scrollContent: {
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(20),
    paddingBottom: verticalScale(32),
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scale(32),
  },
  loadingText: {
    marginTop: 16,
    fontSize: ms(16),
    color: '#666',
  },
  errorText: {
    marginTop: 16,
    fontSize: ms(16),
    color: '#e57373',
    textAlign: 'center',
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: '#00b4d8',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: ms(16),
    fontWeight: '600',
  },
  emptyText: {
    marginTop: 16,
    fontSize: ms(20),
    fontWeight: '600',
    color: '#999',
    textAlign: 'center',
  },
  emptySubtext: {
    marginTop: 8,
    fontSize: ms(14),
    color: '#999',
    textAlign: 'center',
  },
  recordCard: {
    backgroundColor: '#fff',
    borderRadius: scale(16),
    marginBottom: scale(16),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#e8e8e8',
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: scale(14),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    backgroundColor: '#fafafa',
  },
  cardHeaderLeft: {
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
  cardHeaderText: {
    flex: 1,
  },
  cardTitle: {
    fontSize: ms(16),
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: ms(14),
    fontWeight: '500',
    color: '#00b4d8',
    marginBottom: 2,
  },
  cardDate: {
    fontSize: ms(12),
    color: '#666',
    marginTop: 2,
  },
  cardContent: {
    padding: scale(16),
    paddingTop: scale(14),
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(12),
  },
  infoIcon: {
    marginRight: scale(8),
  },
  infoLabel: {
    fontSize: ms(15),
    color: '#666',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: ms(15),
    color: '#1a1a1a',
    flex: 1,
  },
  section: {
    marginTop: scale(14),
    paddingTop: scale(14),
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scale(10),
  },
  sectionTitle: {
    fontSize: ms(15),
    fontWeight: '600',
    color: '#1a1a1a',
    marginLeft: scale(8),
  },
  sectionContent: {
    fontSize: ms(14),
    color: '#333',
    lineHeight: 20,
    paddingLeft: scale(28),
  },
  footer: {
    marginTop: scale(16),
    paddingTop: scale(16),
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  footerText: {
    fontSize: ms(13),
    color: '#999',
    fontStyle: 'italic',
  },
});

export default MedicalRecordScreen;

