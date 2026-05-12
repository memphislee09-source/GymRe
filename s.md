# GymRe (健身记) - Project Status & Context

**Last Updated:** 2026-05-11
**Status:** 🚀 Signed Release APK Verified / Action Group Delete/Clear, Workout Defaults, Plan Tips, Exercise GIF Import, Drag Reorder, and v1.1.0 Release Notes Updated

## 1. Project Overview
**GymRe** is a minimalist, local-first workout tracker built for serious lifters. It features no ads, no cloud dependency, and a focus on tracking sets, reps, volume, and reusable weekly action groups.

*   **Global Name:** GymRe
*   **Chinese Name:** 健身记
*   **Target Markets:** Google Play (Global), China (Xiaomi/Huawei/Oppo)
*   **Weekly Planning:** Reusable action groups are assigned to weekdays; unassigned days are treated as rest days.

## 2. Tech Stack
*   **Frontend:** React 19, TypeScript, Vite 7
*   **Styling:** Tailwind CSS v4, Lucide React (Icons)
*   **State Management:** Zustand (with Persist middleware for LocalStorage)
*   **Charts:** Recharts (Muscle Distribution, Trend Analysis)
*   **Mobile Engine:** Capacitor 8 (Android)
*   **Localization:** i18next + react-i18next (English/Chinese)
*   **Android Build:** Android Gradle Plugin 8.13.0, Gradle 8.14.3, Java 21

## 3. Architecture & Key Decisions

### 🌍 Localization (i18n)
*   **Strategy:** Bilingual support (English/Chinese).
*   **Implementation:**
*   `src/locales/en.json` & `zh.json`: UI strings and Tips.
    *   `src/data/routines.ts`: Contains structured data with `nameZh`, `nameEn`, `durationOrReps`, and `durationOrRepsEn`.
    *   **Display Logic:** Components (`Home.tsx`, `Plan.tsx`) use `i18n.language.startsWith('zh')` to select the correct field.
    *   **Strict Mode:** In English mode, no Chinese characters are displayed. If `nameEn` is missing (rare), it falls back to `nameZh`.

### 🏗️ Build Variants (Product Flavors)
To comply with different app stores, we use Gradle Product Flavors in `android/app/build.gradle`:
*   **`google` flavor**:
    *   App Name: "GymRe"
    *   Target: Google Play
*   **`china` flavor**:
    *   App Name: "健身记"
    *   Target: Domestic Android Stores (removes Google dependencies if any)

### 📊 Data & Charts
*   **Storage:** All data is stored locally on the device (`localStorage`).
*   **Stats Page:**
    *   **Muscle Distribution Chart**: Uses `PieChart`. **Critical Logic**: Uses strict String comparison (`yyyy-MM-dd`) for date filtering to ensure consistency with summary data.
    *   **Trend Chart**: `BarChart` for weekly/monthly volume and calories.

### 🏋️ Workout Flow
*   **Session Model:** Workout sessions still follow `warmup -> workout -> cooldown`.
*   **Direct Exercise Jump:** During the `workout` stage, users can tap any exercise card to switch the current active exercise without creating a new session.
*   **UI Adjustment:** After enabling direct jumps, the workout list no longer relies on simple index-based "past/future" dimming, because that would incorrectly mark skipped-but-unfinished exercises as already passed.
*   **Default Load Behavior:** Starting a workout preloads each exercise with the latest completed load from that exercise's history, while leaving the underlying action-group template unchanged.
*   **Workout-Session Swap:** From Home, users can replace this workout group; it is consumed on the first workout start and does not alter weekly plans.
*   **Workout-Session Swap:** Users can replace the current action group during a workout, and the replacement only applies to the active session.

### 📅 Weekly Planning & Action Groups
*   **Normalized Data Model:** Persisted plan data now uses `actionGroups` plus `weeklyPlans`, instead of one plan per day.
*   **Plan Editing:** The Plan page manages reusable action groups with editable name, muscles, warm-up, workout, and cool-down content.
*   **Day Assignment:** The weekday overview routes into a day-specific action-group list, and unassigned days render as rest days.
*   **Action Group Maintenance:** The action-group editor can delete the current group, and the day-specific list can clear today’s assignment.
*   **Action Group Reorder:** The action-group editor can drag to reorder exercises, and the workout session can drag to reorder exercises for the current workout only.
*   **Details UI:** Each action-group card can expand in-place to show full read-only details without leaving the list.
*   **Guide Placement:** The "Planning Guide" card now lives at the bottom of the action-group list page, and the weekly overview page shows a random tip from `tips.motivational` at the bottom.
*   **Editable Numbers:** Numeric fields across Home, Plan, Settings, Welcome, and workout editing now use a clearable draft state so users can blank them out before typing a new value.

## 4. Recent Accomplishments
1.  **macOS Android Environment Settled**: Verified Node + Capacitor + Android SDK + Java 21 release/debug build chain on the current Mac.
2.  **Action Group Planning Baseline**: Reusable action groups and weekday assignments replaced the old per-day plan flow.
3.  **Workout Session Jumping**: Users can now switch directly to any exercise during the workout stage.
4.  **Workout Defaults Updated**: Historical set load now preloads workouts without mutating action-group templates.
5.  **Plan Tips Added**: Weekly plan overview and action-group list now expose bottom-of-page guidance/tips.
6.  **Release Variant Build Verified**: Both `googleRelease` and `chinaRelease` now build successfully from CLI.
7.  **App Icons / Localization / Privacy**: Existing localization, icon, and store-compliance work remains in place.
8.  **Exercise GIF Library Imported**: Imported 31 tutorial GIFs from `/Volumes/Movies/video`, expanded the library with 16 new exercises, and added play buttons across Home / Plan / Settings for exercises that have media.
9.  **Drag Reorder Added**: Action-group edit templates and active workout sessions now support drag-and-drop exercise reordering.

## 5. Development & Build

### Web Build
```bash
npm run build
```

### Android Sync
```bash
npx cap sync android
```

### Debug Build
```bash
cd android
./gradlew :app:assembleGoogleDebug --no-daemon
```

### Release Build
```bash
cd android
./gradlew :app:assembleGoogleRelease :app:assembleChinaRelease --no-daemon
```

Verified signed release APK outputs:

*   `android/app/build/outputs/apk/google/release/app-google-release.apk`
*   `android/app/build/outputs/apk/china/release/app-china-release.apk`

Important:

*   These are **signed** release APKs when `android/keystore.properties` is present.
*   The repository does not commit the keystore itself.
*   Release builds require **Java 21**.

### Android Studio (Crucial)
*   **Build Variants**: You **MUST** select a Build Variant (`googleDebug` or `chinaDebug`) in the "Build Variants" panel (bottom left) before running. `debug` variant no longer exists.
*   **Common Error**: `task 'compileDebugSources' is ambiguous`. **Fix**: Select a variant as above.
*   **Release Selection**: For release verification or archive prep, explicitly select `googleRelease` or `chinaRelease`.

## 6. Next Steps (Immediate)
1.  **Release Distribution**:
    *   Use the signed `googleRelease` / `chinaRelease` artifacts from `android/app/build/outputs/apk/...`.
    *   Confirm the target phone accepts the APK flavor you want to install.
2.  **Flavor-Specific Distribution Prep**:
    *   Use `googleRelease` for Play Store distribution.
    *   Use `chinaRelease` for domestic Android channels.
3.  **Store Submission Assets**:
    *   Finalize listing copy, privacy policy link, screenshots, and flavor-specific package delivery.
