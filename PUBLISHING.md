# Publishing Serene on Android and iOS

The apps are the website itself, packaged with Capacitor. Every page, tool, animation and the forum run from the same `src/` folder.
When you change the website, the apps change with it after one `npm run app:sync`.

What the apps add on top of the site:

- App icon and splash screen (the rising sun), light and dark
  - iOS 26 and later: a layered Liquid Glass icon (`ios/App/App/AppIcon.icon`, Icon Composer's format). The arch, the sun and the water are separate glass layers, so the system lifts them apart, lights their edges, and draws the dark, clear and tinted looks itself
  - iOS 18: separate light, dark and tinted icons in the asset catalogue, used by Xcode versions before 26
  - Android: a night version of the launcher icon for dark mode, and a one-colour layer for Android 13 themed icons
  - the browser tab icon follows the phone's or computer's light or dark setting
- Status bar that follows the day and night theme
- Android back button closes the open sheet or menu first, then goes back a page, then leaves the app
- Quick Exit closes the app on Android and covers it with a neutral web page on iOS (Apple does not let apps close themselves)
- Phone numbers open the dialler, websites open in an in-app browser sheet
- Light haptic tap on buttons, and a vibration cue at each breath in the breathing tools and the one-minute reset
- An optional daily reminder (Your space → Daily check-in reminder). It uses the notification permission only after the person switches it on, and the message is deliberately neutral ("A minute for yourself?") because lock screens are visible to others
- Share sheet for the safety plan, and "Download a copy" / "Erase everything" for all data kept on the phone
- Everything except the forum and the AI companion works offline, because the whole site is inside the app

## Get a test build without installing anything

1. Push this folder to GitHub.
2. Open the repo on GitHub, then **Actions → Apps**. The Android build runs on every push to `main` and every pull request, or press **Run workflow** (that also runs the iOS check).
3. When it finishes, download **serene-debug-apk**, unzip it and open the `.apk` on an Android phone to install it.
   The iOS job only checks that the Xcode project compiles. Putting it on an iPhone needs a Mac or TestFlight (below).

## Connect the forum and the AI companion

The website preview uses the hosting page's built-in AI. Inside the app that is not available, so the companion needs your own endpoint.
In the repo on GitHub go to **Settings → Secrets and variables → Actions** and add:

| Secret | What it is |
|---|---|
| `VITE_SUPABASE_URL` | Supabase project URL (SETUP.md) |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon key (SETUP.md) |
| `VITE_COMPANION_ENDPOINT` | URL of the deployed `companion` edge function (SETUP.md). Leave empty to keep the AI off |

The companion endpoint only answers visitors with a Supabase session, so set the two Supabase secrets as well as the endpoint.
Without them the app still works. The forum stays on the device, and the companion uses its built-in, non-AI replies. Crisis detection works either way.

## Pilot runs

Every pull request builds the APK and then runs it on a real Android 14 emulator (`android-pilot` job, `scripts/android_pilot.py`).
It opens every room, the one-minute reset and Your space, presses the Android back button, and fails on any error, crash or sideways overflow.
Screenshots from inside the app are attached to the run as **android-pilot-screens**.

## Google Play

1. Create a Google Play developer account (one-time USD 25) at play.google.com/console.
2. Make an upload key once, on any computer with Java:
   `keytool -genkey -v -keystore upload.jks -keyalg RSA -keysize 2048 -validity 10000 -alias upload`
   Keep `upload.jks` and its passwords somewhere safe. Losing it means you can't update the app.
3. Add four more GitHub secrets: `ANDROID_KEYSTORE_BASE64` (the output of `base64 -w0 upload.jks`), `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` (`upload`) and `ANDROID_KEY_PASSWORD`.
4. Run the workflow again. It now also produces **serene-release-aab**. Upload that `.aab` in the Play Console under a new release.
5. Play will ask for (Data safety: the app collects nothing unless the forum or companion is switched on; the reminder uses notifications, not data):
   - a privacy policy URL: `https://<your-domain>/privacy` (set the contact email at the top of `src/pages/Privacy.tsx` first)
   - the Data safety form
   - the Health apps declaration
   - a content rating questionnaire
   Answer them honestly. Serene stores journals and plans on the device. The forum stores posts under a pseudonym if Supabase is on. The companion sends messages to your endpoint.
6. New personal developer accounts must run a closed test with at least 12 testers for 14 days before going to production.

## Apple App Store

Apple needs a Mac with Xcode for the final upload. A borrowed Mac or a cloud Mac service such as Codemagic or MacinCloud both work.

1. Join the Apple Developer Program (USD 99 a year) at developer.apple.com.
2. On the Mac, run `npm ci` and then `npm run app:ios`. Xcode opens the project.
3. In Xcode, select the **App** target, then **Signing & Capabilities**, and choose your team. The bundle id is `pk.serene.app`. Change it there and in `capacitor.config.ts` if it's taken.
4. **Product → Archive**, then **Distribute App → App Store Connect**. Test it with TestFlight first.
5. In App Store Connect fill in the privacy details, age rating and screenshots, then submit for review.

Apple sometimes rejects apps that are only a website in a frame (guideline 4.2). Serene ships the whole site inside the app, works offline and uses native features. That is the usual answer if review asks.
Mention the crisis helplines and the safety features in the review notes.

## Everyday commands

```bash
npm run dev           # the website, in the browser
npm run app:sync      # build the site and copy it into android/ and ios/
npm run app:android   # sync, then open Android Studio
npm run app:ios       # sync, then open Xcode (Mac only)
npm run app:assets    # regenerate splash screens, then every icon
npm run app:icons     # regenerate only the icons (tools/icons/make_icons.py, needs Python, Pillow, Playwright and Chrome)
```

Before every store upload, raise `versionName` in `android/app/build.gradle` and the Version in Xcode. CI sets the Android `versionCode` automatically.

## The Liquid Glass icon

`ios/App/App/AppIcon.icon` needs Xcode 26 or later. Open it in Icon Composer (Xcode → Open Developer Tool → Icon Composer) to preview it in light, dark, clear and tinted, and to fine tune the glass. Older Xcode versions ignore it and use the icons in `Assets.xcassets/AppIcon.appiconset` instead. Both are called AppIcon, which is the name the build settings ask for.
