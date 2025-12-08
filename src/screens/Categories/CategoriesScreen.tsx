import React from 'react';
import {
  View,
  Text,
  Dimensions,
  FlatList,
  StyleSheet,
  Image,
  TouchableOpacity,
  Alert,
} from 'react-native';

const { width } = Dimensions.get('window');

const categories = [
  {
    icon: require('../../assets/icon/Pulmonolog.png'),
    label: 'Hô hấp',
    route: 'Pulmonology',
  },
  {
    icon: require('../../assets/icon/Cosmetic.png'),
    label: 'Thẩm mỹ răng',
    route: 'Cosmetic',
  },
  {
    icon: require('../../assets/icon/Orthopaedic.png'),
    label: 'Chỉnh hình',
  },
  {
    icon: require('../../assets/icon/Pediatric.png'),
    label: 'Nhi khoa',
  },
  {
    icon: require('../../assets/icon/Dentist.png'),
    label: 'Nha sĩ',
  },
  {
    icon: require('../../assets/icon/General.png'),
    label: 'Tổng quát',
  },
  {
    icon: require('../../assets/icon/Neurologist.png'),
    label: 'Thần kinh',
  },
  {
    icon: require('../../assets/icon/Prosthodontics.png'),
    label: 'Phục hình',
  },
  {
    icon: require('../../assets/icon/Haematology.png'),
    label: 'Huyết học',
  },
  {
    icon: require('../../assets/icon/Endodontics.png'),
    label: 'Nội nha',
  },
  {
    icon: require('../../assets/icon/Oralsurgery.png'),
    label: 'Phẫu thuật miệng',
  },
  {
    icon: require('../../assets/icon/Periodontics.png'),
    label: 'Nha chu',
  },
];

const availableScreens = [
  'Pulmonology',
  'Cosmetic',
];

const CategoriesScreen = ({ navigation }: any) => {
  const handlePress = (route?: string) => {
    if (route && availableScreens.includes(route)) {
      navigation.navigate(route);
    } else {
      Alert.alert('Thông báo', 'Chức năng đang phát triển');
    }
  };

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
          <TouchableOpacity
            onPress={() => handlePress(item.route as any)}
            style={styles.itemWrapper}
          >
            <View style={styles.iconBox}>
              <Image source={item.icon} style={styles.icon} />
            </View>
            <Text style={styles.label}>{item.label}</Text>
          </TouchableOpacity>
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
