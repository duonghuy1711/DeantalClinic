import React from 'react'
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import CategoriesScreen from '../screens/Categories/CategoriesScreen';
import PulmonologyScreen from '../screens/Categories/PulmonologyScreen';
import CosmeticScreen from '../screens/Categories/CosmeticScreen';

const CategoriesNavigator = () => {
    const Stack = createNativeStackNavigator();
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="CategoriesScreen" component={CategoriesScreen} />
      <Stack.Screen name="Pulmonology" component={PulmonologyScreen} />
      <Stack.Screen name="Cosmetic" component={CosmeticScreen} />
    </Stack.Navigator>
  );
}

export default CategoriesNavigator