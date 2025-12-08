import AsyncStorage from '@react-native-async-storage/async-storage';
import { DentalService } from '../types/booking';
import { stripHtmlTags } from './htmlUtils';

export interface StoredServicePreference {
  id: string;
  name: string;
  description: string;
  price?: number;
  duration?: number;
  category?: string;
  source?: string;
  updatedAt: string;
}

const STORAGE_KEY = '@selected_service_preference';

const normalizeNumber = (value: any): number | undefined => {
  if (typeof value === 'number' && !isNaN(value)) {
    return value;
  }
  if (typeof value === 'string') {
    const parsed = Number(value);
    if (!isNaN(parsed)) {
      return parsed;
    }
  }
  return undefined;
};

export const mapServiceToPreference = (
  service: Partial<DentalService> & { id?: string | number; name?: string },
  source: string = 'booking_flow'
): StoredServicePreference => {
  const id = service.id != null ? String(service.id as any) : Date.now().toString();

  return {
    id,
    name: service.name || 'Dịch vụ nha khoa',
    description: stripHtmlTags(service.description || 'Thông tin đang cập nhật'),
    price: normalizeNumber(service.price),
    duration: normalizeNumber(service.duration),
    category: service.category,
    source,
    updatedAt: new Date().toISOString(),
  };
};

export const saveSelectedServicePreference = async (
  service: Partial<DentalService> & { id?: string | number; name?: string },
  source: string = 'booking_flow'
): Promise<StoredServicePreference> => {
  try {
    const payload = mapServiceToPreference(service, source);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return payload;
  } catch (error) {
    console.log('Error saving selected service preference:', error);
    throw error;
  }
};

export const getSelectedServicePreference = async (): Promise<StoredServicePreference | null> => {
  try {
    const json = await AsyncStorage.getItem(STORAGE_KEY);
    if (!json) return null;
    return JSON.parse(json);
  } catch (error) {
    console.log('Error reading selected service preference:', error);
    return null;
  }
};

export const clearSelectedServicePreference = async () => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.log('Error clearing selected service preference:', error);
  }
};

