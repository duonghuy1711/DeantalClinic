import { View, Text, TouchableOpacity, FlatList, Image, StyleSheet } from 'react-native';
import React, { useState } from 'react';
import { globalStyles } from '../../constants/globalStyles';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';

const doctors_section = [
  {
    id: '1',
    name: 'Dr. ronald richards',
    specialty: 'Orthopaedic',
    image: require('../../assets/images/doctor1.png'),
    distance: '1.2KM',
    rating: 4.9,
  },
  {
    id: '2',
    name: 'Dr. ralp edwards',
    specialty: 'Orthopaedic',
    image: require('../../assets/images/doctor2.png'),
    distance: '1.2KM',
    rating: 4.8,
  },
  {
    id: '3',
    name: 'Dr. ronald richards',
    specialty: 'Orthopaedic',
    image: require('../../assets/images/doctor3.png'),
    distance: '1.2KM',
    rating: 4.9,
  },
  {
    id: '4',
    name: 'Dr. ronald richards',
    specialty: 'Orthopaedic',
    image: require('../../assets/images/doctor4.png'),
    distance: '1.2KM',
    rating: 4.9,
  },
  {
    id: '5',
    name: 'Dr. ronald richards',
    specialty: 'Orthopaedic',
    image: require('../../assets/images/doctor5.png'),
    distance: '1.2KM',
    rating: 4.9,
  },
];

const DoctorCardSection = ({ item }: any) => {
  const [liked, setLiked] = useState(false);

  return (
    <View style={styles.card}>
      <Image source={item.image} style={styles.avatar} />
      <View style={styles.infoWrapper}>
        <View style={styles.info}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.specialty}>{item.specialty}</Text>

          <View style={styles.row}>
            <View style={styles.iconRow}>
              <Ionicons name="location-outline" size={14} color="#555" />
              <Text style={styles.detail}>{item.distance}</Text>
            </View>

            <View style={[styles.iconRow, { marginTop: 4 }]}>
              <FontAwesome name="star" size={14} color="#f5c518" />
              <Text style={styles.detail}>{item.rating}</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>View More</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.heartIcon} onPress={() => setLiked(!liked)}>
        <Ionicons
          name={liked ? 'heart' : 'heart-outline'}
          size={18}
          color={liked ? 'red' : '#007bff'}
        />
      </TouchableOpacity>
    </View>
  );
};

const BestDoctorsSection = ({ navigation }: any) => {
  return (
    <View style={globalStyles.container}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingTop: 20,
          paddingHorizontal: 16,
        }}
      >
        {/* Back button */}
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#807a7a" />
        </TouchableOpacity>

        {/* Title */}
        <View style={{ flex: 1, alignItems: 'center', marginRight: 24 }}>
          <Text style={{ fontSize: 18, fontWeight: '600' }}>
            Best doctors near you
          </Text>
        </View>
      </View>

      <View style={[globalStyles.section]}>
        <FlatList
          data={doctors_section}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <DoctorCardSection item={item} />}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      </View>
    </View>
  );
};

export default BestDoctorsSection;

const styles = StyleSheet.create({
  card: {
    top: 10,
    position: 'relative',
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingVertical: 16,
    paddingHorizontal: 12,
    marginBottom: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#eee',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 16,
    marginRight: 12,
  },
  infoWrapper: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  specialty: {
    fontSize: 14,
    color: 'black',
    fontWeight: '500',
  },
  distance: {
    fontSize: 14,
    color: '#999',
    fontWeight: '600',
  },
  rating: {
    top: 3,
    fontSize: 14,
    color: '#999',
    fontWeight: '600',
    marginBottom: 6,
  },
  row: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    marginTop: 6,
  },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detail: {
    fontSize: 13,
    color: '#333',
    marginLeft: 4,
  },
  button: {
    top: 70,
    backgroundColor: '#007bff',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  buttonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '500',
  },
  heartIcon: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#e6f0ff',
    borderRadius: 20,
    padding: 6,
  },
});
