import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { EntriesProvider } from '../context/EntriesContext';
import { CategoryEntriesScreen } from '../screens/entries/CategoryEntriesScreen';
import { EntryDetailsScreen } from '../screens/entries/EntryDetailsScreen';
import { EntryFormScreen } from '../screens/entries/EntryFormScreen';
import { PhotoViewerScreen } from '../screens/entries/PhotoViewerScreen';
import { CATEGORIES } from '../types/entry';
import { MainTabs } from './MainTabs';
import { stackScreenOptions } from './screenOptions';
import type { AppStackParamList } from './types';

const Stack = createNativeStackNavigator<AppStackParamList>();

/**
 * Root stack of the logged-in app. The tabs are its first screen; details, the form and the
 * other dynamic screens are pushed on top of the tabs.
 */
export function AppNavigator() {
  return (
    <EntriesProvider>
      <Stack.Navigator screenOptions={stackScreenOptions}>
        <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
        <Stack.Screen
          name="EntryDetails"
          component={EntryDetailsScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="EntryForm"
          component={EntryFormScreen}
          options={({ route }) => ({
            title: route.params?.entryId ? 'Edit memory' : 'New memory',
            presentation: 'modal',
          })}
        />
        <Stack.Screen
          name="CategoryEntries"
          component={CategoryEntriesScreen}
          options={({ route }) => ({ title: CATEGORIES[route.params.category].label })}
        />
        <Stack.Screen
          name="PhotoViewer"
          component={PhotoViewerScreen}
          options={{ headerShown: false, presentation: 'fullScreenModal', animation: 'fade' }}
        />
      </Stack.Navigator>
    </EntriesProvider>
  );
}
