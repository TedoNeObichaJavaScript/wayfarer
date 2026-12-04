import { ComponentProps, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  AlertButton,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';

import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import { useEntries } from '../../context/EntriesContext';
import { ImageSource, useImagePicker } from '../../hooks/useImagePicker';
import type { ProfileScreenProps } from '../../navigation/types';
import { colors, radius, shadow, spacing, typography } from '../../theme';
import { CATEGORIES } from '../../types/entry';
import { formatMonthYear } from '../../utils/date';
import { getErrorMessage } from '../../utils/errors';
import { computeTravelStats } from '../../utils/stats';

export function ProfileScreen({ navigation }: ProfileScreenProps<'Profile'>) {
  const { user, profile, logout, updateProfile } = useAuth();
  const { entries } = useEntries();
  const { pickImage, processing } = useImagePicker({ aspect: [1, 1], maxWidth: 400 });
  const [savingPhoto, setSavingPhoto] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const stats = useMemo(() => computeTravelStats(entries), [entries]);
  const topCategory = stats.topCategory ? CATEGORIES[stats.topCategory] : null;

  const savePhoto = async (photo: string | null) => {
    setSavingPhoto(true);
    try {
      await updateProfile({ photo });
    } catch (error) {
      Alert.alert('Photo not saved', getErrorMessage(error));
    } finally {
      setSavingPhoto(false);
    }
  };

  const choosePhoto = () => {
    const pick = async (source: ImageSource) => {
      const photo = await pickImage(source);
      if (photo) await savePhoto(photo);
    };
    const buttons: AlertButton[] = [
      { text: 'Take photo', onPress: () => pick('camera') },
      { text: 'Choose from gallery', onPress: () => pick('library') },
    ];
    if (profile?.photo) {
      buttons.push({ text: 'Remove photo', style: 'destructive', onPress: () => savePhoto(null) });
    }
    buttons.push({ text: 'Cancel', style: 'cancel' });
    Alert.alert('Profile photo', undefined, buttons, { cancelable: true });
  };

  const confirmLogout = () => {
    Alert.alert('Log out?', 'You will need to log in again to see your journal.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: async () => {
          setLoggingOut(true);
          try {
            await logout();
          } catch (error) {
            setLoggingOut(false);
            Alert.alert('Could not log out', getErrorMessage(error));
          }
        },
      },
    ]);
  };

  const name = profile?.displayName ?? user?.displayName ?? 'Traveler';
  const busyPhoto = processing || savingPhoto;

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.card}>
        <Pressable
          onPress={choosePhoto}
          disabled={busyPhoto}
          accessibilityRole="button"
          accessibilityLabel="Change profile photo"
          style={styles.avatarWrap}
        >
          <Avatar name={name} photo={profile?.photo ?? null} size={104} />
          <View style={styles.cameraBadge}>
            {busyPhoto ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : (
              <Ionicons name="camera" size={16} color={colors.white} />
            )}
          </View>
        </Pressable>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.email}>{profile?.email ?? user?.email}</Text>
        {profile?.bio ? <Text style={styles.bio}>{profile.bio}</Text> : null}
        {profile?.createdAt && (
          <Text style={styles.since}>Traveling with Wayfarer since {formatMonthYear(profile.createdAt)}</Text>
        )}
      </View>

      <View style={styles.statsGrid}>
        <Stat icon="book-outline" label="Memories" value={String(stats.total)} />
        <Stat icon="earth-outline" label="Countries" value={String(stats.countries)} />
        <Stat icon="heart-outline" label="Favorites" value={String(stats.favorites)} />
        <Stat
          icon="star-outline"
          label="Avg. rating"
          value={stats.averageRating === null ? '–' : stats.averageRating.toFixed(1)}
        />
        <Stat icon="navigate-outline" label="GPS tagged" value={String(stats.withGps)} />
        <Stat icon="calendar-outline" label="This year" value={String(stats.thisYear)} />
      </View>
      {topCategory && (
        <View style={styles.topCategory}>
          <Ionicons name={topCategory.icon} size={20} color={colors.accent} />
          <Text style={styles.topCategoryText}>
            Favorite kind of trip: <Text style={styles.bold}>{topCategory.label}</Text>
          </Text>
        </View>
      )}

      <View style={styles.actions}>
        <Button
          title="Edit profile"
          icon="create-outline"
          variant="secondary"
          onPress={() => navigation.navigate('EditProfile')}
        />
        <Button
          title="Change password"
          icon="key-outline"
          variant="secondary"
          onPress={() => navigation.navigate('ChangePassword')}
        />
        <Button
          title="Log out"
          icon="log-out-outline"
          variant="danger"
          loading={loggingOut}
          onPress={confirmLogout}
        />
      </View>

      <Text style={styles.version}>Wayfarer v{Constants.expoConfig?.version ?? '1.0.0'}</Text>
    </ScrollView>
  );
}

interface StatProps {
  icon: ComponentProps<typeof Ionicons>['name'];
  label: string;
  value: string;
}

function Stat({ icon, label, value }: StatProps) {
  return (
    <View style={styles.stat} accessible accessibilityLabel={`${label}: ${value}`}>
      <Ionicons name={icon} size={20} color={colors.primary} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.xl,
    gap: spacing.lg,
  },
  card: {
    alignItems: 'center',
    padding: spacing.xxl,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    gap: spacing.xs,
    ...shadow,
  },
  avatarWrap: {
    marginBottom: spacing.md,
  },
  cameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.accent,
    borderWidth: 3,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    ...typography.title,
    textAlign: 'center',
  },
  email: {
    fontSize: 15,
    color: colors.textSecondary,
  },
  bio: {
    ...typography.body,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  since: {
    ...typography.caption,
    marginTop: spacing.sm,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  stat: {
    flexBasis: '47%',
    flexGrow: 1,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    gap: 2,
  },
  statValue: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.text,
    marginTop: spacing.xs,
  },
  statLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
  },
  topCategory: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.accentSoft,
  },
  topCategoryText: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
  },
  bold: {
    fontWeight: '700',
  },
  actions: {
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  version: {
    ...typography.caption,
    textAlign: 'center',
  },
});
