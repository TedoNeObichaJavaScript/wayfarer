# Wayfarer — Travel Diary

A React Native (Expo) mobile app for keeping a personal travel journal: save the places you visit
with a photo, GPS location, date, rating and notes, then browse them as a journal.

Built with **Expo SDK 58 · React Native 0.88 · TypeScript · React Navigation 7 · Firebase
(Authentication + Cloud Firestore) · React Hook Form + Zod**.

## Download the app (APK)

> **Android APK:** [**wayfarer-v1.0.0.apk**](https://github.com/TedoNeObichaJavaScript/wayfarer/releases/download/v1.0.0/wayfarer-v1.0.0.apk)
> (86.6 MB, Android 7.0+) · [release page](https://github.com/TedoNeObichaJavaScript/wayfarer/releases/tag/v1.0.0)

Open the downloaded file on an Android phone and allow installing from this source when asked.
The APK is a standalone release build: no Expo Go or development server needed.

---

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 20 or newer (npm included)
- One of:
  - the **Expo Go** app on an Android/iOS phone (same Wi-Fi network as your computer), or
  - an Android emulator (Android Studio) / iOS Simulator (macOS)

### Install and run

```bash
git clone https://github.com/TedoNeObichaJavaScript/wayfarer.git
cd wayfarer
npm install
npx expo start
```

Then press **`a`** to open the Android emulator, or scan the QR code with **Expo Go** on your phone.

### Firebase backend

The app is already connected to its Firebase project, so `npm install` and `npx expo start` are
all you need. The web config is in [`src/config/firebaseConfig.ts`](src/config/firebaseConfig.ts).
These values identify the project and are not secret: they ship inside every client build anyway.
The API key only works for Firebase Authentication and Cloud Firestore, and the data is protected
by the security rules in [`firestore.rules`](firestore.rules): each user can only read and write
their own profile and memories.

[`firebase.json`](firebase.json) describes the whole backend: the Firestore database (region
`eur3`), its security rules and the Email/Password sign-in method. To run the app against your own
Firebase project instead:

1. Create a project in the [Firebase console](https://console.firebase.google.com) and add a
   **Web app** to it (**Project settings → Your apps**).
2. Copy the web app's config values into `src/config/firebaseConfig.ts`.
3. Create the database, publish the rules and enable Email/Password sign-in in one step:

   ```bash
   npx firebase-tools login
   npx firebase-tools deploy --only firestore,auth --project <your-project-id>
   ```

If the config still holds placeholder values, the app shows a "Firebase is not configured" screen
instead of crashing.

### Useful scripts

| Command             | What it does                          |
| ------------------- | ------------------------------------- |
| `npm start`         | Start the Expo dev server             |
| `npm run lint`      | ESLint (eslint-config-expo)           |
| `npm run typecheck` | TypeScript type check (`tsc`)         |
| `npm test`          | Jest unit tests                       |

### Building the APK locally

Requires Android Studio (Android SDK) and JDK 17+.

```bash
npx expo prebuild --platform android
cd android
./gradlew assembleRelease
# → android/app/build/outputs/apk/release/app-release.apk
```

On **Windows**, the native build can fail with `Filename longer than 260 characters`. The
`ninja` bundled with the SDK's default CMake 3.22.1 can't handle long paths. Install a newer CMake
(Android Studio → SDK Manager → SDK Tools → CMake 3.31 or later) and point Gradle at it in
`android/local.properties`:

```properties
cmake.dir=C:/Users/<you>/AppData/Local/Android/Sdk/cmake/3.31.6
```

Long paths must also be enabled in Windows (`LongPathsEnabled` = 1).

---

## Requirements overview

| Requirement                       | Where it is implemented                                                                                             |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| ≥ 2 composed navigators, a Stack  | 4 navigators: `AuthNavigator` (stack), `AppNavigator` (stack) → `MainTabs` (bottom tabs) → `ProfileNavigator` (stack) |
| ≥ 5 screens, ≥ 3 dynamic          | 12 screens; dynamic: Entry Details, Entry Form (create/edit), Category Entries, Photo Viewer, Forgot Password        |
| Master → detail with route params | Journal / Favorites / Category list → `EntryDetails` with `{ entryId }`                                              |
| Login / Register / Logout         | `LoginScreen`, `RegisterScreen`, Logout on the Profile tab; also password reset and change password                  |
| Protected routes                  | `RootNavigator` renders `AuthNavigator` **or** `AppNavigator`: app screens don't exist while logged out              |
| Session persistence               | Firebase Auth session stored encrypted in `expo-secure-store` (`src/services/secureStorage.ts`) → auto-login         |
| External data source              | Firebase Authentication + Cloud Firestore (no hardcoded data)                                                        |
| Pull-to-refresh                   | `RefreshControl` on every list (`src/components/entries/EntryList.tsx`)                                              |
| CRUD                              | GET list/one, POST entry, PUT edit entry, PATCH favorite, DELETE entry (`src/services/entriesService.ts`)            |
| Loading & error states            | Loading, error + retry, empty, refresh-error banner, saving / deleting states, offline notice, error boundary        |
| Non-text inputs                   | Switch, DateTimePicker, custom category picker, custom star-rating input, photo picker, GPS location                 |
| Validation (React Hook Form + Zod)| 6 forms; e.g. password: required + min 6 + max 64 + letter + number                                                  |
| Keyboard & safe area              | `KeyboardAvoidingView` + `ScrollView` on every form; `SafeAreaProvider`, configured `StatusBar`                       |
| Native features                   | Camera / Image Picker (entry photos, avatar), Location (GPS + reverse geocoding + map preview), native Share sheet  |

---

# Functional Guide

## Project Overview

**Application Name:** Wayfarer

**Application Category / Topic:** Travel

**Main Purpose:**
Wayfarer is a personal travel diary. Users save each place they visit as a "memory" with a photo,
the GPS position where they stood, the date, a category, a star rating and notes, so their trips
are no longer scattered across a camera roll and notes apps. The journal is stored in the cloud
under the user's own account, so it is available on any device after logging in.

## User Access & Permissions

### Guest (Not Authenticated)

- Available screens: **Login**, **Register** and **Forgot Password** only.
- Available actions: log in with email and password, create an account, or request a
  password-reset email. No journal data is reachable without an account.

### Authenticated User

- **Main sections / tabs:** Journal (all memories), Favorites, Profile.
- **Details screens:** Entry Details, Category Entries (all memories of one category), Photo Viewer
  (full-screen photo), Edit Profile, Change Password.
- **Create / Edit / Delete actions:**
  - Create a memory (floating "+" button on the Journal tab).
  - Edit a memory (Edit button on its details screen).
  - Delete a memory (Delete button, with a confirmation dialog).
  - Mark/unmark a favorite (heart on the list card or details screen).
  - Edit the profile name and bio; take or choose a profile photo, or remove it.
  - Change the account password.

## Authentication & Session Handling

### Authentication Flow

1. **App start:** the native splash screen stays visible while Firebase Authentication initializes
   and restores any saved session from the device's secure storage.
2. **Checking the status:** `AuthContext` subscribes to Firebase's `onAuthStateChanged`. The first
   callback says whether a user is signed in; `RootNavigator` then renders either the auth screens
   or the main app, and the splash screen fades out.
3. **Successful login / registration:** Firebase signs the user in. Registration also saves the
   display name and creates the user's profile document (`users/{uid}`) in Firestore. The auth state
   changes, so `RootNavigator` switches to the main app automatically. No manual navigation is needed,
   and the auth screens are removed from the history.
4. **Logout:** Profile tab → **Log out** → confirmation dialog. The live profile listener is
   detached, `signOut` clears the stored session, and the app returns to the Login screen with an
   empty navigation history.
5. **Forgot password:** Login → **Forgot password?** opens a form pre-filled with the email already
   typed. Firebase emails a reset link. The confirmation never says whether the account exists, so
   the form cannot be used to find out who is registered.
6. **Change password:** Profile → **Change password**. The user first confirms the current
   password (Firebase re-authentication), then sets a new one and stays logged in. A wrong current
   password is shown as an error on that field.

### Session Persistence

- **How the session is stored:** Firebase Auth persists the session (user and refresh token)
  through a custom storage adapter backed by **`expo-secure-store`** (Android Keystore / iOS
  Keychain), not plain-text AsyncStorage. The adapter sanitizes Firebase's storage keys and splits
  large values into chunks to stay under SecureStore's size limit.
- **Automatic login after restart:** on launch, Firebase reads the stored session, refreshes the
  ID token and reports the user through `onAuthStateChanged`. The app opens directly on the Journal
  tab without showing the Login screen.

## Navigation Structure

### Root Navigation Logic

`RootNavigator` checks the current Firebase user:

- **No user:** renders `AuthNavigator` (Login, Register, Forgot Password).
- **User signed in:** renders `AppNavigator`.

The two trees are never mounted together, so a guest cannot navigate to an internal screen.

### Main Navigation

`MainTabs`, a **bottom tab navigator with 3 tabs**:

1. **Journal**: all memories, search, sorting, category shortcuts and the "+" button to add one
2. **Favorites**: memories marked with a heart
3. **Profile**: user info, stats, edit profile, change password, logout

### Nested Navigation

Yes, navigators are nested three levels deep (12 screens in total):

- `AppNavigator` (**native stack**): its first screen is `MainTabs` (tabs inside a stack). On top of
  the tabs it pushes **Entry Details**, **Entry Form** (modal, create or edit), **Category Entries**
  and **Photo Viewer** (full-screen modal).
- The **Profile** tab contains `ProfileNavigator` (**native stack inside a tab**): Profile →
  Edit Profile, Profile → Change Password.
- `AuthNavigator` (**native stack**): Login → Register, Login → Forgot Password.

## List → Details Flow

### List / Overview Screen

- **Data displayed:** one card per memory: photo (or a category illustration), category badge,
  title, place, visit date and star rating, newest trip first.
- **Interaction:**
  - Tap a card to open its details.
  - Tap the heart to add or remove a favorite.
  - Use the search bar to filter by title, place, notes or category. Search ignores case and
    accents ("zurich" finds "Zürich") and every word must match.
  - Sort by **Newest**, **Oldest** or **Top rated**.
  - Tap a category shortcut (with its count) to open that category's screen.
  - Pull down to reload fresh data from the server.
  - Tap "+" to add a memory.

  The same list component powers Journal, Favorites and Category Entries.

### Details Screen

- **How navigation is triggered:** tapping a card calls
  `navigation.navigate('EntryDetails', { entryId })`.
- **Data received via route params:** the entry's **`entryId`**. The screen reads the entry from
  the shared entries store, or fetches it from Firestore by id when it isn't loaded yet (with
  loading, error/retry and "not found" states). Other dynamic screens receive params too:
  `EntryForm { entryId? }`, `CategoryEntries { category }`, `PhotoViewer { entryId }` and
  `ForgotPassword { email? }`.

## Data Source & Backend

### Backend Type

**Real backend: Firebase.**

- **Firebase Authentication:** email/password accounts.
- **Cloud Firestore:**
  - `users/{uid}`: profile (name, email, bio, avatar).
  - `users/{uid}/entries/{entryId}`: the journal entries.
- **Photos:** resized and compressed on the device, then stored as JPEG data inside the Firestore
  documents, so no paid Cloud Storage plan is needed.
- **Security rules** ([`firestore.rules`](firestore.rules)): each user can only read and write
  their own documents. Every write is validated on the server with the same limits as the forms.
  Documents may only hold the fields the app writes, GPS coordinates must be in range, and a
  memory's creation date cannot be changed later.

## Data Operations (CRUD)

### Read (GET)

- After login, `EntriesContext` loads the user's entries from Firestore (`getDocs`, ordered by
  visit date). They are shown on Journal, Favorites and Category Entries.
- Pull-to-refresh reloads the list from the server.
- Entry Details fetches a single entry (`getDoc`) when it isn't already loaded.
- The profile is read with a live Firestore listener.

### Create (POST)

Journal tab → **"+"** → **New memory** form: photo, title, place, GPS location, category, date,
rating, favorite switch and notes → **Save memory**. The entry is created with `addDoc`, appears at
the top of the list immediately, and the form closes.

### Update / Delete (Mutation)

- **Update:**
  - **Edit memory** (`updateDoc` with the whole form).
  - **Favorite toggle**: a partial update. It is optimistic: the heart changes instantly and rolls
    back with a message if the request fails.
  - **Edit profile**: name and bio.
  - **Profile photo**: change or remove.
- **Delete:** Entry Details → **Delete** → confirmation → `deleteDoc`, then the app returns to the
  list.
- **How the UI updates:** every screen reads from one shared store (`EntriesContext`). After the
  server confirms a change, that store is updated, so the list, favorites, details and profile stats
  all update at once without refetching. Profile changes arrive through the live listener.

## Forms & Validation

### Forms Used

1. **Login**: email, password
2. **Register**: name, email, password, confirm password
3. **New / Edit memory**:
   - photo (camera or gallery)
   - title
   - place
   - GPS location
   - category (custom picker)
   - visit date (DateTimePicker)
   - rating (custom star input)
   - favorite (Switch)
   - notes
4. **Edit profile**: name, bio
5. **Forgot password**: email
6. **Change password**: current password, new password, confirm new password

All forms use **React Hook Form** with **Zod** schemas (`src/validation/`). Errors appear under each
field, and on submit the first invalid text field gets focus.

### Validation Rules

- **Email:** required, must be a valid email address.
- **Title:** required, at least 3 and at most 60 characters.
- **Place:** required, 2–80 characters.
- **Category:** must be selected.
- **Rating:** at least 1 star.
- **Visit date:** cannot be in the future.
- **Notes:** at most 500 characters. **Bio:** at most 160 characters.
- **Fields with multiple validation rules:**
  - **Password (register, new password):** required, at least 6 characters, at most 64
    characters, must contain a letter, must contain a number. A new password must also differ from
    the current one.
  - **Confirm password:** required, must match the password.
  - **Name:** required, 2–30 characters, letters / spaces / apostrophes / dots / dashes only.
  - **Current password (change password):** required, then checked by Firebase.

## 10. Native Device Features

### Used Native Feature(s)

- **Camera / Image Picker** (`expo-image-picker`, `expo-image-manipulator`)
- **Location** (`expo-location`), shown on an OpenStreetMap map preview
- **Share sheet** (React Native `Share`)
- **Network status** (`@react-native-community/netinfo`)

### Usage Description

- **Where it is used:**
  - **Entry form → Photo:** take a picture with the **camera** or choose one from the
    **gallery**, then crop it to 4:3. The app resizes and compresses it before saving.
  - **Profile → avatar:** take or choose a square profile photo.
  - **Entry form → GPS location:** "Use my current location" reads the device **GPS** position and
    reverse-geocodes it into "City, Country". If the Place field is empty, the name is filled in
    automatically.
  - **Entry Details:** the saved position is shown on a **map preview** with a pin, the coordinates
    and an **Open in Maps** button. The preview is built from OpenStreetMap tiles, so it needs no
    Google Maps API key.
  - **Entry Details → Share:** opens the system **share sheet** with the memory's title, rating,
    place, date, notes and a maps link, ready to send to any messenger, mail or notes app.
  - **Offline notice:** the device's network status is watched, and forms and lists warn the user
    while they are offline.
- **Functionality provided:** every memory records what the place looked like and exactly where it
  was. Permissions are requested only when needed. If one is denied, the app explains why it is
  needed and offers a shortcut to the system settings.

## 11. Typical User Flow

1. Open the app and **register** with your name, email and password. You land on an empty Journal.
2. Tap **"+"** to add a memory:
   - take a photo with the camera;
   - tap **Use my current location**, which fills in the place name;
   - pick a category and the visit date, give it 4 stars, and write a few notes;
   - tap **Save memory**.
3. The memory appears in the Journal. Tap it to see the details: photo (tap it for full screen),
   map with the pin, and **Open in Maps**. Tap the **share** button to send it to a friend.
4. Tap **Edit** to change the rating, or tap the **heart** to make it a favorite. It now shows on
   the **Favorites** tab.
5. Tap the category chip on the details screen to see all memories of that category.
6. Open **Profile** to set a profile photo, edit your bio and see your stats (memories,
   countries, favorites, average rating, GPS-tagged places, trips this year and favorite kind of
   trip).
7. Close the app and reopen it. You are still logged in.
8. **Log out** from the Profile tab.

## 12. Error & Edge Case Handling

- **Authentication errors:**
  - Firebase error codes are turned into clear messages in a banner above the form, for example
    "Incorrect email or password.", "An account with this email already exists." or "Too many
    attempts…".
  - The form keeps what the user typed.
  - Login and register buttons show a loading state and cannot be pressed twice.
- **Network or data errors:**
  - Login, registration and all Firestore requests have a 15-second timeout, so a lost connection
    becomes a message instead of an endless spinner.
  - While the device is offline, the auth forms, the entry form and the lists say so up front.
  - A failed first load shows an error screen with **Try again**.
  - A failed pull-to-refresh keeps the current list and shows a banner.
  - A failed save keeps the form filled and shows the error.
  - A failed favorite toggle rolls back.
  - A failed delete leaves the memory in place and explains why.
  - If a GPS fix takes longer than 10 seconds, the app uses the last known position from the past
    few minutes, or explains that the location is unavailable.
- **Empty or missing data states:**
  - Empty journal, with an "Add a memory" button.
  - No search results, no favorites yet, and an empty category, each with its own message.
  - A deleted or missing entry shows a "Memory not found" screen.
  - Optional fields (photo, notes, location) show placeholders.
- **Validation feedback:**
  - Errors appear under each field. Text fields get focus, and next to the Save button the entry
    form lists the custom inputs (category, rating, date) that still need fixing.
  - Leaving a form with unsaved changes asks for confirmation.
- **Unexpected failures:**
  - A missing Firebase config shows an explanatory screen instead of crashing.
  - An error boundary catches any rendering error and shows a recovery screen with **Try again**
    instead of closing the app.
