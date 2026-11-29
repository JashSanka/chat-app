# Testing and Expo validation

## Automated checks

Run from the project root:

```sh
npm test
npx expo install --check
npx expo config --type public
npx expo export --platform android
npx expo export --platform ios
```

`npm test` runs Node's built-in test runner against the utilities, reducer, storage adapters, API, permissions/media adapters, notification routing, native conventions, and end-to-end state workflows, then runs `scripts/check.js`. Tests use fakes for AsyncStorage, fetch, image-picker permissions, FileSystem, AppState, and notifications; they do not launch React Native or prove OS behavior.

## Rubric workflow checks

| Area | Automated evidence | Manual simulator/device check |
| --- | --- | --- |
| Native components and lifecycle | `nativeConventions.test.js`, `appLifecycle.test.js` | Navigate normally, background and resume; check screen and saved state remain intact. |
| Navigation and routes | `routeParams.test.js`, workflow and notification-routing tests | Open a conversation, use system back and gesture back, then launch/open from a notification. |
| Contacts and persistence | `contactApi.test.js`, `storage.test.js`, `sessionStorage.test.js` | Load contacts, disable network and retry; restart app and confirm chat history, draft, theme, preferences, and last-opened conversation. |
| Message lifecycle | `messageLifecycle.test.js`, reducer and workflow tests | Send success and failure cases, retry once, check status and unique message IDs; try long text and keyboard interaction. |
| Image picker and media | `imagePicker.test.js`, `mediaStorage.test.js` | Grant/deny/revoke photo access, select then cancel/send an image, reopen the conversation, and check unavailable-file fallback. |
| Local notifications | `notificationService.test.js`, `notificationRouting.test.js`, workflow tests | Grant/deny notification access; trigger a simulated reply in another chat, inspect notification preview, tap it with the app warm and cold, and verify active-chat suppression. |

## Expo Go and native verification

The project targets Expo SDK 54. `expo install --check` uses the SDK's local compatibility map; the external versions service may be unavailable in offline or restricted environments. Android and iOS bundle exports and public config resolution validate that the configured app compiles through Metro. A local Metro startup check verifies `npx expo start` can serve the app.

No physical device or simulator was available for this run. Therefore real permission prompts, gallery behavior, OS notification presentation/taps, hardware/gesture back, keyboard overlap, and close/reopen behavior are **not reported as device-tested**. Expo Go compatibility is subject to the Expo Go client containing compatible SDK 54 native modules. The app config includes ImagePicker and Notifications plugins for native builds; if a specific Go client cannot provide a module or plugin behavior, use an EAS development build. No feature requires a server.

## Failure and recovery cases

- API: timeout, non-success response, invalid payload, and user retry.
- Storage: missing values, malformed JSON, invalid entries, and read/write failures.
- Messaging: failed outgoing status, retry with original ID, duplicate reducer events.
- Media: denied permission and missing persisted file.
- Notifications: permission denied/unavailable, invalid chat ID, duplicate responses, and suppression when viewing the target chat.
