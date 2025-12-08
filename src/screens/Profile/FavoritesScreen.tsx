import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, Image, TouchableOpacity, Platform, SafeAreaView } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { FavoriteService, getFavorites, toggleFavorite } from '../../utils/favoritesStorage';
import { globalStyles } from '../../constants/globalStyles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ms, scale, verticalScale } from '../../utils/scale';
import { stripHtmlTags } from '../../utils/htmlUtils';

const FavoritesScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();
  const [favorites, setFavorites] = useState<FavoriteService[]>([]);

  const load = async () => {
    const list = await getFavorites();
    setFavorites(list);
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', load);
    load();
    return unsubscribe;
  }, [navigation]);

  const formatPrice = (value?: number) => {
    if (typeof value !== 'number') return '';
    try {
      return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
    } catch {
      return `${value} VND`;
    }
  };

  const renderItem = ({ item }: { item: FavoriteService }) => (
    <View style={styles.card}>
      <View style={styles.imageContainer}>
        <Image source={require('../../assets/images/Dentalcheckup.png')} style={styles.image} />
        <TouchableOpacity
          style={styles.heartIcon}
          onPress={async () => {
            const updated = await toggleFavorite(item);
            setFavorites(updated);
          }}
        >
          <Ionicons name="heart" size={16} color={'red'} />
        </TouchableOpacity>
      </View>
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={1}>{item.name}</Text>
        {!!item.description && (
          <Text style={styles.desc} numberOfLines={2}>{stripHtmlTags(item.description)}</Text>
        )}
        <Text style={styles.price}>{formatPrice(item.price)}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[globalStyles.container]} edges={['top']}>
      <View style={[
        styles.header,
        { paddingTop: Platform.OS === 'ios' ? 12 : verticalScale(20) }
      ]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Yêu thích</Text>
        </View>
        <View style={styles.headerSpacer} />
      </View>
      {favorites.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.empty}>Chưa có dịch vụ yêu thích</Text>
        </View>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={(i) => String(i.id)}
          renderItem={renderItem}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + 20 }
          ]}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

export default FavoritesScreen;

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Platform.OS === 'ios' ? 16 : scale(16),
    paddingBottom: Platform.OS === 'ios' ? 12 : verticalScale(16),
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E7',
  },
  backButton: {
    padding: Platform.OS === 'ios' ? 4 : scale(4),
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: Platform.OS === 'ios' ? 18 : ms(18),
    fontWeight: '600',
    color: '#000',
  },
  headerSpacer: {
    width: Platform.OS === 'ios' ? 32 : scale(32),
  },
  listContent: {
    paddingHorizontal: Platform.OS === 'ios' ? 16 : scale(16),
    paddingTop: Platform.OS === 'ios' ? 12 : verticalScale(12),
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: Platform.OS === 'ios' ? 12 : verticalScale(12),
  },
  card: {
    width: Platform.OS === 'ios' ? '48%' : '48%',
    borderWidth: 1,
    borderColor: Platform.OS === 'ios' ? '#E5E5E7' : '#ccc',
    borderRadius: Platform.OS === 'ios' ? 12 : scale(15),
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: Platform.OS === 'ios' ? 1 : 2,
    },
    shadowOpacity: Platform.OS === 'ios' ? 0.05 : 0.1,
    shadowRadius: Platform.OS === 'ios' ? 4 : 6,
    elevation: Platform.OS === 'android' ? 2 : 0,
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: Platform.OS === 'ios' ? 110 : verticalScale(120),
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
    borderTopLeftRadius: Platform.OS === 'ios' ? 12 : scale(15),
    borderTopRightRadius: Platform.OS === 'ios' ? 12 : scale(15),
  },
  heartIcon: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 8 : scale(10),
    right: Platform.OS === 'ios' ? 8 : scale(10),
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: Platform.OS === 'ios' ? 16 : scale(20),
    padding: Platform.OS === 'ios' ? 5 : scale(6),
  },
  content: {
    padding: Platform.OS === 'ios' ? 12 : scale(10),
    minHeight: Platform.OS === 'ios' ? 85 : verticalScale(90),
  },
  title: {
    fontWeight: '700',
    fontSize: Platform.OS === 'ios' ? 14 : ms(14),
    marginBottom: Platform.OS === 'ios' ? 4 : scale(4),
    color: '#000',
  },
  desc: {
    color: '#666',
    fontSize: Platform.OS === 'ios' ? 12 : ms(12),
    marginBottom: Platform.OS === 'ios' ? 6 : scale(4),
    lineHeight: Platform.OS === 'ios' ? 16 : 18,
  },
  price: {
    fontSize: Platform.OS === 'ios' ? 14 : ms(14),
    fontWeight: '700',
    color: '#0066cc',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 60 : verticalScale(80),
  },
  empty: {
    fontSize: Platform.OS === 'ios' ? 16 : ms(16),
    textAlign: 'center',
    color: '#666',
  },
});


