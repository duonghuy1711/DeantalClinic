import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MyBookingScreen from '../screens/MyBooking/MyBookingScreen';
import SelectServiceScreen from '../screens/Booking/SelectServiceScreen';
import SelectBranchScreen from '../screens/Booking/SelectBranchScreen';
import SelectDoctorScreen from '../screens/Booking/SelectDoctorScreen';
import ConfirmBookingScreen from '../screens/Booking/ConfirmBookingScreen';
import BookingDebugScreen from '../screens/Booking/BookingDebugScreen';
import TestNavigationScreen from '../screens/Booking/TestNavigationScreen';
import TreatmentPlanScreen from '../screens/Treatment/TreatmentPlanScreen';
import TreatmentDetailScreen from '../screens/Treatment/TreatmentDetailScreen';

const MyBookingNavigator = () => {
  const Stack = createNativeStackNavigator();
  
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MyBookingScreen" component={MyBookingScreen} />
      <Stack.Screen name="SelectService" component={SelectServiceScreen} />
      <Stack.Screen name="SelectBranch" component={SelectBranchScreen} />
      <Stack.Screen name="SelectDoctor" component={SelectDoctorScreen} />
      <Stack.Screen name="ConfirmBooking" component={ConfirmBookingScreen} />
      <Stack.Screen name="BookingDebug" component={BookingDebugScreen} />
      <Stack.Screen name="TestNavigation" component={TestNavigationScreen} />
      <Stack.Screen name="TreatmentPlanScreen" component={TreatmentPlanScreen} />
      <Stack.Screen name="TreatmentDetailScreen" component={TreatmentDetailScreen} />
    </Stack.Navigator>
  );
};

export default MyBookingNavigator;
