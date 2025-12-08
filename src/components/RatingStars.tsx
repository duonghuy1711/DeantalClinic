import React from 'react';
import { View } from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome';

type Props = {
  value: number; // 0..5
  size?: number;
  color?: string;
};

const RatingStars: React.FC<Props> = ({ value, size = 14, color = '#f5c518' }) => {
  const full = Math.floor(value);
  const half = value - full >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;

  return (
    <View style={{ flexDirection: 'row' }}>
      {Array.from({ length: full }).map((_, i) => (
        <FontAwesome key={`f-${i}`} name="star" size={size} color={color} />
      ))}
      {half === 1 && <FontAwesome name="star-half-full" size={size} color={color} />}
      {Array.from({ length: empty }).map((_, i) => (
        <FontAwesome key={`e-${i}`} name="star-o" size={size} color={color} />
      ))}
    </View>
  );
};

export default RatingStars; 