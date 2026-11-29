# Ping rubric audit

**Target branch:** `finals`  
**Audit baseline:** the clean `master`/`p1` tree at `bd30a2b` (45 commits retained).  
**Rubric weighting:** six criteria at 16.67% each.  
**Method:** source inspection and the repository's existing Node test suite. The baseline app had not been exercised on a physical device during this audit.

## Criterion 1 — Mobile fundamentals

**Provisional score: 4/5.** The app uses React Native primitives (`View`, `Text`, `TextInput`, `Pressable`, `Image`-ready component boundaries), functional screens, hooks, context, and reducer state. No HTML, DOM elements, or browser event handlers were found. Screens and reusable components are separated. Conversation state writes through AsyncStorage on changes and survives process restarts. The app does not currently observe React Native `AppState`, so background/foreground transitions have no explicit persistence/refresh path.  
**Work:** keep native controls, add static convention checks, and flush important state when AppState leaves `active` without scheduling duplicate work.  
**Verification:** source convention test and a lifecycle persistence unit test; device transition testing documented separately.

## Criterion 2 — Screen architecture

**Provisional score: 4/5.** `AppNavigator` uses React Navigation's native stack with separate inbox, conversation, profile, and settings screens. A conversation receives `chatId` and a display name in `route.params`; missing chats show a recovery screen. Native stack provides system back and gesture history. There is no contact discovery screen or notification response routing.  
**Work:** add a contacts screen and explicit route validation; wire notification response routing to the existing navigation container and validate the conversation ID before navigating.  
**Verification:** route helper tests and a notification-response navigation workflow test; device launch-from-killed-state behavior requires Expo Go/device testing.

## Criterion 3 — Data layer

**Provisional score: 3/5.** Chats, message history, theme, and two preferences are stored in AsyncStorage. Chat JSON parsing catches invalid JSON, recovers valid entries from a damaged array, and falls back safely when storage is unavailable. Inbox and message history use `FlatList` with keys and empty states. There is no public API integration, contact loading/error/retry UI, draft persistence, or last-opened-conversation restoration.  
**Work:** add a timeout and validated JSONPlaceholder service with explicit loading/error/retry states; persist per-chat drafts and last-opened conversation; preserve and test AsyncStorage recovery and restart behavior.  
**Verification:** mocked service success/timeout/invalid-response tests; fake-storage round trips and recovery tests; Expo Go restart check if a device is available.

## Criterion 4 — Real-time UX and message lifecycle

**Provisional score: 2/5.** Sending is local, input is trimmed and bounded, replies are simulated, typing state is local, messages sort chronologically, and incoming replies update unread counts when the conversation is not active. Messages currently have no `sending`, `sent`, or `failed` status, no failure simulation, and no retry path. The reducer already protects against duplicate message IDs.  
**Work:** add visible send lifecycle status, a deterministic testable failure probability, retry using the original message ID, and delayed local replies only after a successful send. Keep all chat messages local and explain pull versus push and event-driven simulation.  
**Verification:** reducer and workflow tests for status changes, retries, no duplicate IDs, long messages, and local replies.

## Criterion 5 — Device hardware and media

**Provisional score: 1/5.** No image picker, media message model, gallery permission flow, or persistent media location exists. The existing screens are compatible with native Expo APIs, but image selection cannot currently be demonstrated.  
**Work:** add Expo ImagePicker with an on-demand permission explanation, denied/revoked handling, preview/cancel/send flow, and copy selected images into the app's document directory using the Expo FileSystem legacy API supported by SDK 54. Handle unavailable saved files.  
**Verification:** service tests for permission outcomes and media-reference fallback; grant/deny/select/cancel/reopen checks on a device where available.

## Criterion 6 — Notifications and AppState

**Provisional score: 1/5.** The settings switches persist message-preview and sound preferences but do not request system notification permission, schedule notifications, or navigate from a notification. There is no AppState listener.  
**Work:** add Expo Notifications permission controls and local notifications for simulated replies, associate payloads with `chatId`, suppress notifications for the active conversation, and route valid responses through the stack. Persist state on background/inactive transitions.  
**Verification:** unit tests for permission gating, active-chat suppression, payload validation, and navigation dispatch; granted/denied and cold-start taps require physical device or simulator validation.

## Baseline checks

- `npm test`: passed before implementation (11 Node tests plus the legacy project check).
- `npx expo install --check`: compatible packages reported; Expo used the local SDK bundle map because the external versions endpoint is unavailable in this environment.
- Expo config resolves to SDK 54. A prior phase exported Android/iOS bundles and started Metro on localhost.
- `master` and `p1` both pointed at `bd30a2b` and contained the same 45 original commits; `finals` was created at that commit without rewriting either branch.

## Final audit outcome

Implementation and checks for this phase are complete on `finals`. All six criteria now have working implementation paths plus automated coverage. The final provisional scores are **4/5, 4/5, 4/5, 4/5, 3/5, 3/5** (22/30; 73.3%). Scores stay below 5 because native permission UI, real OS notifications/taps, physical keyboard/navigation, and actual process restart behavior could not be exercised on a device here. See [RUBRIC_COMPLIANCE.md](RUBRIC_COMPLIANCE.md) for source mapping and [TESTING.md](TESTING.md) for test commands and manual scenarios.

Final automated results: `npm test` passed (45 tests and project check); `npx expo install --check` reported dependencies up to date using the local SDK 54 map because the remote versions endpoint was unavailable; public Expo config resolution passed; Android and iOS bundle exports passed; `npx expo start --localhost --port 8081` reached Metro's ready state. No backend or database server was introduced. The original branches remain preserved and no remote repository action was taken.
