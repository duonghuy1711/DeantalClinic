import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Image,
    FlatList,
  } from 'react-native';
  import React from 'react';
  import FontAwesome from 'react-native-vector-icons/FontAwesome';
  import Ionicons from 'react-native-vector-icons/Ionicons';
  import { globalStyles } from '../../constants/globalStyles';
  
  const services_section = [
    {
      id: '1',
      name: 'Cavity filling & tooth',
      image: require('../../assets/images/Cavityfilling.png'),
      rating: 4.5,
      reviews: 140,
      category: 'Orthopadic',
      price: '$25',
    },
    {
      id: '2',
      name: 'Dental trauma &',
      image: require('../../assets/images/Cavityfilling.png'),
      rating: 4.5,
      reviews: 140,
      category: 'Pulmonology',
      price: '$25',
    },
    {
      id: '3',
      name: 'Emergency toothache',
      image: require('../../assets/images/Emergency.png'),
      rating: 4.7,
      reviews: 122,
      category: 'Orthopadic',
      price: '$25',
    },
    {
      id: '4',
      name: 'Broken tooth or jaw',
      image: require('../../assets/images/Brokentooth.png'),
      rating: 4.5,
      reviews: 140,
      category: 'Pulmonology',
      price: '$25',
    },
    {
      id: '5',
      name: 'Gum depigmentiation',
      image: require('../../assets/images/Gumdepigmentiation.png'),
      rating: 4.5,
      reviews: 140,
      category: 'Pulmonology',
      price: '$25',
    },
    {
      id: '6',
      name: 'Tooth bonding',
      image: require('../../assets/images/Toothbonding.png'),
      rating: 4.7,
      reviews: 122,
      category: 'Orthopadic',
      price: '$25',
    },
  ];
  
  const RecommendSection = ({ navigation }: any) => {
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
                Recommended for you
            </Text>
          </View>
        </View>
  
        <View style={[globalStyles.section]}>
          {/* Horizontal FlatList */}
          <FlatList
            data={services_section}
            keyExtractor={item => item.id}
            renderItem={renderItem}
            numColumns={2} // 👈 Hiển thị 2 cột
            columnWrapperStyle={{
              justifyContent: 'space-between',
              marginBottom: 16,
            }}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </View>
    );
  };
  
  export default RecommendSection;
  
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
  