# RideGen — Engineering Guide

## Project Overview

RideGen is a mobile-first application organized as a multi-part repository. The
`mobile/` workspace is the active codebase: an Expo / React Native client
written in TypeScript. The `backend/` and `docs/` directories are reserved for
the server API and project documentation respectively, and are not yet
populated.

This document is the engineering reference for contributors and automated
agents. Keep it current as the project grows.

## Tech Stack

| Area       | Technology                                  |
| ---------- | ------------------------------------------- |
| Runtime    | Expo SDK ~54 (New Architecture enabled)     |
| Framework  | React Native 0.81.x, React 19.1             |
| Language   | TypeScript ~5.9 (`strict` mode)             |
| Tooling    | Expo CLI, Metro bundler                     |
| Backend    | Not yet defined (`backend/` placeholder)    |

Pin dependencies to the versions Expo SDK 54 expects. Before adding or
upgrading a package, confirm compatibility against the versioned Expo docs at
https://docs.expo.dev/versions/v54.0.0/.

## Folder Structure

```
RideGen/
├── backend/        # Server / API (reserved, empty)
├── docs/           # Project documentation (reserved, empty)
├── mobile/         # Expo React Native app (active)
│   ├── assets/     # Icons, splash, and static images
│   ├── App.tsx     # Root component
│   ├── index.ts    # Entry point
│   ├── app.json    # Expo configuration
│   └── tsconfig.json
└── README.md
```

## Coding Standards

- **TypeScript first.** All source is `.ts` / `.tsx`. `strict` mode is on — do
  not weaken it or use `any` to bypass type errors; model types properly.
- **Functional components** with hooks. No class components.
- **Styling** via `StyleSheet.create`. Keep styles colocated with their
  component; avoid inline style objects in JSX for anything reused.
- **Imports** ordered: external packages first, then internal modules.
- **Naming:** components in `PascalCase`, hooks as `useX`, variables and
  functions in `camelCase`, constants in `UPPER_SNAKE_CASE`.
- **Formatting** follows the default Expo / Prettier conventions — 2-space
  indentation, single quotes, semicolons.

## Development Workflow

Run all mobile commands from the `mobile/` directory:

```
npm install        # install dependencies
npm start          # start the Expo dev server
npm run android    # run on Android
npm run ios        # run on iOS
npm run web        # run in the browser
```

## General Development Principles

- **Read the versioned docs.** Expo APIs change between SDK releases; verify
  against the SDK 54 documentation before writing platform code.
- **Keep changes scoped.** Solve the task at hand; avoid unrelated refactors.
- **Type safety over shortcuts.** Fix the root cause of type errors rather than
  suppressing them.
- **Cross-platform awareness.** Verify behavior on the platforms a change
  affects (iOS, Android, web).
- **Small, reviewable commits** with clear messages describing intent.
- **Secrets stay out of git.** Keep API keys and credentials in `.env`, ensure
  it is git-ignored, and never commit or log secret values. Rotate any key that
  is accidentally exposed.