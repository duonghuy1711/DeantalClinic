import React from 'react';
import ProfileScreen from '../screens/Profile/ProfileScreen';
import MyProfileScreen from '../screens/Profile/MyProfileScreen';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import TermsPolicyScreen from '../screens/Profile/TermsPolicyScreen';
import FavoritesScreen from '../screens/Profile/FavoritesScreen';
import MedicalRecordScreen from '../screens/Profile/MedicalRecordScreen';

interface ProfileNavigatorProps {
  setIsLoggedIn: React.Dispatch<React.SetStateAction<boolean>>;
}

const ProfileNavigator = ({ setIsLoggedIn }: ProfileNavigatorProps) => {
  const Stack = createNativeStackNavigator();

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ProfileScreen">
        {props => <ProfileScreen {...props} setIsLoggedIn={setIsLoggedIn} />}
      </Stack.Screen>
      <Stack.Screen name="MyProfile">
        {props => <MyProfileScreen {...props} setIsLoggedIn={setIsLoggedIn} />}
      </Stack.Screen>
      <Stack.Screen name="MedicalRecord" component={MedicalRecordScreen} />
      <Stack.Screen name="TermsPolicy" component={TermsPolicyScreen} />
      <Stack.Screen name="Favorites" component={FavoritesScreen} />
    </Stack.Navigator>
  );
};

export default ProfileNavigator;
