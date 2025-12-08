import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import TabNavigator from './TabNavigator';
import PulmonologyScreen from '../screens/Categories/PulmonologyScreen';
import CosmeticScreen from '../screens/Categories/CosmeticScreen';
import BookingNotificationScreen from '../screens/Booking/BookingNotificationScreen';
import NotificationScreen from '../screens/NotificationScreen';
import NotificationDetailScreen from '../screens/NotificationDetailScreen';
import ChatbotScreen from '../screens/ChatbotScreen';

const Stack = createNativeStackNavigator();

const RootNavigator = ({ setIsLoggedIn }: any) => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs">
        {props => <TabNavigator {...props} setIsLoggedIn={setIsLoggedIn} />}
      </Stack.Screen>
      <Stack.Screen name="Pulmonology" component={PulmonologyScreen} />
      <Stack.Screen name="Cosmetic" component={CosmeticScreen} />
      <Stack.Screen name="BookingNotification" component={BookingNotificationScreen} />
      <Stack.Screen name="Notifications" component={NotificationScreen} />
      <Stack.Screen name="NotificationDetail" component={NotificationDetailScreen} />
      <Stack.Screen name="Chatbot" component={ChatbotScreen} />
    </Stack.Navigator>
  );
};

export default RootNavigator;
