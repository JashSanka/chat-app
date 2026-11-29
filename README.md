# Ping

Ping is a lightweight one-to-one messaging demo for Android and iOS, built with React Native and Expo. Chat state, simulated replies, drafts, media references, theme, and preferences are managed locally. A small contacts screen fetches demo contact data directly from JSONPlaceholder; it does not send or sync chats. There is no backend, account system, or network messaging.

## Features

- Populated inbox with contact avatars, latest-message previews, search, unread counts, and read tracking.
- Chronological conversations, locally simulated replies, message lifecycle labels, failed-send retry, and duplicate protection.
- Local image attachment selection, preview, and app-document-directory copies. Attachments appear in the conversation and inbox.
- AsyncStorage recovery for chats, per-chat drafts, last opened conversation, theme, and notification preferences.
- Profile, settings, light/dark theme, and destructive-action confirmation dialogs.
- Contacts fetched directly from JSONPlaceholder, with loading, validation, error, timeout, and retry states.
- Local notifications for simulated incoming messages, active-chat suppression, and notification tap routing to a valid conversation.
- AppState persistence flushes and resilient empty, invalid-route, and missing-media states.

Messages and simulated replies never use the network. The contacts request is a read-only demo data fetch. Notification delivery is local to the device.

## Tech stack

- JavaScript, React 19, React Native 0.81.5, and Expo SDK 54.
- React Navigation native stack.
- React hooks, context, and a reducer for shared chat state.
- AsyncStorage for structured local data; Expo ImagePicker, FileSystem, and Notifications for device features.
- Expo-compatible dependencies only. No server, authentication, or real-time messaging service.

Expo Go support depends on the installed Expo Go SDK and platform. Image selection, local notifications, and local file persistence use Expo modules; this project configures their plugins and is ready for an EAS build. Physical-device permission prompts and notification tap behavior should be checked on the target OS. A custom development build may be needed if a target Expo Go client lacks a compatible native module or plugin configuration. No feature here requires a backend.

## Project structure

```text
.
├── App.js
├── app.json
├── eas.json
├── docs/                 # Rubric audit, compliance, and test guide
├── src/
│   ├── components/       # Reusable chat UI
│   ├── data/             # Demo contacts and messages
│   ├── hooks/            # Chat, theme, and preference contexts
│   ├── navigation/       # Native stack routes and notification routing
│   ├── screens/          # Inbox, conversation, contacts, profile, settings
│   ├── services/         # Contact API, media picker, notifications
│   ├── state/            # Chat reducer
│   ├── storage/          # AsyncStorage and local media adapters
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

See [docs/TESTING.md](docs/TESTING.md) for what these checks cover and which native interactions still require a simulator or device.

Create future EAS builds after configuring the project with an EAS account:

```sh
npx eas-cli build --profile preview --platform android
npx eas-cli build --profile preview --platform ios
```

## Screenshots

Screenshots have not been captured in this repository yet. Add device or Expo Go screenshots here when available, for example `docs/screenshots/inbox.png`, `conversation.png`, and `settings-dark.png`.

## React Native concepts demonstrated

- Functional components, props, and reusable UI components.
- Hooks including `useState`, `useEffect`, `useMemo`, `useRef`, and `useReducer`.
- Context for shared chat state, theme, and settings preferences.
- Native stack navigation and route parameters.
- `FlatList`, controlled `TextInput`, keyboard avoidance, safe areas, and responsive flex layouts.
- AsyncStorage persistence and corrupt-data recovery, API loading/error/retry, input validation, accessibility labels, and platform-aware UI behavior.
- AppState listeners and local notification scheduling, response routing, and permission handling.

## Local data and privacy

Chat state is stored under `@ping/chats-v1`; session (drafts and last opened conversation), theme, and preferences use separate versioned keys. The app seeds realistic sample conversations if chat storage is missing. Invalid stored entries are filtered while valid conversations are recovered, and failed writes do not replace the last stored snapshot. Attachment files are copied into the app's document directory; chat data stores local URI references. Files can disappear if app data is cleared or the platform removes them, and the UI handles an unavailable reference. Notification permission is optional and controlled from settings. The demo profile is static sample content, not an authenticated user identity.

## Message updates: pull and push

Pull-based systems ask a remote service for new data; push-based systems deliver updates as they happen, often using a persistent connection. Ping does not have a messaging server, so it implements neither network polling nor WebSockets. React state changes and local timers simulate outgoing delivery and incoming replies on this device. The JSONPlaceholder contact request is a separate, one-time pull for sample contact data and never carries chat content.

For the six-criterion rubric and evidence, see [docs/RUBRIC_AUDIT.md](docs/RUBRIC_AUDIT.md) and [docs/RUBRIC_COMPLIANCE.md](docs/RUBRIC_COMPLIANCE.md).
