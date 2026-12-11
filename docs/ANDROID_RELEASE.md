# Android release guide

Builds run in the cloud with **EAS Build**, so you don't need Android Studio, the Android SDK or JDK 17 on your machine. Every command below runs from `apps/mobile` unless stated.

## One-time setup

1. Create a free Expo account at https://expo.dev/signup.
2. Log in and link the project:

   ```bash
   cd apps/mobile
   npx eas-cli@latest login
   npx eas-cli@latest init        # creates the EAS project and prints its projectId
   ```

   `app.config.ts` is dynamic, so `eas init` can't write the id itself. Put the values it prints into `app.config.ts` (`owner` and `extra.eas.projectId`), or set `EXPO_OWNER` and `EAS_PROJECT_ID` in `apps/mobile/.env`.

3. Optional: copy `apps/mobile/.env.example` to `apps/mobile/.env` and fill in `EXPO_PUBLIC_SUPPORT_EMAIL` and `EXPO_PUBLIC_PRIVACY_POLICY_URL`. For cloud builds, also add these as EAS environment variables: `npx eas-cli env:create`.

> **Already done for this project:** EAS project `patientprep-sl/patientprepsl` (id `e599d75b-7c3d-467f-9dd8-6f7c610d335e`) is linked in `app.config.ts`, and the Android keystore is stored on EAS.
>
> **No git repo?** EAS finds the monorepo root through git. Without git, set these before any `eas` command (PowerShell: `$env:EAS_NO_VCS="1"; $env:EAS_PROJECT_ROOT="<repo root>"`):
> `EAS_NO_VCS=1` and `EAS_PROJECT_ROOT=<absolute path of the repo root>`. Running `git init` at the repo root removes the need for both; `.easignore` keeps `node_modules` and secrets out of the upload either way.

## Build an installable APK (testing / sideloading)

```bash
npm run build:apk          # from the repo root, or: npx eas-cli build -p android --profile preview
```

The first build asks to generate an Android keystore. Answer **yes**: EAS stores it for you. When the build finishes (about 10–20 minutes) you get a download link and a QR code. Open it on the phone, download the `.apk`, and allow "install unknown apps" when Android asks.

## Publish on Google Play

1. Build an Android App Bundle (Play doesn't accept APKs for new apps):

   ```bash
   npm run build:aab
   ```

2. In the [Play Console](https://play.google.com/console) (one-time US$25 registration), create the app with package name `com.patientprepsl.app`.
3. Upload the `.aab` to **Testing → Internal testing**, or let EAS do it: create a Google Cloud service-account key with Play access, save it as `apps/mobile/play-service-account.json` (it's git-ignored), add `"serviceAccountKeyPath": "./play-service-account.json"` under `submit.production.android` in `eas.json`, then run `npm run submit:android --workspace @patientprep/mobile`.
4. Complete the store listing. Points specific to this app:
   - **Privacy policy URL**: host `docs/PRIVACY_POLICY.md` somewhere public (GitHub Pages, Firebase Hosting, Notion) and paste the link.
   - **Data safety**: collected = email address and name (account management); health info is *processed* by the AI Coach when the user sends a message, encrypted in transit and not stored; data is not shared for advertising; users can request deletion (in-app Delete Account).
   - **Account deletion**: in-app under Profile → Delete Account. Play also asks for a web link; a page explaining "email jehamax335@gmail.com to delete your account" is enough.
   - **Health apps declaration**: choose "medical / health reference or preparation"; the app makes no diagnosis or treatment claims.
   - **Target audience**: 18+.
5. Each new release: bump `version` in `apps/mobile/app.config.ts`. `versionCode` increments automatically (`appVersionSource: remote`).

## Backend checklist before release

| Item | Command | Needs |
|---|---|---|
| Firestore rules | `npx firebase-tools deploy --only firestore:rules` | Firebase login |
| Cloud Function `coachChat` | `npx firebase-tools functions:secrets:set GROQ_API_KEY` then `npm run functions:deploy` | Firebase **Blaze** plan, Groq key |
| Cloudflare Worker (fallback) | `cd apps/ai-coach-worker && npx wrangler secret put GROQ_API_KEY && npx wrangler secret put FIREBASE_WEB_API_KEY && npm run deploy` | Cloudflare login, Groq key |

Setting `FIREBASE_WEB_API_KEY` on the Worker makes it accept only signed-in app users. Without it, anyone who finds the URL can spend your Groq quota.

## Test on a real device before submitting

Register, log in, restart the app (still logged in?), add/edit/delete each record type, generate and share a summary, use the AI Coach online and in airplane mode, switch dark mode, change language, Clear Local Data, and Delete Account.
