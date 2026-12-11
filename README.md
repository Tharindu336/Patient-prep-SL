# PatientPrep SL

## Privacy-First Doctor Visit Preparation MVP

Patients consulting AI powered mobile app guide by Virtusa Pvt Ltd.

PatientPrep SL is a mobile MVP that helps patients prepare for doctor consultations before they enter the clinic. The app guides users to organize doctor appointment details, symptoms, medications, questions, and consultation summaries in one simple flow.

The product is designed as **preparation support**, not medical diagnosis. It helps patients remember important details and communicate clearly with healthcare professionals.

## Download the Android app

**[Download PatientPrep SL 1.1.1 (APK, 75 MB)](https://expo.dev/artifacts/eas/2DdABr_RgIgc6Y0rg-3LliEn_0C6rMdICIMaeyfYdtg.apk)**

Works on Android 7.0 and newer.

1. Open the link on your Android phone and download the file.
2. Tap the downloaded file. If Android blocks it, tap **Settings**, turn on **Allow from this source**, and go back.
3. Tap **Install**, then open PatientPrep SL and create an account.

Installing a newer version over an older one keeps your saved data.

> Expo download links expire after a while. If this link stops working, build a new APK with `npm run build:apk` (see [docs/ANDROID_RELEASE.md](docs/ANDROID_RELEASE.md)) and update the link here.

---

## Executive Summary

Many patients forget important health details during a doctor visit. They may not remember when symptoms started, how intense they were, what medicines they take, or what questions they wanted to ask. PatientPrep SL solves this by giving patients a guided preparation workflow before the appointment.

The MVP includes:

- Doctor consultation preparation
- Symptom logging
- Medication tracking
- Question building
- AI Coach guidance
- Guided consultation summary
- Local-first privacy storage
- Dark mode
- Delete controls for patient-owned data

Final product status: **Good MVP and presentation-ready prototype.**

---

## Problem Statement

Patients often attend consultations without properly organized information. This can cause:

- Forgotten symptoms
- Missing medication details
- Unasked questions
- Poor communication with doctors
- Reduced patient confidence
- Less efficient consultation time

PatientPrep SL focuses on helping patients prepare before the visit, so the doctor receives clearer and more complete information.

---

## Proposed Solution

PatientPrep SL provides a guided mobile experience where users can:

1. Add doctor and appointment details.
2. Log symptoms with intensity, duration, and notes.
3. Save medication details.
4. Prepare questions for the doctor.
5. Ask the floating AI Coach for preparation help.
6. Generate a doctor-ready consultation summary.
7. Keep sensitive health preparation data stored locally on the device.

---

## Core Features

### 1. Doctor Consult Preparation

Users can save:

- Doctor name
- Speciality
- Consultation date
- Consultation time

The app includes a calendar and clock-style selector instead of requiring users to type the appointment time manually.

Users can add the hospital or clinic, edit the saved appointment, or delete it to start again.

### 2. Symptom Log

Users can record:

- Symptom name
- Intensity from 1 to 10
- Duration
- Notes

Intensity is chosen on a 1–10 tap scale. Saved symptoms can be edited or deleted permanently from local storage.

### 3. Medication Manager

Users can save:

- Medication name
- Dosage
- Frequency
- Instructions

Saved medications can be edited or deleted.

### 4. Question Builder

Users can prepare questions before meeting the doctor.

The screen supports:

- Manual question entry
- Safe suggested questions
- AI Coach question support
- Mark question as asked
- Edit or delete prepared questions

### 5. Guided Consultation Summary

The Consultation Summary screen gives users a dynamic preparation view.

It includes:

- Preparation readiness score
- Guided preparation checklist
- Doctor-ready preview
- Saved summaries
- Appointment details
- Symptom details
- Medication details
- Prepared questions

Users can save, share (WhatsApp, email, etc.) and delete summaries.

### 6. Floating AI Coach

The AI Coach is available as a floating movable widget. Users can drag it around the screen and tap it to open full-screen support.

The AI Coach can help with:

- Symptom preparation
- Doctor selection guidance
- Medication preparation
- Question building
- Consultation summary generation
- Urgent warning sign guidance

The AI Coach does not diagnose, treat, prescribe, or replace medical advice.

### 7. Privacy Vault

The Privacy Vault explains the app's local-first data model and lets users clear all local health preparation data, including AI Coach history. Profile adds a privacy policy, AI Coach language (English, Sinhala, Tamil) and permanent account deletion.

---

## Privacy and Data Storage

PatientPrep SL uses a privacy-first MVP architecture.

### Firebase Stores

Firebase is used for:

- Authentication
- Basic profile settings

### SecureStore Stores

Sensitive health preparation data is stored locally using Expo SecureStore:

- Symptoms
- Medications
- Questions
- Appointments
- Consultation summaries
- AI Coach conversation memory

### AsyncStorage Stores

AsyncStorage is used only for non-sensitive app preferences:

- Theme mode

Privacy message:

> Your health preparation data is stored locally on this device and is not uploaded to Firebase.

---

## Medical Disclaimer

PatientPrep SL helps users prepare for a doctor visit. It does not diagnose, treat, prescribe, or replace medical advice. For urgent symptoms, users should contact emergency services or seek urgent medical care.

This disclaimer is repeated in key places such as:

- Welcome/onboarding
- AI Coach
- Consultation Summary
- Privacy Vault

---

## Repository structure

An [Nx](https://nx.dev) monorepo using npm workspaces:

```
.
├── apps/
│   ├── mobile/            Expo (React Native) app — Android target
│   │   ├── app/           expo-router screens: onboarding, auth, (tabs) today/visit/
│   │   │                  coach/records/me, entry/[kind] sheet, summary
│   │   ├── src/ui/        design system: Text (Lexend), Button, Field, Page, TabBar…
│   │   ├── src/           stores (zustand), lib, theme tokens, config
│   │   ├── assets/        icon, adaptive icon, splash
│   │   ├── app.config.ts  Expo config (package com.patientprepsl.app)
│   │   └── eas.json       EAS build profiles: preview → APK, production → AAB
│   ├── functions/         Firebase Cloud Function `coachChat` (Groq via LangChain)
│   └── ai-coach-worker/   Cloudflare Worker fallback for the AI Coach
├── packages/
│   └── shared/            @patientprep/shared — health types, coach prompt rules,
│                          request validation; used by all three apps
├── docs/                  ANDROID_RELEASE.md, PRIVACY_POLICY.md
├── firebase.json          Functions (apps/functions) + Firestore rules
├── firestore.rules
└── nx.json
```

The AI safety prompt and input validation live once in `packages/shared`, so the Firebase Function and the Worker can't drift apart. Functions bundle the shared package at build time with esbuild because Firebase installs `apps/functions` on its own in the cloud.

## Getting started

Requires Node 20.19+ (22 LTS recommended).

```bash
npm install                 # installs every workspace from the repo root
npm start                   # Expo dev server (scan the QR code with Expo Go)
npm run typecheck           # typecheck all projects (Nx, cached)
npm test                    # worker tests
npx nx graph                # dependency graph
```

| Task | Command |
|---|---|
| Android APK (cloud build) | `npm run build:apk` |
| Play Store bundle | `npm run build:aab` |
| Deploy Cloud Function | `npm run functions:deploy` |
| Deploy Worker | `npm run worker:deploy` |
| Worker locally | `npm run worker` |

Releasing to Android, step by step: [docs/ANDROID_RELEASE.md](docs/ANDROID_RELEASE.md).

## Design system

"Clinic calm": a light-blue palette (sky mist `#EEF6FC`, lagoon blue `#1A73C8`, care teal `#0E9F94` for completion) and the Lexend typeface, chosen for reading ease. The signature element is the **Visit Pass** on Today, an appointment ticket with a readiness ring. Forms open as bottom sheets with one-tap suggestions. All tokens live in `apps/mobile/src/theme`, components in `apps/mobile/src/ui`. Dark mode, haptics, 44dp touch targets, screen-reader labels and reduced motion are supported.

## Technical architecture

- **App**: Expo SDK 54, React Native 0.81, expo-router, zustand, lucide icons
- **Auth & profile**: Firebase Auth (email/password, password reset, account deletion) and Firestore (profile fields only, enforced by `firestore.rules`)
- **Health data**: Expo SecureStore (Android Keystore encryption), Android auto-backup disabled
- **AI Coach**: Firebase callable `coachChat` first, then the Cloudflare Worker as fallback; both call Groq `openai/gpt-oss-120b`. The Worker verifies the Firebase ID token when `FIREBASE_WEB_API_KEY` is set.

## Known limitations

- This is preparation support, not medical software. AI output can be wrong.
- The AI Coach needs internet; offline, the app falls back to the local doctor-ready snapshot.
- SecureStore suits small records; very long chat histories are trimmed to the last 30 messages.
- Sinhala and Tamil rendering should be checked on real devices.
- Appointment reminders (notifications) and PDF export are not built yet.
