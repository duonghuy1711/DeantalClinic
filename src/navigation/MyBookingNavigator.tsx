import React from 'react'
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MyBookingScreen from '../screens/MyBooking/MyBookingScreen';

const MyBookingNavigator = () => {
    const Stack = createNativeStackNavigator();
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MyBookingScreen" component={MyBookingScreen} />
    </Stack.Navigator>
  );
}

export default MyBookingNavigator