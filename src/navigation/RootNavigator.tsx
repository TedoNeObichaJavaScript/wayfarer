import { useAuth } from '../context/AuthContext';
import { AppNavigator } from './AppNavigator';
import { AuthNavigator } from './AuthNavigator';

/**
 * Protected routes: the logged-in screens are not even registered unless a Firebase user
 * exists, so a guest cannot navigate (or deep-link) into them. Logging in or out swaps the
 * whole tree, and React Navigation resets history automatically.
 */
export function RootNavigator() {
  const { user } = useAuth();
  return user ? <AppNavigator /> : <AuthNavigator />;
}
