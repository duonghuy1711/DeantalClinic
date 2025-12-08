import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeNavigator from './HomeNavigator';
import MyBookingNavigator from './MyBookingNavigator';
import ProfileNavigator from './ProfileNavigator';
import NotificationScreen from '../screens/NotificationScreen';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { navigate } from './navigationRef';
import BookNavigator from './BookNavigator';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Platform, View, Text, StyleSheet } from 'react-native';
import { useNotificationBadgeStore } from '../store/notificationBadgeStore';

interface TabNavigatorProps {
  setIsLoggedIn: React.Dispatch<React.SetStateAction<boolean>>;
}

const Tab = createBottomTabNavigator();

const TabNavigator = ({ setIsLoggedIn }: TabNavigatorProps) => {
  const insets = useSafeAreaInsets();
  const { count, refresh } = useNotificationBadgeStore();

  React.useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  return (
    <Tab.Navigator
      screenOptions={({ route }) => {
        const routeName = getFocusedRouteNameFromRoute(route) ?? '';

        // Chỉ ẩn tab bar khi đang ở màn hình này
        const hiddenRoutes = [
          'PopularServicesSection',
          'RecommendSection',
          'Pulmonology',
          'Cosmetic',
        ];

        const shouldHideTabBar = hiddenRoutes.includes(routeName);
        
        // Tính toán padding bottom với safe area cho iOS
        const bottomPadding = Platform.OS === 'ios' 
          ? Math.max(insets.bottom, 0) 
          : 0;
        const tabBarHeight = Platform.OS === 'ios'
          ? 56 + bottomPadding
          : 60;

        return {
          headerShown: false,
          tabBarStyle: shouldHideTabBar
            ? { display: 'none' }
            : {
                height: tabBarHeight,
                paddingBottom: bottomPadding > 0 ? bottomPadding : Platform.OS === 'ios' ? 8 : 4,
                paddingTop: Platform.OS === 'ios' ? 6 : 4,
                paddingHorizontal: Platform.OS === 'ios' ? 8 : 12,
                backgroundColor: '#fff',
                borderTopWidth: 1,
                borderTopColor: '#e8e8e8',
                elevation: Platform.OS === 'android' ? 10 : 0,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: -2 },
                shadowOpacity: 0.08,
                shadowRadius: 8,
              },
          tabBarIcon: ({ focused, color, size }) => {
            color = focused ? '#0066cc' : '#8a8a8a';
            // Tất cả icon có cùng size để đồng nhất
            size = focused ? 26 : 22;
            const renderIcon = (iconName: string, iconColor = color) => (
              <Ionicons name={iconName} size={size} color={iconColor} />
            );

            switch (route.name) {
              case 'Home': {
                const iconName = focused ? 'home' : 'home-outline';
                return renderIcon(iconName);
              }
              case 'Book': {
                const iconName = focused ? 'add-circle' : 'add-circle-outline';
                return renderIcon(iconName, '#0066cc');
              }
              case 'Notifications': {
                const iconName = focused ? 'notifications' : 'notifications-outline';
                return (
                  <View>
                    {renderIcon(iconName)}
                    {count > 0 && (
                      <View style={tabStyles.badge}>
                        <Text style={tabStyles.badgeText}>{count > 99 ? '99+' : count}</Text>
                      </View>
                    )}
                  </View>
                );
              }
              case 'MyBooking': {
                const iconName = focused ? 'calendar' : 'calendar-outline';
                return renderIcon(iconName);
              }
              case 'Profile': {
                const iconName = focused ? 'person' : 'person-outline';
                return renderIcon(iconName);
              }
              default:
                return renderIcon('ellipse');
            }
          },
          tabBarLabelStyle: {
            fontSize: Platform.OS === 'ios' ? 10 : 11,
            fontWeight: '600',
            marginTop: Platform.OS === 'ios' ? 2 : 2,
            marginBottom: 0,
          },
          tabBarItemStyle: {
            paddingVertical: Platform.OS === 'ios' ? 2 : 0,
            paddingHorizontal: Platform.OS === 'ios' ? 2 : 4,
          },
          tabBarActiveTintColor: '#0066cc',
          tabBarInactiveTintColor: '#8a8a8a',
        };
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeNavigator}
        options={{ tabBarLabel: 'Trang chủ' }}
      />
      <Tab.Screen
        name="MyBooking"
        component={MyBookingNavigator}
        options={{ tabBarLabel: 'Lịch hẹn' }}
      />
      <Tab.Screen
        name="Book"
        component={BookNavigator}
        options={{ tabBarLabel: 'Đặt lịch' }}
      />
      <Tab.Screen
        name="Notifications"
        component={NotificationScreen}
        options={{ tabBarLabel: 'Thông báo' }}
      />
      <Tab.Screen
        name="Profile"
        options={{ tabBarLabel: 'Hồ sơ' }}
      >
        {props => <ProfileNavigator {...props} setIsLoggedIn={setIsLoggedIn} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

export default TabNavigator;

const tabStyles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: -4,
    right: -10,
    minWidth: 16,
    paddingHorizontal: 3,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#ff4d6d',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    fontSize: 9,
    color: '#fff',
    fontWeight: '700',
  },
});
