import { View, Text } from 'react-native';
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeNavigator from './HomeNavigator';
import CategoriesNavigator from './CategoriesNavigator';
import MyBookingNavigator from './MyBookingNavigator';
import ProfileNavigator from './ProfileNavigator';
import FlappyBirdNavigator from './FlappyBirdNavigator';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';

const Tab = createBottomTabNavigator();

const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => {
        const routeName = getFocusedRouteNameFromRoute(route) ?? '';

        // Chỉ ẩn tab bar khi đang ở màn hình này
        const hiddenRoutes = ['PopularServicesSection', 'RecommendSection'];

        const shouldHideTabBar = hiddenRoutes.includes(routeName);

        return {
          headerShown: false,
          tabBarStyle: shouldHideTabBar
            ? { display: 'none' }
            : {
                height: 60,
                paddingBottom: 5,
                paddingTop: 5,
              },
          tabBarIcon: ({ focused, color, size }) => {
            color = focused ? '#0066cc' : 'gray';
            size = focused ? 24 : 20;
            let iconName = '';

            switch (route.name) {
              case 'Home':
                iconName = focused ? 'home' : 'home-outline';
                break;
              case 'Categories':
                iconName = focused ? 'grid' : 'grid-outline';
                break;
              case 'MyBooking':
                iconName = focused ? 'calendar' : 'calendar-outline';
                break;
              case 'Profile':
                iconName = focused ? 'person' : 'person-outline';
                break;
              case 'FlappyBird':
                iconName = focused ? 'game-controller' : 'game-controller-outline';
                break;
            }

            return <Ionicons name={iconName} size={size} color={color} />;
          },
        };
      }}
    >
      <Tab.Screen name="Home" component={HomeNavigator} />
      <Tab.Screen name="Categories" component={CategoriesNavigator} />
      <Tab.Screen name="MyBooking" component={MyBookingNavigator} />
      <Tab.Screen name="Profile" component={ProfileNavigator} />
      <Tab.Screen 
        name="FlappyBird" 
        component={FlappyBirdNavigator}
        options={{
          tabBarLabel: 'Game',
        }}
      />
    </Tab.Navigator>
  );
};

export default TabNavigator;
