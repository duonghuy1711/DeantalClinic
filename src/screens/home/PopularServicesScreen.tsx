import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  FlatList,
} from 'react-native';
import { globalStyles } from '../../constants/globalStyles';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Ionicons from 'react-native-vector-icons/Ionicons';

const services = [
  {
    id: '1',
    name: 'Dental checkup',
    image: require('../../assets/images/Dentalcheckup.png'),
    rating: 4.5,
    reviews: 140,
    category: 'Orthopadic',
    price: '$25',
  },
  {
    id: '2',
    name: 'Dental bonding',
    image: require('../../assets/images/Dentalbonding.png'),
    rating: 4.5,
    reviews: 140,
    category: 'Pulmonology',
    price: '$25',
  },
  {
    id: '3',
    name: 'Tooth Whitening',
    image: require('../../assets/images/Deepcleaning.png'),
    rating: 4.7,
    reviews: 122,
    category: 'Pulmonology',
    price: '$30',
  },
];

const PopularServicesScreen = ({ navigation }: any) => {
  const renderItem = ({ item }: any) => (
    <View style={styles.card}>
      <View style={styles.imageContainer}>
        <Image source={item.image} style={styles.image} />
        <TouchableOpacity style={styles.heartIcon}>
        <Ionicons name="heart-outline" size={13} color="#fff" />
        </TouchableOpacity>
      </View>
      <View style={styles.content}>
        <Text style={styles.title}>{item.name}</Text>
        <View style={styles.ratingRow}>
          <FontAwesome name="star" size={14} color="#f5c518" />
          <Text style={styles.ratingText}> {item.rating} </Text>
          <Text style={styles.reviewText}>({item.reviews} Reviews)</Text>
        </View>
        <Text style={styles.category}>{item.category}</Text>
        <Text style={styles.price}>{item.price}</Text>
      </View>
    </View>
  );

  return (
    <View style={[globalStyles.section]}>
      {/* Section header */}
      <View style={[globalStyles.row, styles.categoryHeader]}>
        <Text style={styles.sectionTitle}>Popular Services</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('Home', { screen: 'PopularServicesSection' })}
        >
          <Text style={[styles.sectionTitle, styles.viewAll]}>View all</Text>
        </TouchableOpacity>
      </View>

      {/* Horizontal FlatList */}
      <FlatList
        data={services}
        horizontal
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 12, marginTop: 10 }}
      />
    </View>
  );
};

export default PopularServicesScreen;

const styles = StyleSheet.create({
  card: {
    width: 180,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 15,
    backgroundColor: '#fff',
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
    width: 160,
    margin: 4,
    height: 130,
    resizeMode: 'cover',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 15,
    left: 6,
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
