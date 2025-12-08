import AsyncStorage from '@react-native-async-storage/async-storage';
import { BookingInfo } from '../types/booking';

const BOOKING_STORAGE_KEY = '@dental_bookings';
const LEGACY_STORAGE_KEY = '@dental_bookings';

const getStorageKey = (userId?: string | null) =>
  userId ? `${BOOKING_STORAGE_KEY}_${userId}` : BOOKING_STORAGE_KEY;

const getCurrentUserContext = async () => {
  try {
    const [userId, userEmail] = await Promise.all([
      AsyncStorage.getItem('@user_id'),
      AsyncStorage.getItem('@user_email'),
    ]);
    return { userId, userEmail };
  } catch (error) {
    console.log('Error getting current user context:', error);
    return { userId: null, userEmail: null };
  }
};

const migrateLegacyBookings = async (targetUserId: string | undefined, userEmail?: string | null) => {
  if (!targetUserId) {
    return [];
  }
  try {
    const legacyJson = await AsyncStorage.getItem(LEGACY_STORAGE_KEY);
    if (!legacyJson) return [];
    const legacyBookings: BookingInfo[] = JSON.parse(legacyJson) || [];
    const migrated: BookingInfo[] = [];
    const remaining: BookingInfo[] = [];

    legacyBookings.forEach((booking) => {
      const bookingEmail = booking.patientEmail?.trim().toLowerCase();
      const matchByUserId = booking.userId && booking.userId === targetUserId;
      const matchByEmail =
        !booking.userId &&
        bookingEmail &&
        userEmail &&
        bookingEmail === userEmail.trim().toLowerCase();

      if (matchByUserId || matchByEmail) {
        migrated.push({ ...booking, userId: targetUserId });
      } else {
        remaining.push(booking);
      }
    });

    if (migrated.length > 0) {
      await AsyncStorage.setItem(getStorageKey(targetUserId), JSON.stringify(migrated));
    }

    if (remaining.length > 0) {
      await AsyncStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(remaining));
    } else {
      await AsyncStorage.removeItem(LEGACY_STORAGE_KEY);
    }

    return migrated;
  } catch (error) {
    console.log('Error migrating legacy bookings:', error);
    return [];
  }
};

export const saveBooking = async (booking: BookingInfo): Promise<void> => {
  try {
    const { userId: currentUserId } = await getCurrentUserContext();
    const resolvedUserId = booking.userId || currentUserId || undefined;
    const storageKey = getStorageKey(resolvedUserId);
    const existingBookings = await getBookings(resolvedUserId);
    const updatedBookings = [{ ...booking, userId: resolvedUserId }, ...existingBookings];
    await AsyncStorage.setItem(storageKey, JSON.stringify(updatedBookings));
  } catch (error) {
    console.log('Error saving booking:', error);
    throw error;
  }
};

export const getBookings = async (userId?: string): Promise<BookingInfo[]> => {
  try {
    const { userId: storedUserId, userEmail } = await getCurrentUserContext();
    const resolvedUserId = userId ?? storedUserId ?? undefined;
    const storageKey = getStorageKey(resolvedUserId);
    let bookingsJson = await AsyncStorage.getItem(storageKey);

    if (!bookingsJson && resolvedUserId) {
      const migrated = await migrateLegacyBookings(resolvedUserId, userEmail);
      if (migrated.length > 0) {
        return migrated;
      }
    }

    return bookingsJson ? JSON.parse(bookingsJson) : [];
  } catch (error) {
    console.log('Error getting bookings:', error);
    return [];
  }
};

export const updateBookingStatus = async (bookingId: string, status: BookingInfo['status']): Promise<void> => {
  try {
    const { userId } = await getCurrentUserContext();
    const resolvedUserId = userId ?? undefined;
    const bookings = await getBookings(resolvedUserId);
    const updatedBookings = bookings.map(booking => 
      booking.id === bookingId ? { ...booking, status } : booking
    );
    await AsyncStorage.setItem(getStorageKey(resolvedUserId), JSON.stringify(updatedBookings));
  } catch (error) {
    console.log('Error updating booking status:', error);
    throw error;
  }
};

export const deleteBooking = async (bookingId: string): Promise<void> => {
  try {
    const { userId } = await getCurrentUserContext();
    const resolvedUserId = userId ?? undefined;
    const bookings = await getBookings(resolvedUserId);
    const updatedBookings = bookings.filter(booking => booking.id !== bookingId);
    await AsyncStorage.setItem(getStorageKey(resolvedUserId), JSON.stringify(updatedBookings));
  } catch (error) {
    console.log('Error deleting booking:', error);
    throw error;
  }
};

export const clearAllBookings = async (userId?: string): Promise<void> => {
  try {
    const { userId: storedUserId } = await getCurrentUserContext();
    const resolvedUserId = userId ?? storedUserId ?? undefined;
    await AsyncStorage.removeItem(getStorageKey(resolvedUserId));
  } catch (error) {
    console.log('Error clearing bookings:', error);
    throw error;
  }
};
