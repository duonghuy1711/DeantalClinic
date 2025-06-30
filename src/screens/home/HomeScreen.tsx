import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import Swiper from 'react-native-swiper';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { globalStyles } from '../../constants/globalStyles';
import styles from '../home/HomeScreenStyles';
import PopularServicesScreen from './PopularServicesScreen';
import RecommendScreen from './RecommendScreen';
import BestDoctorsScreen from './BestDoctorsScreen';

const data = [{}];

const banners = [
  {
    text: 'Tooth pain get\nimmediate dental',
    image: 'https://cdn-icons-png.flaticon.com/512/607/607414.png',
    backgroundColor: '#007bff',
    buttonText: 'Book Now',
  },
  {
    text: 'Checkups,\nwhitening, braces &',
    image: 'https://cdn-icons-png.flaticon.com/512/607/607414.png',
    backgroundColor: '#007bff',
    buttonText: 'Book Now',
  },
  {
    text: 'Dental care for the\neasy appointments',
    image: 'https://cdn-icons-png.flaticon.com/512/607/607414.png',
    backgroundColor: '#c28518',
    buttonText: 'Book Now',
  },
];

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
];

const HomeScreen = ({ navigation }: any) => {
  return (
    <FlatList
      data={data}
      keyExtractor={(_, index) => index.toString()}
      renderItem={null}
      ListHeaderComponent={
        <>
          {/* Header */}
          <View style={[globalStyles.section, globalStyles.row, { marginTop: 20 }]}>
            <Image
              source={require('../../assets/images/avatar.png')}
              style={styles.avatar}
            />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.userName}>Boy</Text>
              <Text style={styles.userMessage}>We are happy to see you again</Text>
            </View>
            <Ionicons
              name="notifications-outline"
              size={24}
              color="gray"
              style={{ top: 10 }}
            />
          </View>

          {/* Swiper Banner */}
          <View style={styles.swiperWrapper}>
            <Swiper
              autoplay
              autoplayTimeout={3}
              loop
              showsPagination
              dotStyle={{
                backgroundColor: 'rgba(255,255,255,0.3)',
                width: 8,
                height: 8,
                borderRadius: 4,
              }}
              activeDotStyle={{
                backgroundColor: '#fff',
                width: 8,
                height: 8,
                borderRadius: 4,
              }}
            >
              {banners.map((banner, index) => (
                <View
                  key={index}
                  style={[
                    styles.bannerContainer,
                    { backgroundColor: banner.backgroundColor },
                  ]}
                >
                  <View style={{ flex: 1, justifyContent: 'center' }}>
                    <View>
                      <Text style={styles.bannerText}>{banner.text}</Text>
                      <TouchableOpacity
                        style={styles.bookButton}
                        onPress={() => console.log('Book Now')}
                      >
                        <Text style={styles.bookButtonText}>{banner.buttonText}</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                  <Image
                    source={{ uri: banner.image }}
                    style={styles.bannerImage}
                    resizeMode="contain"
                  />
                </View>
              ))}
            </Swiper>
          </View>

          {/* Categories */}
          <View style={[globalStyles.section]}>
            <View style={[globalStyles.row, styles.categoryHeader]}>
              <Text style={styles.sectionTitle}>Categories</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Categories')}>
                <Text style={[styles.sectionTitle, styles.viewAll]}>View all</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.categoryContainer}>
              {categories.map((item, index) => (
                <View key={index} style={styles.categoryItem}>
                  <View style={styles.categoryIconWrapper}>
                    <Image source={item.icon} style={styles.categoryIcon} />
                  </View>
                  <Text style={styles.categoryLabel}>{item.label}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* These already use FlatList */}
          <PopularServicesScreen navigation={navigation} />
          <RecommendScreen navigation={navigation} />
          <BestDoctorsScreen navigation={navigation} />
        </>
      }
    />
  );
};

export default HomeScreen;
