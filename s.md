# 健身记 (GymRe) - Project State & Summary

## Project Overview
**健身记 (GymRe)** is a progressive web app (PWA) and Android application for tracking gym workouts, managing weekly plans, and analyzing fitness statistics. It focuses on a clean, minimal UI with smooth micro-interactions and offline-first capabilities.

## Tech Stack
- **Framework**: React 18 + TypeScript + Vite
- **State Management**: Zustand (with local storage persistence)
- **Styling**: Tailwind CSS (v4) + `lucide-react` icons
- **Mobile Runtime**: Capacitor (Android)
- **Charts**: Recharts + `date-fns`
- **Animation**: CSS Transitions + Custom `PageTransition` component

## Current Features
### 1. Workout Planning
- **Weekly Schedule**: Assign muscle groups to days (Mon-Sun).
- **Routine Editor**: Add/Remove exercises, set target sets/reps/load.
- **Smart Defaults**: Pre-selects relevant muscle group when adding exercises based on the day's plan.

### 2. Active Session Tracking
- **Interactive Workout Mode**: Track sets, reps, load in real-time.
- **Timers**: Warm-up and Cool-down phases.
- **Haptics**: Vibration feedback on set completion and transitions.
- **Micro-interactions**: Button scales, checkmark pops, slide-in animations.

### 3. Statistics & Analysis
- **Dashboard**: View weekly/monthly/yearly trends.
- **Metrics**: Total Volume (Sets/Reps), Duration, Calories, Frequency, **Volume Load (Tonnage)**.
- **Advanced Stats**:
    - **1RM Progression**: Track estimated One Rep Max (Epley formula) over time for any exercise.
    - **Volume Load**: Track total lifted weight per workout/week.
- **Visuals**: Bar charts for general metrics, Line charts for 1RM progress, and Muscle distribution pie charts.

### 4. Settings & Data
- **Profile**: Manage user stats (Weight, Age, Gender).
- **Exercise Library**: Custom exercise management (CRUD).
- **Data Management**: Export/Import JSON backups, Reset app data.
- **About Page**: App info, version, and philosophy (located in secondary menu).

### 5. Mobile Experience (Android)
- **Navigation**: Optimized back button handling (closes modals -> navigates back -> exits app).
- **Immersive UI**: Status bar matches app theme (light/slate-50).
- **Performance**: Optimized builds with chunk splitting.

## Recent Changes (Latest Session)
- **Rebranding**: Renamed app to **"健身记" (GymRe)**; Updated App Icon (Orange Dumbbell).
- **Feature**: Added **Advanced Stats** - 1RM Progression Chart and Volume Load tracking.
- **Feature**: Added **About Page** in Settings with app info and version.
- **Fix**: Corrected Total Volume calculation (unit conversion) and date filtering consistency in Stats.
- **UX**: Implemented `PageTransition` for smooth fade-up effects between routes.
- **UX**: Added `active:scale` feedback to all interactive buttons.
- **UX**: Customized Stats chart tooltips to show units (e.g., "9 组", "45 min").
- **Fix**: Resolved Android back button logic for all modals (Settings, Plan, Modify Session).

## Code Structure
- `src/store/useAppStore.ts`: **Central State**. Contains all logic for User, Plans, Records, and Active Session.
- `src/pages/`: Main views (`Home`, `Plan`, `Stats`, `Settings`).
- `src/components/`: Reusable UI (`Layout`, `BottomNav`, `PageTransition`, `ModifySessionModal`).
- `src/hooks/useBackButton.ts`: Custom hook for handling Android hardware back button priority.
- `src/data/`: Static data (Tips, Default Routines).

## Build & Run Instructions
### Development
```bash
npm install
npm run dev
```

### Production Build
```bash
npm run build
```

### Android Sync & Build
```bash
# Sync web assets to Android project
npx cap sync

# Open Android Studio to build APK
npx cap open android
# OR run directly on connected device
npx cap run android
```

## Known Issues / Next Steps
- **Cloud Sync**: Currently local-only. Future: Supabase/Firebase integration.
- **Social Features**: Share workouts as images.
- **Wearable Integration**: Health Connect / Google Fit sync.
- **Dark Mode**: Planned UI update.

## Git Status
- **Branch**: `main`
- **Latest Commit**: `fix: Fix total volume calculation and date filtering consistency`
