import {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import type { Unsubscribe } from 'firebase/firestore';

import { auth } from '../config/firebase';
import * as authService from '../services/authService';
import { subscribeToUserProfile, updateUserProfile } from '../services/userService';
import type { ProfileUpdate, UserProfile } from '../types/user';

interface AuthContextValue {
  /** The signed-in Firebase user, or null when logged out. */
  user: User | null;
  profile: UserProfile | null;
  /** True until Firebase has restored (or ruled out) a persisted session on app start. */
  initializing: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: authService.RegisterData) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (update: ProfileUpdate) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [initializing, setInitializing] = useState(true);
  const profileUnsubscribe = useRef<Unsubscribe | null>(null);

  // Auto-login: Firebase reads the session saved in SecureStore and reports it here.
  useEffect(() => {
    return onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setInitializing(false);
    });
  }, []);

  // Keep the profile document in sync while someone is signed in.
  useEffect(() => {
    if (!user) return;
    const unsubscribe = subscribeToUserProfile(user, setProfile, (error) => {
      if (__DEV__) console.warn('Profile subscription failed', error);
    });
    profileUnsubscribe.current = unsubscribe;
    return () => {
      unsubscribe();
      profileUnsubscribe.current = null;
    };
  }, [user]);

  const logout = useCallback(async () => {
    // Detach the listener first so it doesn't fire a permission error after sign-out.
    profileUnsubscribe.current?.();
    await authService.logout();
  }, []);

  const updateProfile = useCallback(
    async (update: ProfileUpdate) => {
      if (!user) throw new Error('Not signed in');
      await updateUserProfile(user.uid, update);
    },
    [user],
  );

  // Derived instead of reset in an effect: a profile from a previous session is never exposed.
  const currentProfile = user && profile?.uid === user.uid ? profile : null;

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile: currentProfile,
      initializing,
      login: authService.login,
      register: authService.register,
      sendPasswordReset: authService.sendPasswordReset,
      changePassword: authService.changePassword,
      logout,
      updateProfile,
    }),
    [user, currentProfile, initializing, logout, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}

/** For screens that only render while logged in (everything inside AppNavigator). */
export function useCurrentUser(): User {
  const { user } = useAuth();
  if (!user) throw new Error('useCurrentUser called without a signed-in user');
  return user;
}
