import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
} from 'react-native';
import { globalStyles } from '../../constants/globalStyles';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';

const doctors = [
  {
    id: '1',
    name: 'Dr. ronald richards',
    specialty: 'Orthopaedic',
    distance: '1.2KM',
    rating: 4.9,
    image: require('../../assets/images/doctor1.png'), 
  },
];

const DoctorCard = ({ item }: any) => {
  const [liked, setLiked] = useState(false);

  return (
    <View style={styles.card}>
      <Image source={item.image} style={styles.avatar} />
      <View style={styles.infoWrapper}>
        <View style={styles.info}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.specialty}>{item.specialty}</Text>
          <View style={styles.row}>
            <Ionicons name="location-outline" size={14} color="#555" />
            <Text style={styles.detail}>{item.distance}</Text>
            <FontAwesome
              name="star"
              size={14}
              color="#f5c518"
              style={{ marginLeft: 12 }}
            />
            <Text style={styles.detail}>{item.rating}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>View More</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.heartIcon}
        onPress={() => setLiked(!liked)}
      >
        <Ionicons
          name={liked ? 'heart' : 'heart-outline'}
          size={20}
          color={liked ? 'red' : '#aaa'}
        />
      </TouchableOpacity>
    </View>
  );
};

const BestDoctorsScreen = ({ navigation }: any) => {
  return (
    <View style={[globalStyles.section]}>
      <View style={[globalStyles.row, styles.categoryHeader]}>
        <Text style={styles.sectionTitle}>Best doctors near you</Text>
        <TouchableOpacity
          onPress={() =>
            navigation.navigate('Home', { screen: 'BestDoctorsSection' })
          }
        >
          <Text style={[styles.sectionTitle, styles.viewAll]}>View all</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={doctors}
        keyExtractor={item => item.id}
        renderItem={({ item }) => <DoctorCard item={item} />}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
};

export default BestDoctorsScreen;

const styles = StyleSheet.create({
  categoryHeader: {
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '500',
  },
  viewAll: {
    fontSize: 15,
    color: 'black',
    fontWeight: '500',
  },
  card: {
    position: 'relative',
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 12,
    marginHorizontal: 4,
    marginBottom: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#eee',
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 12,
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
    marginRight: 8,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginTop: 5
  },
  specialty: {
    fontSize: 13,
    color: '#777',
    marginVertical: 2,
    marginTop: 5
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 35,
  },
  detail: {
    fontSize: 12,
    color: '#555',
    marginLeft: 4,
  },
  button: {
    position: 'absolute',
    marginTop: 90,
    backgroundColor: '#007bff',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    left: 125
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
  },
});
