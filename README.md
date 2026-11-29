# Ping

Ping is a lightweight, local-first one-to-one messaging demo for Android and iOS. It recreates the core inbox and conversation experience with React Native and Expo. Messages, simulated replies, read state, theme choice, and preferences stay on the device; Ping has no backend, account system, or network messaging.

## Features

- Populated inbox with contact avatars, latest message previews, search, unread filtering, and unread badges.
- One-to-one conversation screens with chronological history, date separators, rounded message bubbles, and a local simulated reply.
- Local message sending, deletion with confirmation, and conversation clearing with confirmation.
- AsyncStorage persistence for conversations, theme choice, and notification preferences.
- Profile screen and application settings.
- Light and dark appearance themes.
- Message previews and sound preference controls. These are saved demo preferences; Ping does not request notification permissions or send operating system notifications or sounds.
- Empty, loading, invalid route, and recoverable local storage states.

## Tech stack

- JavaScript, React 19, React Native 0.81.5, and Expo SDK 54.
- React Navigation native stack.
- React hooks and context with a reducer for chat state.
- AsyncStorage for local persistence.
- Expo-compatible packages only. No server or messaging service is used.

All listed screens and app features work in Expo Go. The optional EAS `development` profile creates a development build with `expo-dev-client`; Ping itself does not currently require a development build.

## Project structure

```text
.
├── App.js
├── app.json
├── eas.json
├── src/
│   ├── components/       # Reusable chat UI
│   ├── data/             # Demo contacts and messages
│   ├── hooks/            # Chat, theme, and preference contexts
│   ├── navigation/       # Native stack routes
│   ├── screens/          # Inbox, conversation, profile, settings
│   ├── state/            # Chat reducer
│   ├── storage/          # AsyncStorage adapters
│   ├── theme/            # Palette and design tokens
│   └── utils/            # Formatting and message helpers
└── scripts/
    ├── check.js
    └── tests/            # Node utility, state, persistence, and workflow tests
```

## Installation

Install a current Node.js LTS release and npm, then install dependencies from the project root:

```sh
npm install
```

## Running

Start Expo and open the project in Expo Go:

```sh
npx expo start
```

Use the Expo Go app to scan the QR code, or press `a` / `i` in the Expo terminal to open an available Android or iOS simulator. Expo Go requires the Expo Go app on a physical device or a configured simulator.

Run the automated checks:

```sh
npm test
npx expo install --check
```

Create future EAS builds after configuring the project with an EAS account:

```sh
npx eas-cli build --profile preview --platform android
npx eas-cli build --profile preview --platform ios
```

## Screenshots

Screenshots have not been captured in this repository yet. Add Expo Go screenshots here when available, for example `docs/screenshots/inbox.png`, `conversation.png`, and `settings-dark.png`.

## React Native concepts demonstrated

- Functional components, props, and reusable UI components.
- Hooks including `useState`, `useEffect`, `useMemo`, `useRef`, and `useReducer`.
- Context for shared chat state, theme, and settings preferences.
- Native stack navigation and route parameters.
- `FlatList`, controlled `TextInput`, keyboard avoidance, safe areas, and responsive flex layouts.
- AsyncStorage persistence, input validation, accessibility labels, and platform-aware UI behavior.

## Local data and privacy

Chat state is stored under `@ping/chats-v1`; theme and preferences use their own versioned keys. The app seeds realistic sample conversations if chat storage is missing. Invalid stored entries are filtered while valid conversations are recovered. The demo profile information is static sample content and is not an authenticated user identity.
