import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { TreatmentPlan, TreatmentSession } from '../../types/treatment';
import treatmentApi from '../../api/treatmentApi';

const TreatmentDetailScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { planId, plan } = (route.params as any) || {};
  
  const [treatmentPlan, setTreatmentPlan] = useState<TreatmentPlan | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Prefer plan passed from navigation to avoid 401 on refetch
    if (plan) {
      setTreatmentPlan(plan as TreatmentPlan);
      setLoading(false);
      return;
    }
    if (planId) {
      loadTreatmentPlan();
    } else {
      setLoading(false);
    }
  }, [planId, plan]);

  const loadTreatmentPlan = async () => {
    setLoading(true);
    try {
      const response = await treatmentApi.getById(planId);
      if (response.data.success) {
        setTreatmentPlan(response.data.data);
      } else {
        Alert.alert('Lỗi', response.data.message || 'Không thể tải dữ liệu');
      }
    } catch (error) {
      console.log('Error loading treatment plan:', error);
      Alert.alert('Lỗi', 'Không thể tải chi tiết kế hoạch điều trị');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatTime = (timeString: string) => {
    return timeString.substring(0, 5); // HH:MM
  };

  const getStatusColor = (status: number) => {
    switch (status) {
      case 1:
        return '#ffc107'; // Scheduled
      case 2:
        return '#28a745'; // Completed
      case 3:
        return '#dc3545'; // Cancelled
      case 4:
        return '#6c757d'; // No Show
      default:
        return '#6c757d';
    }
  };

  const getStatusText = (status: number) => {
    switch (status) {
      case 1:
        return 'Đã lên lịch';
      case 2:
        return 'Hoàn thành';
      case 3:
        return 'Đã hủy';
      case 4:
        return 'Không đến';
      default:
        return 'Không xác định';
    }
  };

  const renderSessionItem = (session: TreatmentSession, index: number) => (
    <View key={session.id} style={styles.sessionCard}>
      <View style={styles.sessionHeader}>
        <View style={styles.sessionNumber}>
          <Text style={styles.sessionNumberText}>{index + 1}</Text>
        </View>
        <View style={styles.sessionInfo}>
          <Text style={styles.sessionName}>{session.name}</Text>
          <Text style={styles.sessionDuration}>{session.duration} phút</Text>
        </View>
        <View style={[styles.sessionStatus, { backgroundColor: getStatusColor(session.status) }]}>
          <Text style={styles.sessionStatusText}>{getStatusText(session.status)}</Text>
        </View>
      </View>
      
      <View style={styles.sessionDetails}>
        <View style={styles.sessionDetailItem}>
          <Ionicons name="calendar-outline" size={16} color="#666" />
          <Text style={styles.sessionDetailText}>{formatDate(session.session_date)}</Text>
        </View>
        <View style={styles.sessionDetailItem}>
          <Ionicons name="time-outline" size={16} color="#666" />
          <Text style={styles.sessionDetailText}>{formatTime(session.session_time)}</Text>
        </View>
        <View style={styles.sessionDetailItem}>
          <Ionicons name="cash-outline" size={16} color="#666" />
          <Text style={styles.sessionDetailText}>{formatPrice(session.cost)}</Text>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0066cc" />
          <Text style={styles.loadingText}>Đang tải...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!treatmentPlan) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Không tìm thấy kế hoạch điều trị</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chi tiết điều trị</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Plan Overview */}
        <View style={styles.overviewCard}>
          <Text style={styles.planTitle}>{treatmentPlan.name}</Text>
          <Text style={styles.serviceName}>{treatmentPlan.service.name}</Text>
          <Text style={styles.totalCost}>{formatPrice(treatmentPlan.total_cost)}</Text>
          
          <View style={styles.overviewDetails}>
            <View style={styles.overviewItem}>
              <Ionicons name="person-outline" size={20} color="#0066cc" />
              <Text style={styles.overviewText}>{treatmentPlan.doctor.full_name}</Text>
            </View>
            <View style={styles.overviewItem}>
              <Ionicons name="location-outline" size={20} color="#0066cc" />
              <Text style={styles.overviewText}>{treatmentPlan.branch.name}</Text>
            </View>
            <View style={styles.overviewItem}>
              <Ionicons name="calendar-outline" size={20} color="#0066cc" />
              <Text style={styles.overviewText}>
                {formatDate(treatmentPlan.start_date)} - {formatDate(treatmentPlan.end_date)}
              </Text>
            </View>
          </View>
        </View>

        {/* Patient Info */}
        <View style={styles.infoCard}>
          <Text style={styles.cardTitle}>Thông tin bệnh nhân</Text>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Họ tên:</Text>
            <Text style={styles.infoValue}>{treatmentPlan.patient.full_name}</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Số điện thoại:</Text>
            <Text style={styles.infoValue}>{treatmentPlan.patient.phone}</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Email:</Text>
            <Text style={styles.infoValue}>{treatmentPlan.patient.email}</Text>
          </View>
        </View>

        {/* Sessions */}
        <View style={styles.sessionsCard}>
          <Text style={styles.cardTitle}>Lịch trình điều trị ({treatmentPlan.sessions.length} buổi)</Text>
          {treatmentPlan.sessions.map((session, index) => renderSessionItem(session, index))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#999',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  overviewCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  planTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginBottom: 8,
  },
  serviceName: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  totalCost: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0066cc',
    marginBottom: 16,
  },
  overviewDetails: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 16,
  },
  overviewItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  overviewText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 12,
    flex: 1,
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  infoItem: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    width: 100,
  },
  infoValue: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  sessionsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sessionCard: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  sessionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  sessionNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#0066cc',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  sessionNumberText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  sessionInfo: {
    flex: 1,
  },
  sessionName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  sessionDuration: {
    fontSize: 12,
    color: '#666',
  },
  sessionStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  sessionStatusText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '500',
  },
  sessionDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sessionDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  sessionDetailText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
});

export default TreatmentDetailScreen;
