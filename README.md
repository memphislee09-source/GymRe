# GymRe

GymRe is a minimalist, local-first workout tracker for Android.

## Features

- Reusable action groups and weekly planning
- Workout tracking with sets, reps, and load
- Local statistics and calorie estimates
- Offline-first data storage
- English and Chinese UI

## Development Baseline

`main` is the development baseline. Continue future work from `main`, which carries the latest UI color-alignment and copy fixes.

## Getting Started

```bash
npm install
npm run dev
```

## Android Build

```bash
npm run build
npx cap sync android
cd android
./gradlew :app:assembleGoogleRelease :app:assembleChinaRelease --no-daemon
```

## Privacy

GymRe does not send your workout data to a server.

## Contact

- GitHub: [https://github.com/memphislee09-source/GymRe](https://github.com/memphislee09-source/GymRe)
