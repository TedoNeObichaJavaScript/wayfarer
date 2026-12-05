import { ComponentProps } from 'react';
import { Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { FavoritesScreen } from '../screens/entries/FavoritesScreen';
import { JournalScreen } from '../screens/entries/JournalScreen';
import { colors } from '../theme';
import { ProfileNavigator } from './ProfileNavigator';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

type IconName = ComponentProps<typeof Ionicons>['name'];

const TAB_ICONS: Record<keyof MainTabParamList, { active: IconName; inactive: IconName }> = {
  Journal: { active: 'book', inactive: 'book-outline' },
  Favorites: { active: 'heart', inactive: 'heart-outline' },
  ProfileTab: { active: 'person-circle', inactive: 'person-circle-outline' },
};

const TAB_TITLES: Record<keyof MainTabParamList, string> = {
  Journal: 'My Journal',
  Favorites: 'Favorites',
  ProfileTab: 'Profile',
};

export function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        title: TAB_TITLES[route.name],
        // Android announces the icon glyph and the label together (", My Journal"), so give each
        // tab its plain name. iOS keeps React Navigation's "My Journal, tab, 1 of 3".
        tabBarAccessibilityLabel: Platform.OS === 'android' ? TAB_TITLES[route.name] : undefined,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        // On Android the window resizes for the keyboard, which would lift the tab bar on top of
        // it and cover the profile forms' fields and submit buttons.
        tabBarHideOnKeyboard: true,
        tabBarIcon: ({ focused, color, size }) => (
          <Ionicons
            name={focused ? TAB_ICONS[route.name].active : TAB_ICONS[route.name].inactive}
            size={size}
            color={color}
          />
        ),
        headerStyle: { backgroundColor: colors.background },
        headerShadowVisible: false,
        headerTitleStyle: { fontWeight: '700', color: colors.text },
        sceneStyle: { backgroundColor: colors.background },
      })}
    >
      <Tab.Screen name="Journal" component={JournalScreen} />
      <Tab.Screen name="Favorites" component={FavoritesScreen} />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileNavigator}
        options={{ headerShown: false }}
      />
    </Tab.Navigator>
  );
}
