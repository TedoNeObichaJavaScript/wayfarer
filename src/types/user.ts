export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  bio: string;
  /** Compressed JPEG avatar as a data URI. */
  photo: string | null;
  createdAt: Date | null;
}

export type ProfileUpdate = Partial<Pick<UserProfile, 'displayName' | 'bio' | 'photo'>>;
