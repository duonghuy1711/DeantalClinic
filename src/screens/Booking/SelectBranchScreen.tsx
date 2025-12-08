import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  Alert,
  Animated,
  ImageBackground,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import branchApi from '../../api/branchApi';
import { Branch, DentalService } from '../../types/booking';

const SelectBranchScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { service } = route.params as { service: DentalService };
  
  const [selectedBranch, setSelectedBranch] = useState<string | null>(null);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fetchBranches();
  }, []);

  useEffect(() => {
    // Start shimmer when loading
    if (loading) {
      shimmer.setValue(0);
      Animated.loop(
        Animated.timing(shimmer, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        })
      ).start();
    }
  }, [loading, shimmer]);

  const fetchBranches = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await AsyncStorage.getItem('@access_token');
      if (!token) {
        setError('Bạn chưa đăng nhập');
        setBranches([]);
        return;
      }
      
      console.log('Fetching branches...');
      
      // Bật API call cho branches
      const ENABLE_BRANCH_API = true; // Bật API call
      
      if (ENABLE_BRANCH_API) {
        try {
          const res = await branchApi.getAllByFilter();
          console.log('Branches API Response:', res?.data);
          
          // Sửa logic mapping - API trả về data.content thay vì data trực tiếp
          const apiBranches = res?.data?.data?.content || [];
          console.log('Branches count:', apiBranches.length);
          
          // Map API data to our Branch interface
          const mappedBranches: Branch[] = apiBranches.map((branch: any) => ({
            id: branch.id?.toString() || '',
            name: branch.name || 'Chi nhánh',
            address: `${branch.street || ''}, ${branch.ward?.name || ''}, ${branch.district?.name || ''}, ${branch.province?.name || ''}`.trim(),
            phone: branch.manager?.phone || '',
            email: branch.manager?.email || '',
            description: branch.description || '',
            isActive: branch.is_active !== false,
          }));
          
          console.log('Mapped branches:', mappedBranches);
          setBranches(mappedBranches);
        } catch (apiError: any) {
          console.log('Branch API failed, using fallback data:', apiError);
          // Fallback data dựa trên branch_id từ API doctors (1 và 4)
          const fallbackBranches: Branch[] = [
            {
              id: '1',
              name: 'Cơ sở 1',
              address: 'Số 5 Đường Phúc Xá, Phường Phố Huế, Quận Hai Bà Trưng, Hà Nội',
              phone: '0347204560',
              email: 'managerbranch1@smile.bright.com.vn',
              description: 'Cơ sở chính Hệ thống phòng khám Bright Smile Dental',
              isActive: true,
            },
            {
              id: '4',
              name: 'Cơ sở 2',
              address: 'Số 5, Đường Nguyễn Trãi, Phường Máy Tơ, Quận Ngô Quyền, Hải Phòng',
              phone: '0354410241',
              email: 'managerbranch2@smile.bright.com.vn',
              description: 'Cơ sở chính Hệ thống phòng khám Bright Smile Dental',
              isActive: true,
            },
          ];
          setBranches(fallbackBranches);
        }
      } else {
        // Mock data cho testing
        console.log('Using mock branches data');
        const mockBranches: Branch[] = [
          {
            id: '1',
            name: 'Chi nhánh Quận 1',
            address: '123 Nguyễn Huệ, Quận 1, TP.HCM',
            phone: '028 1234 5678',
            email: 'q1@dentalclinic.com',
            description: 'Chi nhánh chính tại trung tâm thành phố',
            isActive: true,
          },
          {
            id: '4',
            name: 'Chi nhánh Quận 7',
            address: '456 Nguyễn Thị Thập, Quận 7, TP.HCM',
            phone: '028 8765 4321',
            email: 'q7@dentalclinic.com',
            description: 'Chi nhánh mới tại khu đô thị hiện đại',
            isActive: true,
          },
        ];
        
        setBranches(mockBranches);
      }
    } catch (e: any) {
      console.log('Error fetching branches:', e);
      const status = e?.response?.status;
      if (status === 401 || status === 403) {
        setError('Phiên đăng nhập hết hạn hoặc không hợp lệ. Vui lòng đăng nhập lại.');
      } else {
        setError(e?.response?.data?.message || 'Không tải được danh sách chi nhánh');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBranchSelect = (branchId: string) => {
    setSelectedBranch(branchId);
  };

  const handleContinue = () => {
    if (!selectedBranch) {
      Alert.alert('Thông báo', 'Vui lòng chọn chi nhánh');
      return;
    }

    const selectedBranchData = branches.find(b => b.id === selectedBranch);
    if (selectedBranchData) {
      (navigation as any).navigate('SelectDoctor', { 
        service, 
        branch: selectedBranchData 
      });
    }
  };

  const renderBranchItem = ({ item }: { item: Branch }) => (
    <TouchableOpacity
      style={[
        styles.branchItem,
        selectedBranch === item.id && styles.selectedBranchItem,
      ]}
      onPress={() => handleBranchSelect(item.id)}
    >
      <View style={styles.branchInfo}>
        <Text style={styles.branchName}>{item.name}</Text>
        <Text style={styles.branchAddress}>{item.address}</Text>
        {item.phone && (
          <Text style={styles.branchPhone}>📞 {item.phone}</Text>
        )}
        {item.description && (
          <Text style={styles.branchDescription}>{item.description}</Text>
        )}
      </View>
      <Ionicons
        name={selectedBranch === item.id ? 'radio-button-on' : 'radio-button-off'}
        size={24}
        color={selectedBranch === item.id ? '#0066cc' : '#ccc'}
      />
    </TouchableOpacity>
  );

  if (error) {
    return (
      <ImageBackground 
        source={require('../../../assets/image.png')} 
        style={{ flex: 1 }}
        resizeMode="cover"
      >
        <SafeAreaView style={styles.container}>
          <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={48} color="#ff6b6b" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchBranches}>
            <Text style={styles.retryButtonText}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
      </ImageBackground>
    );
  }

  return (
    <ImageBackground 
      source={require('../../../assets/image.png')} 
      style={{ flex: 1 }}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        
        {/* Header */}
        <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
          <Text style={styles.headerTitle}>Chọn Chi Nhánh</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Service Info */}
        <View style={styles.serviceInfo}>
          <Text style={styles.serviceName}>{service.name}</Text>
          <Text style={styles.serviceDescription}>{service.description}</Text>
        </View>

        {/* Branches List or Skeleton */}
        {loading ? (
          <View style={styles.branchesList}>
          {[1,2,3].map((i) => (
            <View key={i} style={styles.skeletonCard}>
              <View style={styles.skeletonTitle} />
              <View style={styles.skeletonLine} />
              <View style={[styles.skeletonLine, { width: '70%' }]} />
              <View style={[styles.skeletonLine, { width: '50%', marginBottom: 0 }]} />
              <Animated.View
                style={[
                  styles.shimmer,
                  {
                    transform: [
                      {
                        translateX: shimmer.interpolate({
                          inputRange: [0, 1],
                          outputRange: [-180, 180],
                        }),
                      },
                    ],
                  },
                ]}
              />
            </View>
            ))}
          </View>
        ) : (
          <FlatList
            data={branches}
            renderItem={renderBranchItem}
            keyExtractor={(item) => item.id}
            style={styles.branchesList}
            showsVerticalScrollIndicator={false}
          />
        )}

        {/* Continue Button */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[
              styles.continueButton,
              !selectedBranch && styles.disabledButton,
            ]}
            onPress={handleContinue}
            disabled={!selectedBranch}
          >
            <Text style={styles.continueButtonText}>Tiếp tục</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  errorText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#0066cc',
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  placeholder: {
    width: 40,
  },
  serviceInfo: {
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  serviceName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  serviceDescription: {
    fontSize: 14,
    color: '#666',
  },
  branchesList: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  skeletonCard: {
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#f2f3f5',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  skeletonTitle: {
    height: 18,
    width: '50%',
    backgroundColor: '#e6e8eb',
    borderRadius: 8,
    marginBottom: 12,
  },
  skeletonLine: {
    height: 12,
    width: '90%',
    backgroundColor: '#e6e8eb',
    borderRadius: 8,
    marginBottom: 10,
  },
  shimmer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 120,
    backgroundColor: 'rgba(255,255,255,0.4)',
    opacity: 0.7,
    borderRadius: 12,
  },
  branchItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  selectedBranchItem: {
    borderColor: '#cde8ff',
    backgroundColor: '#f7fbff',
  },
  branchInfo: {
    flex: 1,
    marginRight: 12,
  },
  branchName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 6,
  },
  branchAddress: {
    fontSize: 14,
    color: '#4a4a4a',
    marginBottom: 6,
    lineHeight: 20,
  },
  branchPhone: {
    fontSize: 13,
    color: '#666',
    marginBottom: 6,
  },
  branchDescription: {
    fontSize: 12,
    color: '#8c8c8c',
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  continueButton: {
    backgroundColor: '#0066cc',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default SelectBranchScreen; 