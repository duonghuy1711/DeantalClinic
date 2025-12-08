import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  FlatList,
  ActivityIndicator,
  Dimensions,
  Animated,
} from 'react-native';
import { globalStyles } from '../../constants/globalStyles';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Ionicons from 'react-native-vector-icons/Ionicons';
import serviceApi from '../../api/serviceApi';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { toggleFavorite, FavoriteService, getFavorites } from '../../utils/favoritesStorage';
import { scale } from '../../utils/scale';
import { stripHtmlTags } from '../../utils/htmlUtils';
import ServiceCard from '../../components/ServiceCard';
import { saveSelectedServicePreference } from '../../utils/selectedServiceStorage';

type Service = {
  id: number;
  name: string;
  description?: string;
  price?: number;
  duration?: number;
  is_active?: boolean;
  code?: string;
};

const PopularServicesScreen = ({ navigation, searchQuery = '' }: any) => {
  const [services, setServices] = useState<Service[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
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
        if (!token) {
          setError('Bạn chưa đăng nhập');
          setServices([]);
          return;
        }
        const res = await serviceApi.getAll();
        const list = res?.data?.data || [];
        setServices(list);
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

  const formatPrice = (value?: number) => {
    if (typeof value !== 'number') return '';
    try {
      return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
    } catch {
      return `${value} VND`;
    }
  };

  // Animated ServiceCard wrapper
  const AnimatedServiceCard = React.memo(({ item, index, liked, onToggle, navigation }: any) => {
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

    const handlePress = async () => {
      const dentalService = {
        id: item.id.toString(),
        name: item.name,
        description: stripHtmlTags(item.description || 'Dịch vụ nha khoa chất lượng cao'),
        price: item.price || 0,
        duration: 60,
        category: 'General',
        image: require('../../assets/images/Dentalcheckup.png'),
      };
      try {
        await saveSelectedServicePreference(dentalService, 'popular_services_slider');
      } catch (error) {
        console.log('Error storing selected service from PopularServicesScreen:', error);
      }
      (navigation as any).navigate('SelectBranch', { service: dentalService });
    };

    const cardContent = (
      <ServiceCard
        item={{
          id: item.id,
          name: item.name,
          description: stripHtmlTags(item.description || ''),
          price: item.price,
          image: require('../../assets/images/Dentalcheckup.png'),
        }}
        layout="horizontal"
        liked={liked}
        onToggleFavorite={onToggle}
        onPress={handlePress}
        showBadge={true}
        badgeText="Phổ biến"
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
      const fav: FavoriteService = { id: item.id, name: item.name, description: item.description, price: item.price };
      const updated = await toggleFavorite(fav);
      setFavoriteIds(new Set(updated.map(f => f.id)));
    };

    return (
      <AnimatedServiceCard
        item={item}
        index={index}
        liked={liked}
        onToggle={onToggle}
        navigation={navigation}
      />
    );
  };

  return (
    <View style={[globalStyles.section]}>
      {/* Section header */}
      <View style={[globalStyles.row, styles.categoryHeader]}>
        <Text style={styles.sectionTitle}>Dịch vụ phổ biến</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('Home', { screen: 'PopularServicesSection' })}
        >
          <Text style={[styles.sectionTitle, styles.viewAll]}>Xem tất cả</Text>
        </TouchableOpacity>
      </View>

      {/* Horizontal FlatList */}
      {loading ? (
        <View style={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: 10 }}>
          <View style={styles.skeletonRow}>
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
                    {
                      transform: [
                        {
                          translateX: shimmer.interpolate({ inputRange: [0,1], outputRange: [-160, 160] }),
                        },
                      ],
                    },
                  ]}
                />
              </View>
            ))}
          </View>
        </View>
      ) : error ? (
        <Text style={{ color: 'red', marginTop: 12 }}>{error}</Text>
      ) : filteredServices.length === 0 && searchQuery.trim() ? (
        <View style={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: 10 }}>
          <Text style={{ color: '#666', fontSize: 14, textAlign: 'center' }}>
            Không tìm thấy dịch vụ nào với từ khóa "{searchQuery}"
          </Text>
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
    </View>
  );
};

const styles = StyleSheet.create({
  categoryHeader: {
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
    letterSpacing: 0.2,
  },
  viewAll: {
    fontSize: 15,
    color: '#00b4d8',
    fontWeight: '600',
  },
  cardWrapper: {
    marginRight: 12,
  },
  skeletonRow: {
    flexDirection: 'row',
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

export default React.memo(PopularServicesScreen);
