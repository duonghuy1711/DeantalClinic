import React from 'react';
import { Modal, View, Text, TouchableOpacity, FlatList } from 'react-native';
import RatingStars from '../components/RatingStars';

export type Review = {
  id: string;
  user: string;
  rating: number;
  comment: string;
  date?: string;
};

type Props = {
  visible: boolean;
  onClose: () => void;
  serviceName: string;
  averageRating?: number;
  totalReviews?: number;
  reviews?: Review[];
};

const ModalServiceReviews: React.FC<Props> = ({ visible, onClose, serviceName, averageRating = 5, totalReviews = 5, reviews }) => {
  const data = reviews && reviews.length > 0 ? reviews : [
    { id: '1', user: 'Khách 1', rating: 5, comment: 'Dịch vụ rất tốt, bác sĩ tận tâm.' },
    { id: '2', user: 'Khách 2', rating: 4.5, comment: 'Quy trình nhanh, sạch sẽ.' },
    { id: '3', user: 'Khách 3', rating: 4, comment: 'Giá hợp lý, sẽ quay lại.' },
  ];

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'flex-end' }}>
        <View style={{ backgroundColor: '#fff', borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 16, maxHeight: '75%' }}>
          <View style={{ alignItems: 'center', marginBottom: 8 }}>
            <View style={{ width: 40, height: 4, backgroundColor: '#ddd', borderRadius: 2 }} />
          </View>

          <Text style={{ fontSize: 18, fontWeight: '600', marginBottom: 8 }}>Đánh giá dịch vụ</Text>
          <Text style={{ fontSize: 16, fontWeight: '500' }}>{serviceName}</Text>

          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
            <RatingStars value={averageRating} size={16} />
            <Text style={{ marginLeft: 8, fontWeight: '600' }}>{averageRating.toFixed(1)} / 5</Text>
            <Text style={{ marginLeft: 8, color: '#666' }}>({totalReviews} đánh giá)</Text>
          </View>

          <FlatList
            style={{ marginTop: 12 }}
            data={data}
            keyExtractor={(item) => item.id}
            ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
            renderItem={({ item }) => (
              <View style={{ borderWidth: 1, borderColor: '#eee', borderRadius: 12, padding: 12 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ fontWeight: '600' }}>{item.user}</Text>
                  <RatingStars value={item.rating} />
                </View>
                <Text style={{ marginTop: 6 }}>{item.comment}</Text>
              </View>
            )}
          />

          <TouchableOpacity onPress={onClose} style={{ marginTop: 12, alignItems: 'center' }}>
            <Text style={{ color: '#0066cc', fontWeight: '600' }}>Đóng</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default ModalServiceReviews; 