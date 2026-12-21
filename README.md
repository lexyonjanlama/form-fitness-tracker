# form-fitness-tracker
Offline-first, installable fitness tracker built as a static web app.
# FORM — Offline-First Fitness Tracker

An installable, offline-first Progressive Web App (PWA) for tracking daily workouts, morning weight, habits, streaks, and XP—with all data stored locally on your device.

## Features

- **Morning & Evening Routines** — Track sets and exercises with automatic progress saving after every set (survives page reloads mid-workout).
- **Persistent Rest Timer** — Built-in countdown timer with pause, `+15s`, and skip controls that continues accurately even after a reload.
- **Weight Journey & Validation** — Logs morning weight with automatic calculations for weight lost, remaining, journey %, and 7-day change. Rejects entries outside 25–400 kg and confirms before deleting.
- **Gamification & Calendar** — Earn XP, unlock achievements (e.g., *First 1 kg Lost*), and track daily streaks. Calendar days turn green once every required exercise in both routines is complete.
- **Routine Editor & Settings** — Customize targets, mark habits as required, edit exercises, and export/import JSON backups.
- **100% Offline & Private** — Caches all 67 app files via a service worker after the first load. No accounts, no backend, no cloud tracking—your data stays in your browser.

## Live App & Mobile Installation

1. Open the hosted app link in **Safari** (iPhone) or **Chrome** (Android).
2. On iPhone: tap **Share** → **Add to Home Screen** → **Add**.
3. Open **FORM** from your Home Screen once while online so it caches all files for offline use.

> **Tip:** Go to **Settings → Export backup** weekly and save the file to Files or iCloud, as iOS may clear unused web app storage over time.

## Running Locally (Source Code)

Requires **Node.js 20+**.

```bash
npm install
npm run build
npm start
