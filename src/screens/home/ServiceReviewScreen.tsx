import React, { useMemo } from 'react';
import { View, Text, Image, FlatList, TouchableOpacity, SafeAreaView } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import RatingStars from '../../components/RatingStars';

const mockReviews = [
  { id: '1', user: 'Khách 1', rating: 5, comment: 'Dịch vụ rất tốt, bác sĩ tận tâm.' },
  { id: '2', user: 'Khách 2', rating: 4.5, comment: 'Quy trình nhanh, sạch sẽ.' },
  { id: '3', user: 'Khách 3', rating: 4, comment: 'Giá hợp lý, sẽ quay lại.' },
  { id: '4', user: 'Khách 4', rating: 5, comment: 'Không đau, tư vấn kỹ.' },
];

const ServiceReviewScreen = ({ route, navigation }: any) => {
  const { service } = route.params || {};
  const avg = useMemo(() => 4.8, []);

  const goBack = () => navigation.goBack();
  
  const goBook = () => {
    try {
      console.log('Navigating to SelectService from ServiceReviewScreen...');
      navigation.navigate('SelectService');
    } catch (error) {
      console.log('Navigation error:', error);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingTop: 4, paddingBottom: 4 }}>
        <TouchableOpacity onPress={goBack} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }} style={{ padding: 6 }}>
          <Ionicons name="arrow-back" size={24} color="#222" />
        </TouchableOpacity>
        <View style={{ flex: 1, alignItems: 'center', marginRight: 30 }}>
          <Text style={{ fontSize: 18, fontWeight: '600' }}>Đánh giá dịch vụ</Text>
        </View>
      </View>

      <FlatList
        ListHeaderComponent={
          <>
            {/* Cover */}
            <View style={{ alignItems: 'center', paddingHorizontal: 16, paddingTop: 8 }}>
              <Image source={require('../../assets/images/Dentalcheckup.png')} style={{ width: '100%', height: 180, borderRadius: 16, borderWidth: 1, borderColor: '#eee' }} />
            </View>

            {/* Info */}
            <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
              <Text style={{ fontSize: 20, fontWeight: '700' }}>{service?.name || 'Dịch vụ'}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
                <RatingStars value={avg} />
                <Text style={{ marginLeft: 8, fontWeight: '600' }}>{avg.toFixed(1)} / 5</Text>
              </View>
              {typeof service?.price === 'number' && (
                <Text style={{ marginTop: 6, color: '#007bff', fontWeight: '700' }}>
                  {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(service.price)}
                </Text>
              )}
              {!!service?.description && (
                <Text style={{ marginTop: 8, color: '#555' }}>{service.description}</Text>
              )}
            </View>

            {/* Title reviews */}
            <View style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
              <Text style={{ fontSize: 16, fontWeight: '600' }}>Bình luận của khách hàng</Text>
            </View>
          </>
        }
        contentContainerStyle={{ paddingBottom: 90 }}
        data={mockReviews}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        renderItem={({ item }) => (
          <View style={{ marginHorizontal: 16, borderWidth: 1, borderColor: '#eee', borderRadius: 12, padding: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontWeight: '600' }}>{item.user}</Text>
              <RatingStars value={item.rating} />
            </View>
            <Text style={{ marginTop: 6 }}>{item.comment}</Text>
          </View>
        )}
      />

      {/* Sticky CTA */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: 12, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee' }}>
        <TouchableOpacity onPress={goBook} activeOpacity={0.85} style={{ backgroundColor: '#0066cc', paddingVertical: 14, borderRadius: 10, alignItems: 'center' }}>
          <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>Đặt lịch ngay</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default ServiceReviewScreen;
