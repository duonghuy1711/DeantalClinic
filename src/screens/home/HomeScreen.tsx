import React, { useState, useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';
import { View, Text, Image, TouchableOpacity, FlatList, Animated, ImageBackground, StyleSheet, Platform, Dimensions, TextInput } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { globalStyles } from '../../constants/globalStyles';
import styles from '../home/HomeScreenStyles';
import PopularServicesScreen from './PopularServicesScreen';
import RecommendScreen from './RecommendScreen';
import LinearGradient from 'react-native-linear-gradient';
import { scale } from '../../utils/scale';
import { SafeAreaView } from 'react-native-safe-area-context';

const data = [{}];

const banners = [
  {
    text: 'Đau răng? Đặt lịch ngay',
    image: require('../../assets/images/Dentaltrauma.png'),
    buttonText: 'Đặt lịch',
  },
  {
    text: 'Khám tổng quát, tẩy trắng, niềng răng',
    image: require('../../assets/images/Dentalcheckup.png'),
    buttonText: 'Đặt lịch',
  },
  {
    text: 'Chăm sóc răng miệng dễ dàng',
    image: require('../../assets/images/Dentalbonding.png'),
    buttonText: 'Đặt lịch',
  },
];

const { width } = Dimensions.get('window');

const HomeScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();
  const floatAnim = React.useRef(new Animated.Value(0)).current;
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [searchText, setSearchText] = useState('');
  const [userName, setUserName] = useState('Bạn');
  const scrollX = React.useRef(new Animated.Value(0)).current;
  const listRef = React.useRef<FlatList<any>>(null);
  const loopData = React.useMemo(() => [banners[banners.length-1], ...banners, banners[0]], []);
  const indexRef = React.useRef(1);
  const autoplayRef = React.useRef<any>(null);
  const highlight = React.useRef(new Animated.Value(0)).current;

  // Load user name from AsyncStorage
  useEffect(() => {
    const loadUserName = async () => {
      try {
        const storedName = await AsyncStorage.getItem('@user_full_name');
        if (storedName) {
          setUserName(storedName);
        }
      } catch (error) {
        console.log('Error loading user name:', error);
      }
    };
    loadUserName();
  }, []);

  // Listen for focus to reload user name when coming back to this screen
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      const loadUserName = async () => {
        try {
          const storedName = await AsyncStorage.getItem('@user_full_name');
          if (storedName) {
            setUserName(storedName);
          }
        } catch (error) {
          console.log('Error loading user name:', error);
        }
      };
      loadUserName();
    });
    return unsubscribe;
  }, [navigation]);


  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: 1, duration: 2500, useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 2500, useNativeDriver: true }),
      ])
    ).start();
  }, [floatAnim]);

  // Đặt vị trí ban đầu và giá trị scrollX khớp vị trí
  React.useEffect(() => {
    requestAnimationFrame(() => {
      listRef.current?.scrollToOffset({ offset: width, animated: false });
      scrollX.setValue(width);
    });
  }, [width, scrollX]);

  // Autoplay (có delay khởi động để chắc chắn FlatList đã mount)
  React.useEffect(() => {
    const start = setTimeout(() => {
      const id = setInterval(() => {
        const next = indexRef.current + 1;
        listRef.current?.scrollToOffset({ offset: next * width, animated: true });
        indexRef.current = next;
      }, 3000);
      autoplayRef.current = id;
    }, 800);
    return () => {
      clearTimeout(start);
      if (autoplayRef.current) clearInterval(autoplayRef.current);
    };
  }, [width]);

  const translateY = floatAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -6] });
  const rotate = floatAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '3deg'] });

  return (
    <ImageBackground 
      source={require('../../../assets/image.png')} 
      style={{ flex: 1 }}
      resizeMode="cover"
    >
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <FlatList
        data={data}
        keyExtractor={(_, index) => index.toString()}
        renderItem={null}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 10 }}
        ListHeaderComponent={
          <>
            {/* Header */}
            <View
              style={[
                globalStyles.section,
                {
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingTop: Platform.OS === 'ios' ? 12 : 20,
                  paddingBottom: 12,
                },
              ]}
            >
              <Image
                source={require('../../assets/images/avatar.png')}
                style={styles.avatar}
              />
              <View style={{ flex: 1, marginLeft: 14, justifyContent: 'center' }}>
                <Text style={styles.userName} numberOfLines={1} ellipsizeMode="tail">
                  {userName}
                </Text>
                <Text style={styles.userMessage} numberOfLines={1}>
                  Rất vui được gặp lại bạn
                </Text>
              </View>
            </View>

            {/* Search Bar */}
            <View style={[globalStyles.section, { paddingTop: 8, paddingBottom: 8 }]}>
              <View style={styles.searchContainer}>
                <Ionicons name="search" size={20} color="#807a7a" style={styles.searchIcon} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Tìm kiếm dịch vụ..."
                  placeholderTextColor="#807a7a"
                  value={searchText}
                  onChangeText={setSearchText}
                  returnKeyType="search"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                {searchText.length > 0 && (
                  <TouchableOpacity
                    onPress={() => setSearchText('')}
                    style={styles.searchClearButton}
                  >
                    <Ionicons name="close-circle" size={20} color="#807a7a" />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Banner Carousel (FlatList loop mượt) */}
            <View style={styles.swiperWrapper}>
              <Animated.FlatList
                ref={listRef}
                data={loopData}
                keyExtractor={(_, i) => `banner-${i}`}
                horizontal
                pagingEnabled
                bounces={false}
                showsHorizontalScrollIndicator={false}
                scrollEventThrottle={16}
                onScroll={Animated.event(
                  [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                  { useNativeDriver: true }
                )}
                onMomentumScrollEnd={(e) => {
                  const x = e.nativeEvent.contentOffset.x;
                  const rawIndex = Math.round(x / width);
                  if (rawIndex === 0) {
                    listRef.current?.scrollToOffset({ offset: (loopData.length - 2) * width, animated: false });
                    indexRef.current = loopData.length - 2;
                    setCurrentIndex(loopData.length - 3);
                  } else if (rawIndex === loopData.length - 1) {
                    listRef.current?.scrollToOffset({ offset: width, animated: false });
                    indexRef.current = 1;
                    setCurrentIndex(0);
                  } else {
                    indexRef.current = rawIndex;
                    setCurrentIndex(rawIndex - 1);
                  }

                  // Trigger flash highlight on active slide
                  highlight.stopAnimation();
                  highlight.setValue(0);
                  Animated.sequence([
                    Animated.timing(highlight, { toValue: 1, duration: 260, useNativeDriver: true }),
                    Animated.timing(highlight, { toValue: 0, duration: 520, useNativeDriver: true }),
                  ]).start();

                }}
                initialScrollIndex={1}
                getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
                renderItem={({ item, index }) => {
                  const realIndex = index - 1; // map to banners index
                  const inputRange = [ (index-1)*width, index*width, (index+1)*width ];
                  const imageScale = scrollX.interpolate({
                    inputRange,
                    outputRange: [1.05, 1, 1.05],
                    extrapolate: 'clamp',
                  });
                  const imageOpacity = scrollX.interpolate({
                    inputRange,
                    outputRange: [0.6, 1, 0.6],
                    extrapolate: 'clamp',
                  });
                  const textOpacity = scrollX.interpolate({
                    inputRange,
                    outputRange: [0, 1, 0],
                    extrapolate: 'clamp',
                  });
                  const textTranslate = scrollX.interpolate({
                    inputRange,
                    outputRange: [20, 0, 20],
                    extrapolate: 'clamp',
                  });
                  const buttonScale = scrollX.interpolate({
                    inputRange,
                    outputRange: [0.8, 1, 0.8],
                    extrapolate: 'clamp',
                  });
                  const buttonOpacity = textOpacity;
                  const centerFactor = textOpacity; // 0 at sides, 1 at center
                  const flashOpacity = Animated.multiply(centerFactor, highlight.interpolate({ inputRange: [0, 1], outputRange: [0, 0.35] }));

                  return (
                    <View style={[styles.bannerContainer, { width: width - 32 }]}> 
                      <View style={styles.bannerImageWrapper}>
                        <Animated.Image
                          source={item.image}
                          style={{ width: '100%', height: '100%', borderRadius: 24, opacity: imageOpacity, transform: [{ scale: imageScale }] }}
                          resizeMode="cover"
                        />
                        <Animated.View
                          pointerEvents="none"
                          style={{
                            position: 'absolute',
                            top: 0,
                            right: 0,
                            bottom: 0,
                            left: 0,
                            backgroundColor: 'rgba(0,0,0,0.2)',
                            opacity: imageOpacity.interpolate({ inputRange: [0.6, 1], outputRange: [1, 0.6], extrapolate: 'clamp' }),
                            borderRadius: 24,
                          }}
                        />
                        {/* Flash highlight when slide becomes active */}
                        <Animated.View
                          pointerEvents="none"
                          style={{
                            position: 'absolute',
                            top: 0,
                            right: 0,
                            bottom: 0,
                            left: 0,
                            backgroundColor: '#ffffff',
                            opacity: flashOpacity,
                            borderRadius: 24,
                          }}
                        />
                      </View>
                      <LinearGradient
                        colors={["rgba(0,0,0,0.4)", "rgba(0,0,0,0.1)"]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderRadius: 24 }}
                      />
                      <View style={{ flex: 1, justifyContent: 'center', padding: Platform.OS === 'ios' ? 20 : scale(24), paddingBottom: Platform.OS === 'ios' ? 18 : scale(20) }}>
                        <Animated.View style={{ opacity: textOpacity, transform: [{ translateY: textTranslate }] }}>
                          <Text style={styles.bannerText}>{item.text}</Text>
                        </Animated.View>
                        <Animated.View style={{ opacity: buttonOpacity, transform: [{ scale: buttonScale }] }}>
                          <TouchableOpacity
                            style={styles.bookButton}
                            onPress={() => navigation.navigate('SelectService')}
                            activeOpacity={0.85}
                          >
                            <View style={styles.bookButtonContent}>
                              <Text style={styles.bookButtonText}>{item.buttonText}</Text>
                              <Ionicons name="arrow-forward" size={Platform.OS === 'ios' ? 16 : 18} color="#00b4d8" style={{ marginLeft: 6 }} />
                            </View>
                          </TouchableOpacity>
                        </Animated.View>
                      </View>
                    </View>
                  );
                }}
              />
            </View>

            {/* These already use FlatList */}
            <PopularServicesScreen navigation={navigation} searchQuery={searchText} />
            <RecommendScreen navigation={navigation} searchQuery={searchText} />
          </>
        }
      />

      {/* Floating Chatbot Button */}
      <TouchableOpacity
        style={[
          styles.chatbotButton,
          { bottom: Platform.OS === 'ios' ? insets.bottom + 20 : 24 }
        ]}
        onPress={() => navigation.navigate('Chatbot')}
        activeOpacity={0.8}
      >
        <Animated.View style={[
          styles.chatbotButtonContent,
          { transform: [{ translateY }, { rotate }] }
        ]}>
          <Ionicons name="chatbubble-ellipses" size={22} color="white" />
        </Animated.View>
      </TouchableOpacity>

      </SafeAreaView>
    </ImageBackground>
  );
};

export default HomeScreen;
