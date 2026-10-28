# Wellbits base

Shared template for every Wellbits Studio app. One base, many apps: identity, theme and artwork
change per app; everything else (ads, consent, 6 languages, reminders, Firebase, legal, settings,
store kit) is shared.

## Start a new app

```bash
git clone ~/Desktop/wellbits-base ~/Desktop/<slug>
cd ~/Desktop/<slug> && pnpm install
pnpm new-app <slug> "<Name>" "#rrggbb" "<emoji>"
npx eas-cli@latest init            # then put the project id in .env.* EAS_PROJECT_ID
```

Then:

1. Draw the app's artwork in `assets/brand/art.svg` (200×200, transparent, Wellbits face) and run `pnpm icons`.
2. Build the main feature in `src/features/<feature>` and replace `src/app/(app)/index.tsx`.
3. Add app-specific strings to `src/translations/*.json` (6 languages; `{{app}}` is the app name).
4. Add app-specific sections to `docs/privacy-policy*.md` and `docs/terms*.md`, then `node tools/legal.mjs`.
5. Firebase: add the Android app in the shared Firebase account, save `google-services.json`, set `GOOGLE_SERVICES_JSON` in `eas.json`.
6. AdMob: add the app and 3 ad units, put the IDs in `eas.json` production env.
7. Website: add `/<slug>/` (privacy, terms) to `khanh181296.github.io` and a card on the home page.
8. Create a private GitHub repo for the app, push, and add the secrets in `docs/cicd.md`.
9. Follow `docs/store/android-release.md`.

## What is shared

| Area                      | Where                                                                 |
| ------------------------- | --------------------------------------------------------------------- |
| Identity and colors       | `brand.json`, `src/brand.ts`                                          |
| Icon kit                  | `tools/icons.mjs` from `assets/brand/art.svg`                         |
| Ads, consent, Plus        | `src/lib/ads`, `src/features/premium`                                 |
| Languages                 | `src/lib/i18n`, `src/translations` (en, vi, es, ko, ja, zh)           |
| Reminders                 | `src/lib/reminders`, `src/features/app/reminders.ts`                  |
| Firebase                  | `src/lib/firebase` (analytics, Crashlytics, push)                     |
| Settings, feedback, legal | `src/features/settings`, `src/app/feedback.tsx`, `src/features/legal` |
| Body profile              | `src/features/health`                                                 |
| Sound and motion          | `src/lib/sound`, `src/components/motion`                              |

Checks: `pnpm check` (typecheck, lint, format, tests).
