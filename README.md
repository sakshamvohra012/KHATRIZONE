# KHATRI ZONE (React Native / Expo)
Same app, native. Pill animation = one Reanimated timeline (src/Pill.js) so mid-tap reverse is seamless.
## Get the APK (no Android Studio)
1. Create GitHub repo, upload ALL files of this folder (incl. .github).
2. Actions > "Build Android APK" (~8 min) > Artifacts > KhatriZone-apk > install app-release.apk
## Run locally
npm install && npx expo start   (scan with Expo Go)
## Web preview
npx expo export --platform web

## Storage & Cloud sync
- Data: AsyncStorage (one JSON). Files (songs, voice notes, covers): app private folder; removed when you delete the item.
- Settings > Backup: Export / Restore backup, Cloud sync (Supabase, same SQL + sync code as the HTML app), storage meter, clean unused files.
- Cloud sync tables: public.kz_kv + storage bucket "kz" (run the SQL shown in the app once).

## iPhone 15 (iOS)
Apple only lets an app run on a real iPhone if it is signed, so there are two routes:

**A. TestFlight (recommended, needs an Apple Developer account, $99/year)**
1. Create a free account at expo.dev, then `npm i -g eas-cli && eas login`.
2. In this folder: `eas build --platform ios --profile production` (EAS builds in the cloud, no Mac needed; it asks for your Apple login once and handles the certificates).
3. `eas submit --platform ios` sends the build to TestFlight. Install the TestFlight app on the iPhone and open the invite.
4. Or on GitHub: add the secret `EXPO_TOKEN` and run the "Build iOS (EAS -> TestFlight)" workflow.

**B. Development build for yourself (also needs the Apple account)**
`eas build --platform ios --profile preview`, then install the link on a registered device.

Notes: background audio (`UIBackgroundModes: audio`), microphone and photo permissions are already set in app.json. Standard Expo Go from the App Store cannot open this project (it only supports the newest SDK).

## Web / iPhone home-screen app (GitHub Pages)
1. Put this folder in the repo (replace the old files). In GitHub: Settings → Pages → Source = **GitHub Actions**.
2. Push. The "Deploy web app" workflow builds and publishes it. On the iPhone open the site in Safari → Share → Add to Home Screen.
3. `npm run web:build` makes the same static site in `web-build/` if you want to host it elsewhere.

## Getting the old HTML app's data back
- Same browser/same site address as the old app: tasks, workouts, money, notes and songs (with their audio) are found automatically on first launch.
- Other device or the data is gone from the phone: Settings → Backup → Cloud sync. Enter the same Supabase URL, key and sync code, tap Sync now. Old songs/tasks/workouts/money come down, then the song files download.
- Imports never overwrite what is already in this app.
