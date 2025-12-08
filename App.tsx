import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { StatusBar, Platform, Text, TextInput } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppRouter from './src/navigation/AppRouter';
import { navigationRef, setNavigationRef } from './src/navigation/navigationRef';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const App = () => {
  // Normalize font scaling across platforms (avoid oversized text on iOS)
  // This keeps visual sizes consistent regardless of system Dynamic Type
  // You can remove if you want to respect system font scaling
  // Safe to call multiple times
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  if (Text.defaultProps == null) Text.defaultProps = {};
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  Text.defaultProps.allowFontScaling = false;
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  if (TextInput.defaultProps == null) TextInput.defaultProps = {};
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  TextInput.defaultProps.allowFontScaling = false;
  // Bảo đảm fonts được load trên iOS nếu autolink bỏ sót
  // No-op nếu đã load
  Ionicons.loadFont();
  FontAwesome.loadFont();
  MaterialCommunityIcons.loadFont();
  const theme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: '#ffffff',
      card: '#ffffff',
    },
  };
  return (
    <SafeAreaProvider>
      <StatusBar 
        hidden={false}
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent={Platform.OS === 'android'}
      />
      <NavigationContainer ref={(ref) => setNavigationRef(ref)} theme={theme}>
        <AppRouter />
      </NavigationContainer>
    </SafeAreaProvider>
  );
};

export default App;
