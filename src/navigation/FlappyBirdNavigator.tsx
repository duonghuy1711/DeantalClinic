import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import FlappyBirdGame from '../screens/FlappyBird/FlappyBirdGame';

const Stack = createNativeStackNavigator();

const FlappyBirdNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Screen name="FlappyBirdGame" component={FlappyBirdGame} />
    </Stack.Navigator>
  );
};

export default FlappyBirdNavigator;