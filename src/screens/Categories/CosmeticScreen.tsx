import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Image,
    FlatList,
    ActivityIndicator,
  } from 'react-native';
  import React, { useEffect, useState } from 'react';
  import FontAwesome from 'react-native-vector-icons/FontAwesome';
  import Ionicons from 'react-native-vector-icons/Ionicons';
  import { globalStyles } from '../../constants/globalStyles';
  import serviceApi from '../../api/serviceApi';
  import AsyncStorage from '@react-native-async-storage/async-storage';
   
  type Service = { id: number; name: string; description?: string; price?: number };
   
  const CosmeticScreen = ({ navigation }: any) => {
    const [services, setServices] = useState<Service[]>([]);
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
          const list = (res?.data?.data || []).slice(0, 5);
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
  
    const formatPrice = (value?: number) => {
      if (typeof value !== 'number') return '';
      try {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
      } catch {
        return `${value} VND`;
      }
    };
   
    const renderItem = ({ item }: any) => (
      <View style={styles.card}>
        <View style={styles.imageContainer}>
          <Image source={require('../../assets/images/Dentalcheckup.png')} style={styles.image} />
          <TouchableOpacity style={styles.heartIcon}>
            <Ionicons name="heart-outline" size={13} color="#fff" />
          </TouchableOpacity>
        </View>
        <View style={styles.content}>
          <Text style={styles.title} numberOfLines={1} ellipsizeMode="tail">{item.name}</Text>
          <View style={styles.ratingRow}>
            <FontAwesome name="star" size={14} color="#f5c518" />
            <Text style={styles.ratingText}> 5.0 </Text>
            <Text style={styles.reviewText}>(Mới)</Text>
          </View>
          <Text style={styles.category} numberOfLines={1} ellipsizeMode="tail">{item.description || ''}</Text>
          <Text style={styles.price}>{formatPrice(item.price)}</Text>
        </View>
      </View>
    );
   
    return (
      <View style={[globalStyles.container]}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingTop: 20,
            paddingHorizontal: 16,
          }}
        >
          {/* Nút quay lại */}
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#807a7a" />
          </TouchableOpacity>
  
          {/* Tiêu đề căn giữa */}
          <View style={{ flex: 1, alignItems: 'center', marginRight: 24 }}>
            <Text style={{ fontSize: 18, fontWeight: '600' }}>
              Thẩm mỹ răng
            </Text>
          </View>
        </View>
  
        <View style={[globalStyles.section]}>
          {/* Horizontal FlatList */}
          {loading ? (
            <ActivityIndicator style={{ marginTop: 12 }} />
          ) : error ? (
            <Text style={{ color: 'red', marginTop: 12 }}>{error}</Text>
          ) : (
            <FlatList
              data={services}
              keyExtractor={(item: Service) => String(item.id)}
              renderItem={renderItem}
              numColumns={2}
              columnWrapperStyle={{
                justifyContent: 'space-between',
                marginBottom: 16,
              }}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
      </View>
    );
  };
   
  export default CosmeticScreen;
   
  const styles = StyleSheet.create({
    card: {
      width: '48%', // 👈 thay vì fixed 180, dùng %
      borderWidth: 1,
      borderColor: '#ccc',
      borderRadius: 15,
      backgroundColor: '#fff',
      borderBottomWidth: 1,
      borderBottomColor: '#ccc',
      marginBottom: 5,
      marginTop: 13,
  },
   
    categoryHeader: {
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 4,
  },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '500',
      marginBottom: 8,
    },
    viewAll: {
      fontSize: 15,
      color: 'black',
      fontWeight: '500',
    },
    imageContainer: {
      position: 'relative',
      width: '100%',
      height: 120,
    },
    image: {
      width: 165,
      margin: 4,
      height: 130,
      resizeMode: 'cover',
      borderWidth: 1,
      borderColor: '#ccc',
      borderRadius: 15,
      left: 4,
      top: 4,
    },
    heartIcon: {
      position: 'absolute',
      top: 14,
      right: 14,
      backgroundColor: 'rgba(0,0,0,0.3)',
      borderRadius: 20,
      padding: 5,
    },
  
    content: {
      padding: 10,
      minHeight: 120,
    },
    title: {
      fontWeight: 'bold',
      fontSize: 16,
      marginBottom: 4,
      marginTop: 12,
    },
    ratingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 4,
    },
    ratingText: {
      fontSize: 14,
      fontWeight: 'bold',
      color: '#000',
    },
    reviewText: {
      fontSize: 13,
      color: 'black',
      fontWeight: 'bold',
    },
    category: {
      fontSize: 14,
      color: 'black',
      marginBottom: 4,
      fontWeight: 'bold',
    },
    price: {
      fontSize: 16,
      fontWeight: 'bold',
      color: '#007bff',
    },
  });
