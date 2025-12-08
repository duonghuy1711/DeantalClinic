import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  Platform,
  TextInput,
  Modal,
  ScrollView,
  ImageBackground,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import serviceApi, { Specialty } from '../../api/serviceApi';
import { AttachedService, DentalService, ServicePromotion } from '../../types/booking';
import { ms, scale, verticalScale } from '../../utils/scale';
import { stripHtmlTags } from '../../utils/htmlUtils';
import { saveSelectedServicePreference } from '../../utils/selectedServiceStorage';

const SelectServiceScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [services, setServices] = useState<DentalService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchText, setSearchText] = useState('');
  const [priceFilter, setPriceFilter] = useState<string>('all');
  const [specialtyFilter, setSpecialtyFilter] = useState<number | null>(null);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);

  useEffect(() => {
    fetchServices();
    fetchSpecialties();
  }, []);

  const fetchSpecialties = async () => {
    try {
      const token = await AsyncStorage.getItem('@access_token');
      if (!token) {
        return;
      }
      
      const res = await serviceApi.getAllSpecialties();
      const apiSpecialties = res?.data?.data || [];
      setSpecialties(apiSpecialties);
    } catch (e: any) {
      console.log('[SelectServiceScreen] Error fetching specialties:', e);
    }
  };

  const mapAttachedServices = (serviceData: any): AttachedService[] => {
    const rawAttached =
      serviceData?.attachedServices ||
      serviceData?.extra_services ||
      [];

    if (!Array.isArray(rawAttached)) {
      return [];
    }

    return rawAttached.map((attached: any, index: number) => ({
      id:
        attached?.id?.toString() ||
        attached?.service_id?.toString() ||
        `${serviceData?.id || 'service'}-attached-${index}`,
      name: attached?.name || attached?.service_name || 'Dịch vụ đi kèm',
      description: stripHtmlTags(attached?.description || ''),
      price:
        attached?.price ??
        attached?.service_price ??
        attached?.promotion_price ??
        0,
      duration: attached?.duration ?? attached?.service_duration ?? 30,
    }));
  };

  const ensureArray = (value: any): any[] => {
    if (!value) return [];
    if (Array.isArray(value)) return value;
    return [value];
  };

  const mapPromotions = (serviceData: any): ServicePromotion[] => {
    const rawPromotions = [
      ...ensureArray(serviceData?.promotion_services),
      ...ensureArray(serviceData?.promotions),
      ...ensureArray(serviceData?.promotion),
      ...ensureArray(serviceData?.attached_services),
    ].filter(Boolean);

    if (!Array.isArray(rawPromotions)) {
      return [];
    }

    return rawPromotions
      .map((promotion: any, index: number) => {
        const originalPrice =
          promotion?.price_from ??
          promotion?.service_price ??
          promotion?.original_price ??
          promotion?.price_before_discount ??
          serviceData?.price;

        const promotionPrice =
          promotion?.price_to ??
          promotion?.promotion_price ??
          promotion?.price_after_discount ??
          promotion?.discount_price ??
          promotion?.price;

        const discountPercent =
          promotion?.discount_percent ??
          promotion?.discountPercentage ??
          (originalPrice && promotionPrice
            ? Math.round(((originalPrice - promotionPrice) / originalPrice) * 100)
            : undefined);

        const hasAnyPriceInfo =
          (typeof originalPrice === 'number' && !isNaN(originalPrice)) ||
          (typeof promotionPrice === 'number' && !isNaN(promotionPrice));

        const hasDiscountInfo = typeof discountPercent === 'number' && !isNaN(discountPercent);

        if (!hasAnyPriceInfo && !hasDiscountInfo && !promotion?.description) {
          return null;
        }

        return {
          id:
            promotion?.id?.toString() ||
            promotion?.service_id?.toString() ||
            `${serviceData?.id || 'service'}-promotion-${index}`,
          name:
            promotion?.name ||
            promotion?.promotion_name ||
            promotion?.service_name ||
            'Khuyến mãi hấp dẫn',
          description: stripHtmlTags(
            promotion?.description ||
              promotion?.promotion_description ||
              promotion?.note ||
              ''
          ),
          originalPrice:
            typeof originalPrice === 'number' && !isNaN(originalPrice)
              ? originalPrice
              : undefined,
          promotionPrice:
            typeof promotionPrice === 'number' && !isNaN(promotionPrice)
              ? promotionPrice
              : undefined,
          discountPercent:
            typeof discountPercent === 'number' && !isNaN(discountPercent)
              ? discountPercent
              : undefined,
          startDate: promotion?.start_date || promotion?.startDate,
          endDate: promotion?.end_date || promotion?.endDate,
        } as ServicePromotion;
      })
      .filter(Boolean) as ServicePromotion[];
  };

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
      const apiServices = res?.data?.data || [];
      console.log('[SelectServiceScreen] Raw services sample:', apiServices?.slice(0, 3));
      
      // Map API data to our DentalService interface
      const mappedServices: DentalService[] = apiServices.map((service: any, index: number) => {
        const mapped: DentalService = {
        id: service.id?.toString() || (index + 1).toString(),
        name: service.name || 'Dịch vụ nha khoa',
        description: stripHtmlTags(service.description || 'Mô tả dịch vụ'),
        price: service.price || 0,
        duration: service.duration || 30,
        category: service.category || 'General',
        specialty_id: service.specialty_id || service.specialtyId || undefined,
        image: getServiceImage(index), // Map to appropriate image
        attachedServices: mapAttachedServices(service),
          promotions: mapPromotions(service),
        };
        if (mapped.attachedServices && mapped.attachedServices.length > 0) {
          console.log(
            '[SelectServiceScreen] Attached services for:',
            mapped.name,
            mapped.attachedServices
          );
        }
        if (mapped.promotions && mapped.promotions.length > 0) {
          console.log('[SelectServiceScreen] Promotions found for service:', mapped.name, mapped.promotions);
        }
        return mapped;
      });
      
      setServices(mappedServices);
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

  const getServiceImage = (index: number) => {
    const images = [
      require('../../assets/images/Dentalcheckup.png'),
      require('../../assets/images/Deepcleaning.png'),
      require('../../assets/images/Cavityfilling.png'),
      require('../../assets/images/Toothbonding.png'),
      require('../../assets/images/Emergency.png'),
    ];
    return images[index] || images[0];
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  const renderAttachedServices = (services?: AttachedService[]) => {
    if (!services || services.length === 0) {
      return null;
    }

    return (
      <View style={styles.attachedBox}>
        <Text style={styles.attachedTitle}>Dịch vụ đi kèm</Text>
        {services.map((attached, index) => (
          <View key={`${attached.id}-${index}`} style={styles.attachedRow}>
            <View style={styles.attachedDot} />
            <View style={styles.attachedInfo}>
              <Text style={styles.attachedName}>{attached.name}</Text>
              <Text style={styles.attachedMeta}>
                {formatPrice(attached.price || 0)} • {attached.duration || 0} phút
              </Text>
            </View>
          </View>
        ))}
      </View>
    );
  };

  const formatPromotionDate = (dateString?: string) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return null;
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const renderPromotions = (promotions?: ServicePromotion[]) => {
    if (!promotions || promotions.length === 0) {
      return null;
    }

    return (
      <View style={styles.promotionBox}>
        <View style={styles.promotionTitleRow}>
          <Ionicons name="gift-outline" size={14} color="#ff6b6b" />
          <Text style={styles.promotionTitle}>Khuyến mãi đang áp dụng</Text>
        </View>
        {promotions.map((promotion, index) => (
          <View
            key={promotion.id}
            style={[
              styles.promotionRow,
              index === 0 && styles.firstPromotionRow,
            ]}
          >
            <View style={styles.promotionHeader}>
              <Text style={styles.promotionName}>{promotion.name}</Text>
              {promotion.discountPercent ? (
                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>-{promotion.discountPercent}%</Text>
                </View>
              ) : null}
            </View>
            <View style={styles.promotionPriceRow}>
              {promotion.originalPrice ? (
                <Text style={styles.originalPriceText}>
                  {formatPrice(promotion.originalPrice)}
                </Text>
              ) : null}
              {promotion.promotionPrice ? (
                <Text style={styles.promotionPriceText}>
                  {formatPrice(promotion.promotionPrice)}
                </Text>
              ) : null}
            </View>
            {promotion.description ? (
              <Text style={styles.promotionDescription}>{promotion.description}</Text>
            ) : null}
            {promotion.startDate || promotion.endDate ? (
              <Text style={styles.promotionDuration}>
                {promotion.startDate ? `Từ ${formatPromotionDate(promotion.startDate)}` : ''}
                {promotion.startDate && promotion.endDate ? ' • ' : ''}
                {promotion.endDate ? `Đến ${formatPromotionDate(promotion.endDate)}` : ''}
              </Text>
            ) : null}
          </View>
        ))}
      </View>
    );
  };

  const priceFilters = [
    { id: 'all', label: 'Tất cả', min: 0, max: Infinity },
    { id: 'lt500', label: '< 500k', min: 0, max: 500000 },
    { id: '500to1m', label: '500k - 1M', min: 500000, max: 1000000 },
    { id: '1to5m', label: '1M - 5M', min: 1000000, max: 5000000 },
    { id: 'gt5m', label: '> 5M', min: 5000000, max: Infinity },
  ];

  const filteredServices = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();
    const activeFilter = priceFilters.find(filter => filter.id === priceFilter) || priceFilters[0];

    return services.filter(service => {
      const matchSearch =
        !normalizedSearch ||
        service.name.toLowerCase().includes(normalizedSearch) ||
        service.description.toLowerCase().includes(normalizedSearch);

      const matchPrice =
        service.price >= activeFilter.min &&
        service.price < activeFilter.max;

      const matchSpecialty =
        !specialtyFilter ||
        service.specialty_id === specialtyFilter;

      return matchSearch && matchPrice && matchSpecialty;
    });
  }, [services, searchText, priceFilter, specialtyFilter]);

  const renderServiceItem = ({ item }: { item: DentalService }) => (
    <TouchableOpacity
      style={[
        styles.serviceItem,
        selectedService === item.id && styles.selectedService,
      ]}
      onPress={() => setSelectedService(item.id)}
    >
      <Image source={item.image} style={styles.serviceImage} />
      <View style={styles.serviceInfo}>
        <Text style={styles.serviceName}>{item.name}</Text>
        <Text style={styles.serviceDescription}>{item.description}</Text>
        <View style={styles.serviceDetails}>
          <Text style={styles.servicePrice}>{formatPrice(item.price)}</Text>
          <Text style={styles.serviceDuration}>{item.duration} phút</Text>
        </View>
        {renderPromotions(item.promotions)}
        {renderAttachedServices(item.attachedServices)}
      </View>
      {selectedService === item.id && (
        <View style={styles.checkIconContainer}>
          <Ionicons name="checkmark-circle" size={28} color="#00b4d8" />
        </View>
      )}
    </TouchableOpacity>
  );

  const handleContinue = async () => {
    if (selectedService) {
      const service = services.find(s => s.id === selectedService);
      if (service) {
        try {
          await saveSelectedServicePreference(service, 'select_service_screen');
        } catch (error) {
          console.log('Error saving selected service preference:', error);
        }
        (navigation as any).navigate('SelectBranch', { service }); // Sửa từ SelectDoctor thành SelectBranch
      }
    }
  };

  const renderLoading = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color="#00b4d8" />
      <Text style={styles.loadingText}>Đang tải dịch vụ...</Text>
    </View>
  );

  const renderError = () => (
    <View style={styles.errorContainer}>
      <Ionicons name="alert-circle-outline" size={64} color="#dc3545" />
      <Text style={styles.errorTitle}>Không thể tải dịch vụ</Text>
      <Text style={styles.errorText}>{error}</Text>
      <TouchableOpacity style={styles.retryButton} onPress={fetchServices}>
        <Text style={styles.retryButtonText}>Thử lại</Text>
      </TouchableOpacity>
    </View>
  );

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
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chọn dịch vụ</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Content */}
      {loading ? (
        renderLoading()
      ) : error ? (
        renderError()
      ) : (
        <>
          <View style={styles.filtersWrapper}>
            <View style={styles.searchContainer}>
              <Ionicons name="search" size={18} color="#94a3b8" style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                placeholder="Tìm kiếm dịch vụ..."
                placeholderTextColor="#94a3b8"
                value={searchText}
                onChangeText={setSearchText}
                returnKeyType="search"
                autoCapitalize="none"
              />
              {searchText.length > 0 && (
                <TouchableOpacity onPress={() => setSearchText('')} style={styles.clearButton}>
                  <Ionicons name="close-circle" size={18} color="#94a3b8" />
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={[
                  styles.filterButton,
                  (priceFilter !== 'all' || specialtyFilter !== null) && styles.filterButtonActive,
                ]}
                onPress={() => setIsFilterModalVisible(true)}
              >
                <Ionicons
                  name="funnel-outline"
                  size={18}
                  color={priceFilter === 'all' && specialtyFilter === null ? '#475569' : '#0f172a'}
                />
                {(priceFilter !== 'all' || specialtyFilter !== null) && (
                  <View style={styles.filterBadges}>
                    {specialtyFilter !== null && (
                      <View style={styles.filterBadge}>
                        <Text style={styles.filterBadgeText} numberOfLines={1}>
                          {specialties.find((s) => s.id === specialtyFilter)?.name || 'Chuyên khoa'}
                        </Text>
                      </View>
                    )}
                    {priceFilter !== 'all' && (
                      <View style={styles.filterBadge}>
                        <Text style={styles.filterBadgeText} numberOfLines={1}>
                          {priceFilters.find((f) => f.id === priceFilter)?.label || ''}
                        </Text>
                      </View>
                    )}
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </View>
          <Modal
            visible={isFilterModalVisible}
            transparent
            animationType="slide"
            onRequestClose={() => setIsFilterModalVisible(false)}
          >
            <TouchableOpacity
              style={styles.modalOverlay}
              activeOpacity={1}
              onPress={() => setIsFilterModalVisible(false)}
            >
              <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()}>
                <View style={styles.modalCard}>
                  {/* Header */}
                  <View style={styles.modalHeader}>
                    <View style={styles.modalHeaderLeft}>
                      <Ionicons name="filter" size={24} color="#0284c7" />
                      <Text style={styles.modalTitle}>Bộ lọc</Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => setIsFilterModalVisible(false)}
                      style={styles.closeButton}
                    >
                      <Ionicons name="close-circle" size={28} color="#94a3b8" />
                    </TouchableOpacity>
                  </View>

                  <ScrollView
                    style={styles.modalScrollView}
                    showsVerticalScrollIndicator={false}
                    nestedScrollEnabled={true}
                  >
                    {/* Specialty Filter Section */}
                    <View style={styles.filterSection}>
                      <View style={styles.filterSectionHeader}>
                        <Ionicons name="medical" size={20} color="#0284c7" />
                        <Text style={styles.filterSectionTitle}>Chuyên khoa</Text>
                      </View>
                      <View style={styles.filterOptionsContainer}>
                        {specialties.map((specialty) => {
                          const active = specialty.id === specialtyFilter;
                          return (
                            <TouchableOpacity
                              key={specialty.id}
                              style={[
                                styles.filterChip,
                                active && styles.filterChipActive,
                              ]}
                              onPress={() => {
                                setSpecialtyFilter(active ? null : specialty.id);
                              }}
                            >
                              <Text
                                style={[
                                  styles.filterChipText,
                                  active && styles.filterChipTextActive,
                                ]}
                              >
                                {specialty.name}
                              </Text>
                              {active && (
                                <Ionicons name="checkmark-circle" size={18} color="#fff" style={styles.chipIcon} />
                              )}
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </View>

                    {/* Price Filter Section */}
                    <View style={styles.filterSection}>
                      <View style={styles.filterSectionHeader}>
                        <Ionicons name="cash" size={20} color="#0284c7" />
                        <Text style={styles.filterSectionTitle}>Khoảng giá</Text>
                      </View>
                      <View style={styles.filterOptionsContainer}>
                        {priceFilters
                          .filter((filter) => filter.id !== 'all')
                          .map((filter) => {
                            const active = filter.id === priceFilter;
                            return (
                              <TouchableOpacity
                                key={filter.id}
                                style={[
                                  styles.filterChip,
                                  active && styles.filterChipActive,
                                ]}
                                onPress={() => {
                                  setPriceFilter(active ? 'all' : filter.id);
                                }}
                              >
                                <Text
                                  style={[
                                    styles.filterChipText,
                                    active && styles.filterChipTextActive,
                                  ]}
                                >
                                  {filter.label}
                                </Text>
                                {active && (
                                  <Ionicons name="checkmark-circle" size={18} color="#fff" style={styles.chipIcon} />
                                )}
                              </TouchableOpacity>
                            );
                          })}
                      </View>
                    </View>
                  </ScrollView>

                  {/* Footer Actions */}
                  <View style={styles.modalFooter}>
                    {(priceFilter !== 'all' || specialtyFilter !== null) && (
                      <TouchableOpacity
                        style={styles.resetFilterButton}
                        onPress={() => {
                          setPriceFilter('all');
                          setSpecialtyFilter(null);
                        }}
                      >
                        <Ionicons name="refresh-outline" size={18} color="#64748b" />
                        <Text style={styles.resetFilterText}>Xóa bộ lọc</Text>
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity
                      style={styles.applyFilterButton}
                      onPress={() => setIsFilterModalVisible(false)}
                    >
                      <Text style={styles.applyFilterButtonText}>Áp dụng</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            </TouchableOpacity>
          </Modal>

          {/* Services List */}
          <FlatList
            data={filteredServices}
            renderItem={renderServiceItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyResult}>
                <Ionicons name="search-outline" size={38} color="#cbd5f5" />
                <Text style={styles.emptyResultTitle}>Không tìm thấy dịch vụ</Text>
                <Text style={styles.emptyResultDesc}>
                  Thử đổi từ khóa khác hoặc chọn lại bộ lọc.
                </Text>
              </View>
            }
          />

          {/* Continue Button */}
          <View style={styles.bottomContainer}>
            <TouchableOpacity
              style={[
                styles.continueButton,
                !selectedService && styles.disabledButton,
              ]}
              onPress={handleContinue}
              disabled={!selectedService}
            >
              <Text style={styles.continueButtonText}>Tiếp tục</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
      </SafeAreaView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: scale(16),
    paddingBottom: verticalScale(12),
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e8e8e8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  backButton: {
    padding: scale(4),
  },
  headerTitle: {
    fontSize: ms(20),
    fontWeight: '700',
    color: '#1a1a1a',
    letterSpacing: 0.3,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: '#00b4d8',
    paddingHorizontal: scale(24),
    paddingVertical: verticalScale(12),
    borderRadius: scale(12),
    shadowColor: '#00b4d8',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  listContainer: {
    padding: scale(16),
    paddingBottom: scale(100),
  },
  filtersWrapper: {
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(16),
    // paddingBottom: verticalScale(10),
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: scale(14),
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(6),
  },
  searchIcon: {
    marginRight: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: ms(14),
    color: '#0f172a',
  },
  clearButton: {
    padding: 4,
    marginRight: 4,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(6),
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#fff',
    marginLeft: scale(8),
    minHeight: verticalScale(36),
  },
  filterButtonActive: {
    borderColor: '#0284c7',
    backgroundColor: '#e0f2fe',
  },
  filterIndicator: {
    marginLeft: 4,
    fontSize: ms(12),
    color: '#0f172a',
    fontWeight: '600',
  },
  serviceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: scale(16),
    marginBottom: scale(12),
    borderRadius: scale(14),
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#e8e8e8',
  },
  selectedService: {
    borderWidth: 2,
    borderColor: '#00b4d8',
    backgroundColor: '#f0f9ff',
  },
  serviceImage: {
    width: scale(64),
    height: scale(64),
    borderRadius: scale(10),
    marginRight: scale(14),
    backgroundColor: '#f5f5f5',
  },
  serviceInfo: {
    flex: 1,
  },
  serviceName: {
    fontSize: ms(17),
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 4,
    letterSpacing: 0.2,
  },
  serviceDescription: {
    fontSize: ms(14),
    color: '#666',
    marginBottom: scale(8),
    lineHeight: 20,
  },
  serviceDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  servicePrice: {
    fontSize: ms(17),
    fontWeight: '700',
    color: '#00b4d8',
    letterSpacing: 0.3,
  },
  serviceDuration: {
    fontSize: ms(13),
    color: '#666',
    fontWeight: '400',
  },
  attachedBox: {
    marginTop: verticalScale(8),
    padding: scale(10),
    borderRadius: scale(10),
    borderWidth: 1,
    borderColor: '#e0e7ff',
    backgroundColor: '#f5f8ff',
  },
  attachedTitle: {
    fontSize: ms(12),
    fontWeight: '600',
    color: '#4c6ef5',
    marginBottom: verticalScale(4),
  },
  attachedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(4),
  },
  attachedDot: {
    width: scale(6),
    height: scale(6),
    borderRadius: scale(3),
    backgroundColor: '#2fb344',
    marginRight: scale(8),
  },
  attachedInfo: {
    flex: 1,
  },
  attachedName: {
    fontSize: ms(12.5),
    fontWeight: '600',
    color: '#2f2d51',
  },
  attachedMeta: {
    fontSize: ms(11.5),
    color: '#6c6b89',
    marginTop: 2,
  },
  promotionBox: {
    marginTop: verticalScale(10),
    padding: scale(12),
    borderRadius: scale(12),
    backgroundColor: '#fff5f5',
    borderWidth: 1,
    borderColor: '#ffe3e3',
  },
  promotionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(6),
  },
  promotionTitle: {
    marginLeft: 6,
    fontSize: ms(12),
    color: '#ff6b6b',
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  promotionRow: {
    paddingVertical: verticalScale(6),
    borderTopWidth: 1,
    borderTopColor: '#ffe3e3',
  },
  firstPromotionRow: {
    borderTopWidth: 0,
    paddingTop: 0,
  },
  promotionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  promotionName: {
    fontSize: ms(13),
    fontWeight: '600',
    color: '#c92a2a',
    flex: 1,
    paddingRight: scale(10),
  },
  discountBadge: {
    paddingHorizontal: scale(8),
    paddingVertical: verticalScale(2),
    borderRadius: scale(10),
    backgroundColor: '#ff8787',
  },
  discountText: {
    color: '#fff',
    fontSize: ms(11),
    fontWeight: '700',
  },
  promotionPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(4),
  },
  originalPriceText: {
    fontSize: ms(12),
    color: '#94a3b8',
    textDecorationLine: 'line-through',
    marginRight: scale(8),
  },
  promotionPriceText: {
    fontSize: ms(14),
    fontWeight: '700',
    color: '#d9480f',
  },
  promotionDescription: {
    fontSize: ms(12),
    color: '#7c2d12',
    marginTop: verticalScale(4),
    lineHeight: 18,
  },
  promotionDuration: {
    fontSize: ms(11.5),
    color: '#c2410c',
    marginTop: verticalScale(4),
  },
  checkIconContainer: {
    marginLeft: scale(8),
  },
  bottomContainer: {
    padding: scale(16),
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e8e8e8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 4,
  },
  continueButton: {
    backgroundColor: '#00b4d8',
    paddingVertical: verticalScale(16),
    borderRadius: scale(14),
    alignItems: 'center',
    shadowColor: '#00b4d8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  disabledButton: {
    backgroundColor: '#ccc',
    shadowOpacity: 0,
    elevation: 0,
  },
  continueButtonText: {
    color: '#fff',
    fontSize: ms(17),
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  emptyResult: {
    alignItems: 'center',
    paddingVertical: verticalScale(40),
    paddingHorizontal: scale(20),
  },
  emptyResultTitle: {
    fontSize: ms(16),
    fontWeight: '600',
    color: '#0f172a',
    marginTop: 12,
    marginBottom: 6,
  },
  emptyResultDesc: {
    fontSize: ms(13),
    color: '#475569',
    textAlign: 'center',
    lineHeight: 18,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#fff',
    borderTopLeftRadius: scale(24),
    borderTopRightRadius: scale(24),
    maxHeight: '85%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(20),
    paddingBottom: verticalScale(16),
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  modalHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(10),
  },
  modalTitle: {
    fontSize: ms(20),
    fontWeight: '700',
    color: '#0f172a',
    letterSpacing: 0.3,
  },
  closeButton: {
    padding: scale(4),
  },
  modalScrollView: {
    maxHeight: scale(400),
  },
  filterSection: {
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(20),
    paddingBottom: verticalScale(12),
  },
  filterSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
    marginBottom: verticalScale(16),
  },
  filterSectionTitle: {
    fontSize: ms(16),
    fontWeight: '700',
    color: '#0f172a',
    letterSpacing: 0.2,
  },
  filterOptionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(10),
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(10),
    borderRadius: scale(20),
    backgroundColor: '#f8fafc',
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    marginBottom: verticalScale(4),
  },
  filterChipActive: {
    backgroundColor: '#0284c7',
    borderColor: '#0284c7',
  },
  filterChipText: {
    fontSize: ms(14),
    color: '#475569',
    fontWeight: '500',
  },
  filterChipTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  chipIcon: {
    marginLeft: scale(6),
  },
  modalFooter: {
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(20),
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    gap: verticalScale(12),
  },
  resetFilterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(12),
    gap: scale(6),
  },
  resetFilterText: {
    fontSize: ms(14),
    color: '#64748b',
    fontWeight: '600',
  },
  applyFilterButton: {
    backgroundColor: '#0284c7',
    paddingVertical: verticalScale(16),
    borderRadius: scale(14),
    alignItems: 'center',
    shadowColor: '#0284c7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  applyFilterButtonText: {
    color: '#fff',
    fontSize: ms(16),
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  filterBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
    marginLeft: scale(6),
    flexShrink: 1,
  },
  filterBadge: {
    backgroundColor: '#0284c7',
    paddingHorizontal: scale(8),
    paddingVertical: verticalScale(3),
    borderRadius: scale(10),
    maxWidth: scale(100),
  },
  filterBadgeText: {
    fontSize: ms(10),
    color: '#fff',
    fontWeight: '600',
  },
});

export default SelectServiceScreen;
