import React from 'react';
import {
  View,
  Text,
  Dimensions,
  FlatList,
  StyleSheet,
  Image,
} from 'react-native';
import { globalStyles } from '../../constants/globalStyles';

const { width } = Dimensions.get('window');

const categories = [
  {
    icon: require('../../assets/icon/Pulmonolog.png'),
    label: 'Pulmonology',
  },
  {
    icon: require('../../assets/icon/Cosmetic.png'),
    label: 'Cosmetic',
  },
  {
    icon: require('../../assets/icon/Orthopaedic.png'),
    label: 'Orthopaedic',
  },
  {
    icon: require('../../assets/icon/Pediatric.png'),
    label: 'Pediatric',
  },
  {
    icon: require('../../assets/icon/Dentist.png'),
    label: 'Dentist',
  },
  {
    icon: require('../../assets/icon/General.png'),
    label: 'General',
  },
  {
    icon: require('../../assets/icon/Neurologist.png'),
    label: 'Neurologist',
  },
  {
    icon: require('../../assets/icon/Prosthodontics.png'),
    label: 'Prosthodontics',
  },
  {
    icon: require('../../assets/icon/Haematology.png'),
    label: 'Haematology',
  },
  {
    icon: require('../../assets/icon/Endodontics.png'),
    label: 'Endodontics',
  },
  {
    icon: require('../../assets/icon/Oralsurgery.png'),
    label: 'Oralsurgery',
  },
  {
    icon: require('../../assets/icon/Periodontics.png'),
    label: 'Periodontics',
  },
];

const CategoriesScreen = () => {
  return (
    <View style={styles.container}>
      <FlatList
        data={categories}
        numColumns={3}
        keyExtractor={(item, index) => index.toString()}
        contentContainerStyle={{
          paddingTop: 25,
          paddingBottom: 0,
          flexGrow: 1,
        }}
        columnWrapperStyle={{
          justifyContent: 'space-between',
          paddingHorizontal: 10,
          paddingVertical: 20,
        }}
        renderItem={({ item }) => (
          <View style={styles.itemWrapper}>
            <View style={styles.iconBox}>
              <Image source={item.icon} style={styles.icon} />
            </View>
            <Text style={styles.label}>{item.label}</Text>
          </View>
        )}
      />
    </View>
  );
};

export default CategoriesScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  itemWrapper: {
    alignItems: 'center',
    marginBottom: 28,
    width: (width - 64) / 3, // 16*2 padding + spacing
  },
  iconBox: {
    width: 100,
    height: 100,
    backgroundColor: '#fff',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  icon: {
    width: 80,
    height: 80,
    resizeMode: 'contain',
  },
  label: {
    marginTop: 20,
    fontSize: 15,
    fontWeight: '500',
    textAlign: 'center',
    color: '#000',
  },
});
