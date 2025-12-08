import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Dimensions,
  Animated,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import serviceApi from '../../api/serviceApi';
import { globalStyles } from '../../constants/globalStyles';
import RatingStars from '../../components/RatingStars';
import ModalServiceReviews from '../../modal/ModalServiceReviews';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { DentalService } from '../../types/booking';
import { toggleFavorite, FavoriteService, getFavorites } from '../../utils/favoritesStorage';
import { stripHtmlTags } from '../../utils/htmlUtils';
import { saveSelectedServicePreference } from '../../utils/selectedServiceStorage';
import ServiceCard from '../../components/ServiceCard';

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

const RecommendScreen = ({ navigation, searchQuery = '' }: any) => {
  const [services, setServices] = useState<Service[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const animatedItemIds = useRef<Set<number>>(new Set());
  const shimmer = useRef(new Animated.Value(0)).current;

  // Filter services based on search query
  const filteredServices = React.useMemo(() => {
    if (!searchQuery.trim()) {
      return services;
    }
    const query = searchQuery.toLowerCase().trim();
    return services.filter((service) => {
      const name = (service.name || '').toLowerCase();
      const description = stripHtmlTags(service.description || '').toLowerCase();
      return name.includes(query) || description.includes(query);
    });
  }, [services, searchQuery]);

  useEffect(() => {
    const fetchServices = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = await AsyncStorage.getItem('@access_token');
        console.log('Token exists:', !!token);
        
        if (!token) {
          setError('Bạn chưa đăng nhập');
          setServices([]);
          return;
        }
        
        console.log('Fetching services...');
        const res = await serviceApi.getAll();
        console.log('API Response:', res?.data);
        
        const apiServices = res?.data?.data || [];
        console.log('Services count:', apiServices.length);
        
        setServices(apiServices);
      } catch (e: any) {
        console.log('Error fetching services:', e);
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
    if (loading) {
      shimmer.setValue(0);
      Animated.loop(
        Animated.timing(shimmer, { toValue: 1, duration: 1200, useNativeDriver: true })
      ).start();
    }
  }, [loading, shimmer]);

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
        await saveSelectedServicePreference(dentalService, 'home_recommend_slider');
      } catch (storageError) {
        console.log('Error storing selected service from RecommendScreen:', storageError);
      }

      // Navigate directly to SelectDoctor with the selected service
      (navigation as any).navigate('SelectBranch', { 
        service: dentalService 
      });
    } catch (error) {
      console.log('Error navigating to booking:', error);
      // Fallback: navigate to SelectService
      (navigation as any).navigate('SelectService');
    }
  };

  // Animated ServiceCard wrapper
  const AnimatedServiceCard = React.memo(({ item, index, liked, onToggle, handleServicePress }: any) => {
    const shouldAnimate = !animatedItemIds.current.has(item.id);
    const fadeAnim = useRef(new Animated.Value(shouldAnimate ? 0 : 1)).current;
    const slideAnim = useRef(new Animated.Value(shouldAnimate ? 50 : 0)).current;
    const scaleAnim = useRef(new Animated.Value(shouldAnimate ? 0.95 : 1)).current;
    const animationCompleted = useRef(!shouldAnimate);

    useEffect(() => {
      if (shouldAnimate && !animationCompleted.current) {
        animatedItemIds.current.add(item.id);
        animationCompleted.current = true;
        const delay = index * 100; // Stagger effect
        
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 600,
            delay,
            useNativeDriver: true,
          }),
          Animated.spring(slideAnim, {
            toValue: 0,
            tension: 50,
            friction: 7,
            delay,
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: 600,
            delay,
            useNativeDriver: true,
          }),
        ]).start();
      }
    }, [shouldAnimate, item.id, index]);

    const cardContent = (
      <ServiceCard
        item={{
          id: item.id,
          name: item.name,
          description: stripHtmlTags(item.description || ''),
          price: item.price,
          image: serviceImages[item.id % serviceImages.length],
        }}
        layout="horizontal"
        liked={liked}
        onToggleFavorite={onToggle}
        onPress={() => handleServicePress(item)}
        showBadge={true}
        badgeText="Đề xuất"
      />
    );

    // Nếu animation đã hoàn thành, render View thường để tránh re-animate
    if (animationCompleted.current) {
      return <View style={styles.cardWrapper}>{cardContent}</View>;
    }

    return (
      <Animated.View
        style={[
          styles.cardWrapper,
          {
            opacity: fadeAnim,
            transform: [
              { translateX: slideAnim },
              { scale: scaleAnim },
            ],
          },
        ]}
      >
        {cardContent}
      </Animated.View>
    );
  });

  const renderItem = ({ item, index }: any) => {
    const liked = favoriteIds.has(item.id);
    const onToggle = async () => {
      const fav: FavoriteService = { id: item.id, name: item.name, description: stripHtmlTags(item.description || ''), price: item.price };
      const updated = await toggleFavorite(fav);
      setFavoriteIds(new Set(updated.map(f => f.id)));
    };

    return (
      <AnimatedServiceCard
        item={item}
        index={index}
        liked={liked}
        onToggle={onToggle}
        handleServicePress={handleServicePress}
      />
    );
  };

  return (
    <View style={[globalStyles.section]}>
      {/* Section header */}
      <View style={[globalStyles.row, styles.categoryHeader]}>
        <Text style={styles.sectionTitle}>Đề xuất cho bạn</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('Home', { screen: 'RecommendSection' })}
        >
          <Text style={[styles.sectionTitle, styles.viewAll]}>Xem tất cả</Text>
        </TouchableOpacity>
      </View>

      {/* Horizontal FlatList */}
      {loading ? (
        <ActivityIndicator style={{ marginTop: 12 }} />
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity 
            style={styles.retryButton}
            onPress={() => {
              setError(null);
              // Re-fetch services
              const fetchServices = async () => {
                setLoading(true);
                try {
                  const token = await AsyncStorage.getItem('@access_token');
                  if (!token) {
                    setError('Bạn chưa đăng nhập');
                    return;
                  }
                  const res = await serviceApi.getAll();
                  setServices(res?.data?.data || []);
                } catch (e: any) {
                  setError(e?.response?.data?.message || 'Không tải được danh sách dịch vụ');
                } finally {
                  setLoading(false);
                }
              };
              fetchServices();
            }}
          >
            <Text style={styles.retryButtonText}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      ) : filteredServices.length === 0 && searchQuery.trim() ? (
        <View style={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: 10 }}>
          <Text style={{ color: '#666', fontSize: 14, textAlign: 'center' }}>
            Không tìm thấy dịch vụ nào với từ khóa "{searchQuery}"
          </Text>
        </View>
      ) : services.length === 0 ? (
        <Text style={styles.emptyText}>Không có dịch vụ nào</Text>
      ) : (
        <>
          {loading ? (
            <View style={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: 10 }}>
              <View style={{ flexDirection: 'row' }}>
                {[1,2,3].map((i) => (
                  <View key={i} style={styles.skeletonCard}>
                    <View style={styles.skeletonImage} />
                    <View style={{ padding: 12 }}>
                      <View style={styles.skeletonTitle} />
                      <View style={styles.skeletonLine} />
                      <View style={[styles.skeletonLine, { width: '60%' }]} />
                    </View>
                    <Animated.View
                      style={[
                        styles.skeletonShimmer,
                        { transform: [{ translateX: shimmer.interpolate({ inputRange: [0,1], outputRange: [-160, 160] }) }] },
                      ]}
                    />
                  </View>
                ))}
              </View>
            </View>
          ) : (
            <FlatList
              data={filteredServices}
              horizontal
              keyExtractor={(item: Service) => String(item.id)}
              renderItem={renderItem}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: 10 }}
            />
          )}
        </>
      )}

      {/* Modal vẫn giữ để tái sử dụng khi có API review, nhưng không còn nút mở trực tiếp */}
      <ModalServiceReviews
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        serviceName={selectedService?.name || ''}
        averageRating={5}
        totalReviews={3}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  categoryHeader: {
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 0,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    letterSpacing: 0.2,
  },
  viewAll: {
    color: '#00b4d8',
    fontSize: 15,
    fontWeight: '600',
  },
  cardWrapper: {
    marginRight: 12,
  },
  errorContainer: {
    marginTop: 12,
    padding: 16,
    backgroundColor: '#fff3cd',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ffeaa7',
  },
  errorText: {
    color: '#856404',
    fontSize: 14,
    marginBottom: 8,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#00b4d8',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignSelf: 'center',
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  emptyText: {
    color: '#666',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 20,
  },
  skeletonCard: {
    width: 280,
    height: 220,
    backgroundColor: '#f2f3f5',
    borderRadius: 16,
    overflow: 'hidden',
    marginRight: 12,
    position: 'relative',
  },
  skeletonImage: {
    height: 140,
    backgroundColor: '#e6e8eb',
  },
  skeletonTitle: {
    height: 18,
    backgroundColor: '#e6e8eb',
    borderRadius: 8,
    marginBottom: 8,
    width: '70%',
  },
  skeletonLine: {
    height: 12,
    backgroundColor: '#e6e8eb',
    borderRadius: 8,
    marginBottom: 8,
    width: '90%',
  },
  skeletonShimmer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 120,
    backgroundColor: 'rgba(255,255,255,0.4)',
    opacity: 0.7,
  },
});

export default React.memo(RecommendScreen);
