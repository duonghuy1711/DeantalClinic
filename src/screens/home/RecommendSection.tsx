import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import serviceApi from '../../api/serviceApi';
import { globalStyles } from '../../constants/globalStyles';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { DentalService } from '../../types/booking';
import { toggleFavorite, FavoriteService, getFavorites } from '../../utils/favoritesStorage';
import ServiceCard from '../../components/ServiceCard';
import { stripHtmlTags } from '../../utils/htmlUtils';
import { scale, verticalScale } from '../../utils/scale';
import { saveSelectedServicePreference } from '../../utils/selectedServiceStorage';

// Service images mapping
const serviceImages = [
  require('../../assets/images/Cavityfilling.png'),
  require('../../assets/images/Deepcleaning.png'),
  require('../../assets/images/Dentalbonding.png'),
  require('../../assets/images/Dentalcheckup.png'),
  require('../../assets/images/Dentaltrauma.png'),
  require('../../assets/images/Emergency.png'),
  require('../../assets/images/Gumdepigmentiation.png'),
  require('../../assets/images/Gumsurgery.png'),
  require('../../assets/images/Toothbonding.png'),
  require('../../assets/images/Toothpain.png'),
  require('../../assets/images/Toothremoval.png'),
  require('../../assets/images/Brokentooth.png'),
];

type Service = {
  id: number;
  name: string;
  description?: string;
  price?: number;
};
  
  const RecommendSection = ({ navigation }: any) => {
    const [services, setServices] = useState<Service[]>([]);
    const [favoriteIds, setFavoriteIds] = useState<Set<number>>(new Set());
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
      const fetchServices = async () => {
        setLoading(true);
        setError(null);
        try {
          const token = await AsyncStorage.getItem('@access_token');
          if (!token) {
            setError('Bạn chưa đăng nhập');
            setServices([]);
            return;
          }
          const res = await serviceApi.getAll();
          setServices(res?.data?.data || []);
        } catch (e: any) {
          const status = e?.response?.status;
          if (status === 401 || status === 403) {
            setError('Phiên đăng nhập hết hạn hoặc không hợp lệ. Vui lòng đăng nhập lại.');
          } else {
            setError(e?.response?.data?.message || 'Không tải được danh sách dịch vụ');
          }
        } finally {
          setLoading(false);
        }
      };
      fetchServices();
    }, []);

    useEffect(() => {
      const loadFavorites = async () => {
        const favs = await getFavorites();
        setFavoriteIds(new Set(favs.map(f => f.id)));
      };
      loadFavorites();
    }, []);
  
    // Convert API service to DentalService format and navigate to booking
    const handleServicePress = async (item: Service) => {
      try {
        // Convert API service to DentalService format
        const dentalService: DentalService = {
          id: item.id.toString(),
          name: item.name,
          description: stripHtmlTags(item.description || 'Dịch vụ nha khoa chất lượng cao'),
          price: item.price || 0,
          duration: 60, // Default duration
          category: 'General',
          image: serviceImages[item.id % serviceImages.length], // Assign image based on ID
        };

        try {
          await saveSelectedServicePreference(dentalService, 'recommend_section');
        } catch (storageError) {
          console.log('Error storing selected service from RecommendSection:', storageError);
        }

        // Navigate directly to SelectBranch with the selected service
        (navigation as any).navigate('SelectBranch', { 
          service: dentalService 
        });
      } catch (error) {
        console.log('Error navigating to booking:', error);
        // Fallback: navigate to SelectService
        (navigation as any).navigate('SelectService');
      }
    };

    const renderItem = ({ item }: any) => {
      const liked = favoriteIds.has(item.id);
      const onToggle = async () => {
        const fav: FavoriteService = { id: item.id, name: item.name, description: item.description, price: item.price };
        const updated = await toggleFavorite(fav);
        setFavoriteIds(new Set(updated.map(f => f.id)));
      };

      return (
        <ServiceCard
          item={{
            id: item.id,
            name: item.name,
            description: stripHtmlTags(item.description || ''),
            price: item.price,
            image: serviceImages[item.id % serviceImages.length],
          }}
          layout="grid"
          liked={liked}
          onToggleFavorite={onToggle}
          onPress={() => handleServicePress(item)}
          showBadge={true}
          badgeText="Đề xuất"
        />
      );
    };
  
    return (
      <SafeAreaView 
        style={[globalStyles.container]} 
        edges={['top', 'bottom']}
      >
        {/* Header */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingTop: Platform.OS === 'ios' ? verticalScale(8) : verticalScale(12),
            paddingBottom: verticalScale(12),
            paddingHorizontal: scale(16),
            backgroundColor: '#fff',
            borderBottomWidth: 1,
            borderBottomColor: '#e8e8e8',
          }}
        >
          {/* Nút quay lại */}
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#807a7a" />
          </TouchableOpacity>

          {/* Tiêu đề căn giữa */}
          <View style={{ flex: 1, alignItems: 'center', marginRight: 24 }}>
            <Text style={{ fontSize: 18, fontWeight: '600' }}>
              Đề xuất cho bạn
            </Text>
          </View>
        </View>

        {/* Content */}
        {loading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#00b4d8" />
          </View>
        ) : error ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: scale(16) }}>
            <Text style={{ color: 'red', fontSize: 16 }}>{error}</Text>
          </View>
        ) : (
          <FlatList
            data={services}
            numColumns={2}
            keyExtractor={(item: Service) => String(item.id)}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            columnWrapperStyle={{
              justifyContent: 'space-between',
              paddingHorizontal: scale(16),
              marginBottom: verticalScale(16),
            }}
            contentContainerStyle={{
              paddingTop: verticalScale(16),
              paddingBottom: Platform.OS === 'ios' ? verticalScale(100) : verticalScale(80), // Extra padding for safe area
            }}
          />
        )}
      </SafeAreaView>
    );
  };

const styles = StyleSheet.create({});

export default RecommendSection;
