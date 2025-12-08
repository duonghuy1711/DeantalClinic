import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/home/HomeScreen';
import PopularServicesScreen from '../screens/home/PopularServicesScreen';
import PopularServicesSection from '../screens/home/PopularServicesSection';
import RecommendScreen from '../screens/home/RecommendScreen';
import RecommendSection from '../screens/home/RecommendSection';
import BestDoctorsScreen from '../screens/home/BestDoctorsScreen';
import BestDoctorsSection from '../screens/home/BestDoctorsSection';
import ServiceReviewScreen from '../screens/home/ServiceReviewScreen';
import SelectServiceScreen from '../screens/Booking/SelectServiceScreen';
import SelectBranchScreen from '../screens/Booking/SelectBranchScreen';
import SelectDoctorScreen from '../screens/Booking/SelectDoctorScreen';
import ConfirmBookingScreen from '../screens/Booking/ConfirmBookingScreen';

const HomeNavigator = () => {
  const Stack = createNativeStackNavigator();
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeScreen" component={HomeScreen} />
      <Stack.Screen
        name="PopularServicesScreen"
        component={PopularServicesScreen}
      />
      <Stack.Screen
        name="PopularServicesSection"
        component={PopularServicesSection}
      />
        <Stack.Screen
        name="RecommendScreen"
        component={RecommendScreen}
      />
        <Stack.Screen
        name="RecommendSection"
        component={RecommendSection}
      />
        <Stack.Screen
        name="ServiceReview"
        component={ServiceReviewScreen}
      />
        <Stack.Screen
        name="BestDoctorsScreen"
        component={BestDoctorsScreen}
      />
        <Stack.Screen
        name="BestDoctorsSection"
        component={BestDoctorsSection}
      />
      {/* Booking screens accessible from Home */}
      <Stack.Screen name="SelectService" component={SelectServiceScreen} />
      <Stack.Screen name="SelectBranch" component={SelectBranchScreen} />
      <Stack.Screen name="SelectDoctor" component={SelectDoctorScreen} />
      <Stack.Screen name="ConfirmBooking" component={ConfirmBookingScreen} />
    </Stack.Navigator>
  );
};

export default HomeNavigator;
