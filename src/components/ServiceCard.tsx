import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Dimensions,
} from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { scale, verticalScale, ms } from '../utils/scale';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export interface ServiceCardProps {
  item: {
    id: number | string;
    name: string;
    description?: string;
    price?: number;
    image?: any;
  };
  layout?: 'grid' | 'horizontal'; // 'grid' cho 2 cột, 'horizontal' cho scroll ngang
  liked?: boolean;
  onToggleFavorite?: () => void;
  onPress?: () => void;
  showBadge?: boolean;
  badgeText?: string;
}

const ServiceCard: React.FC<ServiceCardProps> = ({
  item,
  layout = 'grid',
  liked = false,
  onToggleFavorite,
  onPress,
  showBadge = false,
  badgeText = 'Phổ biến',
}) => {
  const formatPrice = (value?: number) => {
    if (typeof value !== 'number') return '';
    try {
      return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
    } catch {
      return `${value} VND`;
    }
  };

  const isGrid = layout === 'grid';
  
  // Tính toán kích thước cho grid (2 cột)
  const cardWidth = isGrid 
    ? (SCREEN_WIDTH - scale(48)) / 2 // 16 padding mỗi bên + 16 gap giữa 2 cột
    : scale(280); // Fixed width cho horizontal scroll

  const imageHeight = isGrid ? verticalScale(140) : verticalScale(160);
  const imageSource = item.image || require('../assets/images/Dentalcheckup.png');

  return (
    <TouchableOpacity
      style={[
        styles.card,
        { width: cardWidth },
        isGrid && styles.gridCard,
      ]}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <View style={[styles.imageContainer, { height: imageHeight }]}>
        <Image 
          source={imageSource} 
          style={styles.image}
          resizeMode="cover"
        />
        {showBadge && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badgeText}</Text>
          </View>
        )}
        {onToggleFavorite && (
          <TouchableOpacity 
            style={styles.heartIcon} 
            onPress={(e) => {
              e.stopPropagation();
              onToggleFavorite();
            }}
          >
            <Ionicons 
              name={liked ? 'heart' : 'heart-outline'} 
              size={isGrid ? 16 : 18} 
              color={liked ? '#ff1744' : (isGrid ? '#fff' : '#666')} 
            />
          </TouchableOpacity>
        )}
      </View>
      <View style={styles.content}>
        <Text 
          style={[styles.title, isGrid && styles.gridTitle]} 
          numberOfLines={2} 
          ellipsizeMode="tail"
        >
          {item.name}
        </Text>
        <View style={styles.ratingRow}>
          <View style={styles.starsContainer}>
            {[1, 2, 3, 4, 5].map((star) => (
              <FontAwesome 
                key={star} 
                name="star" 
                size={isGrid ? 11 : 12} 
                color="#f5c518" 
              />
            ))}
          </View>
          <Text style={[styles.ratingText, isGrid && styles.gridRatingText]}>5.0</Text>
          <Text style={[styles.reviewText, isGrid && styles.gridReviewText]}>(Mới)</Text>
        </View>
        {item.description && (
          <Text 
            style={[styles.description, isGrid && styles.gridDescription]} 
            numberOfLines={isGrid ? 2 : 2} 
            ellipsizeMode="tail"
          >
            {item.description}
          </Text>
        )}
        <Text style={[styles.price, isGrid && styles.gridPrice]}>
          {formatPrice(item.price)}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: scale(16),
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
    overflow: 'hidden',
    marginBottom: verticalScale(16),
  },
  gridCard: {
    marginRight: 0, // Sẽ được set bởi columnWrapperStyle
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    backgroundColor: '#f5f7fa',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  badge: {
    position: 'absolute',
    top: scale(12),
    left: scale(12),
    backgroundColor: '#00b4d8',
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(4),
    borderRadius: scale(12),
  },
  badgeText: {
    color: '#fff',
    fontSize: ms(11),
    fontWeight: '600',
  },
  heartIcon: {
    position: 'absolute',
    top: scale(12),
    right: scale(12),
    backgroundColor: '#fff',
    borderRadius: scale(20),
    width: scale(32),
    height: scale(32),
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  content: {
    padding: scale(14),
  },
  title: {
    fontWeight: '700',
    fontSize: ms(16),
    marginBottom: verticalScale(8),
    color: '#1a1a1a',
    lineHeight: ms(22),
  },
  gridTitle: {
    fontSize: ms(15),
    marginBottom: verticalScale(6),
    lineHeight: ms(20),
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(8),
  },
  starsContainer: {
    flexDirection: 'row',
    marginRight: scale(6),
  },
  ratingText: {
    fontSize: ms(13),
    fontWeight: '600',
    color: '#1a1a1a',
    marginRight: scale(4),
  },
  gridRatingText: {
    fontSize: ms(12),
  },
  reviewText: {
    fontSize: ms(12),
    color: '#666',
    fontWeight: '400',
  },
  gridReviewText: {
    fontSize: ms(11),
  },
  description: {
    fontSize: ms(13),
    color: '#555',
    marginBottom: verticalScale(10),
    lineHeight: ms(18),
    fontWeight: '400',
  },
  gridDescription: {
    fontSize: ms(12),
    marginBottom: verticalScale(8),
    lineHeight: ms(16),
  },
  price: {
    fontSize: ms(18),
    fontWeight: '700',
    color: '#00b4d8',
  },
  gridPrice: {
    fontSize: ms(16),
  },
});

export default ServiceCard;

