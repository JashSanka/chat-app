# Ping rubric compliance report

**Branch:** `finals` (local only)  
**Assessment:** 2026-11-29  
**Scoring:** six criteria, equal weight; 1 = absent or largely unverified, 5 = complete and demonstrated. Scores distinguish automated evidence from device-only behavior.

## Scores and evidence

| Criterion | Score | Relevant source and verification |
| --- | ---: | --- |
| Mobile fundamentals | 4/5 | `src/hooks/ChatContext.js`, `src/utils/appLifecycle.js`, native UI under `src/components/` and `src/screens/`. Verify with `nativeConventions.test.js`, `appLifecycle.test.js`, then manually background/resume a device. No physical-device lifecycle run was available. |
| Screen architecture | 4/5 | `src/navigation/AppNavigator.js`, `src/navigation/routeParams.js`, `src/services/notificationRouting.js`, and screens in `src/screens/`. Verify `routeParams.test.js` and `notificationRouting.test.js`; manually test system/gesture back and warm/cold notification taps. |
| Data layer | 4/5 | `src/services/contactApi.js`, `src/storage/`, `src/hooks/ChatContext.js`, `src/hooks/PreferencesContext.js`. Verify `contactApi.test.js`, `storage.test.js`, `sessionStorage.test.js`; manually restart and check persisted data. JSONPlaceholder returned 10 contacts in a direct request. |
| Real-time UX and message lifecycle | 4/5 | `src/utils/messageLifecycle.js`, `src/state/chatReducer.js`, `src/hooks/ChatContext.js`, conversation components in `src/components/`. Verify lifecycle/reducer/workflow tests; manually send, observe statuses, force failure, retry, and check unique IDs. |
| Device hardware and media | 3/5 | `src/services/imagePicker.js`, `src/storage/mediaStorage.js`, attachment UI in `src/screens/ChatScreen.js` and `src/components/MessageBubble.js`; ImagePicker plugin in `app.json`. Verify picker/media tests, then manually grant/deny/select/cancel/send on device. OS flows remain unverified. |
| Notifications and AppState | 3/5 | `src/services/notificationService.js`, `src/services/notificationRouting.js`, `src/hooks/ChatContext.js`, `src/utils/appLifecycle.js`, and `src/screens/SettingsScreen.js`; Notifications config in `app.json`. Verify notification/AppState tests, then manually exercise permissions, banner, active-chat suppression, warm/cold taps, and relaunch. OS flows remain unverified. |

**Weighted result: 22/30 (73.3%).** The score reflects code and automated evidence; it is not a claim of a completed manual device acceptance run.

## Scope and architecture

All conversation and message state is local to React state and AsyncStorage. Simulated contacts' replies are produced by app logic. The contact lookup is a direct, read-only fetch from JSONPlaceholder, with validation and timeout/error/retry UI; it is not a chat backend and does not transmit conversation content. Notifications are scheduled locally. No authentication, server, WebSocket, or hosted messaging service is included.

Expo Go compatibility is configured for Expo SDK 54 and its bundled modules. Android/iOS exports and config resolution pass. Because this environment did not include a physical device or simulator session, platform permission prompts, actual gallery selection, OS notification presentation and cold-start taps remain unverified. An EAS development build may be needed for a target Expo Go client that does not contain the required native modules or if native plugin changes are introduced. Detailed commands and manual cases are in [TESTING.md](TESTING.md).

## Repository and validation

The original `master` and `p1` branches were retained; work was committed on local `finals`. No push, pull request, or deployment was performed. Detailed commands and results are in [TESTING.md](TESTING.md). The initial state and per-criterion audit trail are in [RUBRIC_AUDIT.md](RUBRIC_AUDIT.md).
