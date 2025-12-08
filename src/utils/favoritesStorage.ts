import AsyncStorage from '@react-native-async-storage/async-storage';

export type FavoriteService = {
  id: number;
  name: string;
  description?: string;
  price?: number;
  category?: string;
  image?: any;
};

const FAVORITES_KEY = '@favorite_services';

export const getFavorites = async (): Promise<FavoriteService[]> => {
  try {
    const json = await AsyncStorage.getItem(FAVORITES_KEY);
    return json ? (JSON.parse(json) as FavoriteService[]) : [];
  } catch (error) {
    console.log('Error reading favorites:', error);
    return [];
  }
};

export const isFavorite = async (serviceId: number): Promise<boolean> => {
  const favorites = await getFavorites();
  return favorites.some(s => s.id === serviceId);
};

export const setFavorites = async (services: FavoriteService[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(services));
  } catch (error) {
    console.log('Error saving favorites:', error);
    throw error;
  }
};

export const toggleFavorite = async (service: FavoriteService): Promise<FavoriteService[]> => {
  const current = await getFavorites();
  const exists = current.some(s => s.id === service.id);
  const updated = exists ? current.filter(s => s.id !== service.id) : [service, ...current];
  await setFavorites(updated);
  return updated;
};


