import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { Category } from '../types/entry';

/** Shown only while logged out. */
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  /** `email` pre-fills the form with what the user already typed on the login screen. */
  ForgotPassword: { email?: string } | undefined;
};

/** Profile tab has its own stack (Stack inside a Tab). */
export type ProfileStackParamList = {
  Profile: undefined;
  EditProfile: undefined;
  ChangePassword: undefined;
};

export type MainTabParamList = {
  Journal: undefined;
  Favorites: undefined;
  ProfileTab: NavigatorScreenParams<ProfileStackParamList>;
};

/** Root stack of the logged-in app: the tabs plus every screen opened on top of them. */
export type AppStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  EntryDetails: { entryId: string };
  /** Without `entryId` the form creates a new entry; with it, the form edits that entry. */
  EntryForm: { entryId?: string } | undefined;
  CategoryEntries: { category: Category };
  PhotoViewer: { entryId: string };
};

export type AuthScreenProps<T extends keyof AuthStackParamList> = NativeStackScreenProps<
  AuthStackParamList,
  T
>;

export type AppScreenProps<T extends keyof AppStackParamList> = NativeStackScreenProps<
  AppStackParamList,
  T
>;

export type TabScreenProps<T extends keyof MainTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, T>,
  AppScreenProps<keyof AppStackParamList>
>;

export type ProfileScreenProps<T extends keyof ProfileStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<ProfileStackParamList, T>,
  TabScreenProps<'ProfileTab'>
>;

declare global {
  // Lets `useNavigation()` know every route of the logged-in app without extra generics.
  namespace ReactNavigation {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface RootParamList extends AppStackParamList {}
  }
}
