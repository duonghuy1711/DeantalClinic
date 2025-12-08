import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  RefreshControl,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { TreatmentPlan } from '../../types/treatment';
import treatmentApi from '../../api/treatmentApi';

const TreatmentPlanScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const routePatientId = (route.params as any)?.patientId as number | undefined;
  const [treatmentPlans, setTreatmentPlans] = useState<TreatmentPlan[]>([]);
  const [patientId, setPatientId] = useState<number>(routePatientId ?? 8); // default 8, can be overridden by route
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTreatmentPlans();
  }, [patientId]);

  const loadTreatmentPlans = async () => {
    setLoading(true);
    try {
      const response = await treatmentApi.getByPatientId(patientId);
      if (response.data.success) {
        setTreatmentPlans(response.data.data);
      } else {
        Alert.alert('Lỗi', response.data.message || 'Không thể tải dữ liệu');
      }
    } catch (error) {
      console.log('Error loading treatment plans:', error);
      Alert.alert('Lỗi', 'Không thể tải danh sách kế hoạch điều trị');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTreatmentPlans();
    setRefreshing(false);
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
      month: 'short',
      year: 'numeric',
    });
  };

  const getStatusColor = (status: number) => {
    switch (status) {
      case 0:
        return '#ffc107'; // Pending
      case 1:
        return '#28a745'; // In Progress
      case 2:
        return '#6c757d'; // Completed
      case 3:
        return '#dc3545'; // Cancelled
      default:
        return '#6c757d';
    }
  };

  const getStatusText = (status: number) => {
    switch (status) {
      case 0:
        return 'Chờ xử lý';
      case 1:
        return 'Đang điều trị';
      case 2:
        return 'Hoàn thành';
      case 3:
        return 'Đã hủy';
      default:
        return 'Không xác định';
    }
  };

  const renderTreatmentPlanItem = ({ item }: { item: TreatmentPlan }) => (
    <TouchableOpacity 
      style={styles.planCard}
      onPress={() => {
        // Navigate to detail screen with full plan to avoid refetch
        (navigation as any).navigate('TreatmentDetailScreen', { planId: item.id, plan: item });
      }}
    >
      <View style={styles.planHeader}>
        <View style={styles.planInfo}>
          <Text style={styles.planName}>{item.name}</Text>
          <Text style={styles.serviceName}>{item.service.name}</Text>
          <Text style={styles.totalCost}>{formatPrice(item.total_cost)}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
        </View>
      </View>

      <View style={styles.planDetails}>
        <View style={styles.doctorInfo}>
          <Ionicons name="person-outline" size={16} color="#666" />
          <Text style={styles.doctorName}>{item.doctor.full_name}</Text>
        </View>
        <View style={styles.dateInfo}>
          <View style={styles.dateItem}>
            <Ionicons name="calendar-outline" size={16} color="#666" />
            <Text style={styles.dateText}>Bắt đầu: {formatDate(item.start_date)}</Text>
          </View>
          <View style={styles.dateItem}>
            <Ionicons name="calendar-outline" size={16} color="#666" />
            <Text style={styles.dateText}>Kết thúc: {formatDate(item.end_date)}</Text>
          </View>
        </View>
        <View style={styles.sessionsInfo}>
          <Ionicons name="medical-outline" size={16} color="#666" />
          <Text style={styles.sessionsText}>
            {item.sessions.length} buổi điều trị
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="medical-outline" size={64} color="#ccc" />
      <Text style={styles.emptyText}>Chưa có kế hoạch điều trị nào</Text>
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

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Kế hoạch điều trị</Text>
        {/* Simple test toggle for patient 8/9 */}
        <View style={styles.idSwitcher}>
          <TouchableOpacity
            style={[styles.idBtn, patientId === 8 && styles.idBtnActive]}
            onPress={() => setPatientId(8)}
          >
            <Text style={[styles.idBtnText, patientId === 8 && styles.idBtnTextActive]}>ID 8</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.idBtn, patientId === 9 && styles.idBtnActive]}
            onPress={() => setPatientId(9)}
          >
            <Text style={[styles.idBtnText, patientId === 9 && styles.idBtnTextActive]}>ID 9</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={treatmentPlans}
        renderItem={renderTreatmentPlanItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />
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
  idSwitcher: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  idBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 14,
    marginLeft: 8,
    backgroundColor: '#fff',
  },
  idBtnActive: {
    borderColor: '#0066cc',
    backgroundColor: '#f0f8ff',
  },
  idBtnText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  idBtnTextActive: {
    color: '#0066cc',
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
  listContainer: {
    padding: 16,
  },
  planCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  planInfo: {
    flex: 1,
  },
  planName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  serviceName: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  totalCost: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0066cc',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '500',
  },
  planDetails: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 12,
  },
  doctorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  doctorName: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  dateInfo: {
    marginBottom: 8,
  },
  dateItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  dateText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  sessionsInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sessionsText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
  },
});

export default TreatmentPlanScreen;
