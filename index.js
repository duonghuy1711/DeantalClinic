/**
 * @format
 */

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import { initNotifications, registerBackgroundHandler } from './src/notifications/notificationService';

initNotifications();
registerBackgroundHandler();

AppRegistry.registerComponent(appName, () => App);
