# ArtistOcean Android Launcher Icon Pack — Drop-In Replacement Guide

> Note: The Android Capacitor wrapper project (`android/app/src/main/res/...`) lives outside this AI Studio web workspace, so these verified, ready-to-copy Android resources have been generated under `android-launcher-icons/res/` for direct drop-in replacement in your Android Studio project.

## Why `aapt dump badging` showed `res/BW.xml`

1. **`res/BW.xml` is AAPT2's resource-path-shortened name** (enabled in release builds by AGP resource shrinking / path shortening) for `res/mipmap-anydpi-v26/ic_launcher.xml` (or `ic_launcher_round.xml`). That is why `BW.xml` does not exist by that name in your source tree—it is normal for release APKs compiled with AAPT2.
2. **Why the old icon still appeared on Android 8+ (API 26+)**:
   - On Android 8.0+ devices, `mipmap-anydpi-v26/ic_launcher.xml` and `mipmap-anydpi-v26/ic_launcher_round.xml` **always override** density-specific PNGs (`mipmap-mdpi/ic_launcher.png`, `mipmap-xxxhdpi/ic_launcher.png`, etc.).
   - Default Capacitor Android templates ship with:
     - `mipmap-anydpi-v26/ic_launcher.xml` pointing to `@drawable/ic_launcher_foreground` (a vector XML or default Capacitor/Android foreground) and `@drawable/ic_launcher_background` (or `@color/ic_launcher_background`).
     - If you replaced `mipmap-*/ic_launcher.png` (or even `mipmap-*/ic_launcher_foreground.png`) **without updating `mipmap-anydpi-v26/ic_launcher.xml` and `ic_launcher_round.xml` to reference `@mipmap/ic_launcher_foreground` and `@color/ic_launcher_background`**, OR if old `drawable/ic_launcher_foreground.xml` / `drawable-v24/ic_launcher_foreground.xml` / `mipmap-*/ic_launcher_foreground.webp` files still existed, Android 8+ kept rendering the old adaptive icon XML!
   - Also check for stale `.webp` files: AGP/Android Studio sometimes leaves `ic_launcher.webp`, `ic_launcher_round.webp`, or `ic_launcher_foreground.webp` alongside `.png` files, or a `mipmap-anydpi-v33` / `drawable-v24/ic_launcher_foreground.xml` override.

## Exact Steps to Apply in Your Android Capacitor Project

1. **Remove conflicting old launcher files** inside `android/app/src/main/res/`:
   - Delete any `drawable/ic_launcher_foreground.xml`, `drawable-v24/ic_launcher_foreground.xml`, `drawable/ic_launcher_background.xml`.
   - Delete any `mipmap-*/ic_launcher.webp`, `mipmap-*/ic_launcher_round.webp`, `mipmap-*/ic_launcher_foreground.webp`.
   - Delete any `mipmap-anydpi-v26/ic_launcher.xml` and `mipmap-anydpi-v26/ic_launcher_round.xml` (they will be replaced cleanly in step 2).
   - Check `android/app/src/release/res/` (or flavor `res/` folders) to ensure no release-variant icon overrides exist.

2. **Copy `android-launcher-icons/res/*` into `android/app/src/main/res/`**:
   - `mipmap-mdpi/` (`ic_launcher.png`, `ic_launcher_round.png`, `ic_launcher_foreground.png`)
   - `mipmap-hdpi/` (`ic_launcher.png`, `ic_launcher_round.png`, `ic_launcher_foreground.png`)
   - `mipmap-xhdpi/` (`ic_launcher.png`, `ic_launcher_round.png`, `ic_launcher_foreground.png`)
   - `mipmap-xxhdpi/` (`ic_launcher.png`, `ic_launcher_round.png`, `ic_launcher_foreground.png`)
   - `mipmap-xxxhdpi/` (`ic_launcher.png`, `ic_launcher_round.png`, `ic_launcher_foreground.png`)
   - `mipmap-anydpi-v26/` (`ic_launcher.xml`, `ic_launcher_round.xml`)
   - `values/ic_launcher_background.xml` (`#FFFFFF`)

3. **Verify `android/app/src/main/AndroidManifest.xml`**:
   Ensure `<application>` references:
   ```xml
   android:icon="@mipmap/ic_launcher"
   android:roundIcon="@mipmap/ic_launcher_round"
   ```

4. **Clean & rebuild the release APK**:
   ```bash
   cd android
   ./gradlew clean assembleRelease
   ```

5. **Verify what `res/BW.xml` (or shortened adaptive XML) actually references in the built APK**:
   ```bash
   # 1. Inspect the decoded XML inside the APK:
   aapt2 dump xmltree app/build/outputs/apk/release/app-release.apk --file res/BW.xml
   # (Replace res/BW.xml with whatever path `aapt dump badging` reports for application-icon-65534)

   # 2. Verify resource entries and confirm your foreground PNGs are packaged:
   aapt2 dump resources app/build/outputs/apk/release/app-release.apk | grep -A 4 "mipmap/ic_launcher"
   ```
   Confirm the XML `<foreground>` points to `@mipmap/ic_launcher_foreground` (which maps to the new ArtistOcean peacock PNGs) and `<background>` points to `@color/ic_launcher_background` (`#ffffffff`).

6. **Device install / launcher cache note**:
   - Android launchers (especially Pixel Launcher, Samsung One UI, MIUI/HyperOS) aggressively cache app icons across in-place `adb install -r` upgrades.
   - **Uninstall the previous APK completely (`adb uninstall <your.package.name>`), then install the fresh release APK** (or clear/restart the launcher) to guarantee the updated icon displays immediately.
