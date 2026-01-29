# GymRe (健身记) - Project Status & Context

**Last Updated:** 2026-01-29
**Status:** 🚀 Production Ready / Pre-Release

## 1. Project Overview
**GymRe** is a minimalist, local-first workout tracker built for serious lifters. It features no ads, no cloud dependency, and a focus on tracking sets, reps, and volume.

*   **Global Name:** GymRe
*   **Chinese Name:** 健身记
*   **Target Markets:** Google Play (Global), China (Xiaomi/Huawei/Oppo)

## 2. Tech Stack
*   **Frontend:** React 18, TypeScript, Vite
*   **Styling:** Tailwind CSS v4, Lucide React (Icons)
*   **State Management:** Zustand (with Persist middleware for LocalStorage)
*   **Charts:** Recharts (Muscle Distribution, Trend Analysis)
*   **Mobile Engine:** Capacitor 7 (Android)
*   **Localization:** i18next + react-i18next (English/Chinese)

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

## 4. Recent Accomplishments
1.  **Full Localization**: Completed UI translation, including professional English tips and dynamic routine durations (e.g., "30-60 sec").
2.  **Smart Data Rendering**: `Home.tsx` and `Plan.tsx` now lookup fresh routine definitions from code to ensure old/cached plans display correct English text.
3.  **App Icons**: Updated to new "Cycle/Dumbbell" design (Blue `#0ea5e9`). Adaptive icons generated for Android.
4.  **Privacy Policy**: Added `PRIVACY.md` for store compliance.

## 5. Development & Build

### Web Build
```bash
npm run build
```

### Android Sync
```bash
npx cap sync android
```

### Android Studio (Crucial)
*   **Build Variants**: You **MUST** select a Build Variant (`googleDebug` or `chinaDebug`) in the "Build Variants" panel (bottom left) before running. `debug` variant no longer exists.
*   **Common Error**: `task 'compileDebugSources' is ambiguous`. **Fix**: Select a variant as above.

## 6. Next Steps (Immediate)
1.  **Final Verification**: Run `googleDebug` on Emulator (English Language) to confirm "30-60 sec" and English exercise names appear correctly.
2.  **Release Build**:
    *   Generate Keystore (`.jks`).
    *   Build Signed Bundle/APK: `Build > Generate Signed Bundle / APK`.
    *   Select flavors (`googleRelease` for Play Store, `chinaRelease` for others).
3.  **Store Listing**: Use `PRIVACY.md` link and the new Icon for store submission.
