import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SelectServiceScreen from '../screens/Booking/SelectServiceScreen';
import SelectBranchScreen from '../screens/Booking/SelectBranchScreen';
import SelectDoctorScreen from '../screens/Booking/SelectDoctorScreen';
import ConfirmBookingScreen from '../screens/Booking/ConfirmBookingScreen';

const Stack = createNativeStackNavigator();

const BookNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="SelectService" component={SelectServiceScreen} />
      <Stack.Screen name="SelectBranch" component={SelectBranchScreen} />
      <Stack.Screen name="SelectDoctor" component={SelectDoctorScreen} />
      <Stack.Screen name="ConfirmBooking" component={ConfirmBookingScreen} />
    </Stack.Navigator>
  );
};

export default BookNavigator; 