import notifee, { AndroidImportance, EventType, AuthorizationStatus } from '@notifee/react-native';
import { Platform } from 'react-native';
import { navigate } from '../navigation/navigationRef';

const ANDROID_CHANNEL_ID = 'booking-updates';

export async function initNotifications(): Promise<void> {
  // Request permission
  await requestNotificationPermission();

  // Create Android channel
  await notifee.createChannel({
    id: ANDROID_CHANNEL_ID,
    name: 'Booking Updates',
    importance: AndroidImportance.HIGH,
  });

  // Foreground events (taps, actions)
  notifee.onForegroundEvent(async ({ type, detail }) => {
    if (type === EventType.PRESS) {
      const bookingId = detail.notification?.data?.bookingId as string | undefined;
      if (bookingId) {
        navigate('BookingNotification', { bookingId });
      } else {
        navigate('MyBooking');
      }
    }
  });
}

export async function requestNotificationPermission() {
  const settings = await notifee.requestPermission();
  if (Platform.OS === 'ios') {
    if (settings.authorizationStatus >= AuthorizationStatus.AUTHORIZED) {
      // authorized
    }
  }
}

// Background events
export async function registerBackgroundHandler(): Promise<void> {
  notifee.onBackgroundEvent(async ({ type, detail }) => {
    if (type === EventType.PRESS) {
      const bookingId = detail.notification?.data?.bookingId as string | undefined;
      if (bookingId) {
        navigate('BookingNotification', { bookingId });
      } else {
        navigate('MyBooking');
      }
    }
  });
}

export async function showBookingSuccessNotification(params: {
  bookingId: string;
  serviceName: string;
  doctorName: string;
  date: string;
  time: string;
}): Promise<void> {
  await notifee.displayNotification({
    title: 'Đặt lịch thành công',
    body: `${params.serviceName} với ${params.doctorName} vào ${params.time} ${params.date}`,
    android: {
      channelId: ANDROID_CHANNEL_ID,
      pressAction: { id: 'default' },
    },
    data: { bookingId: params.bookingId },
  });
} 