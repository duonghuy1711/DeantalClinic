import React from 'react'
import ProfileScreen from '../screens/Profile/ProfileScreen';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const ProfileNavigator = () => {
    const Stack = createNativeStackNavigator();
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="ProfileScreen" component={ProfileScreen} />
      </Stack.Navigator>
    );
}

export default ProfileNavigator