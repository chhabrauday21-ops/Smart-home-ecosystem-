# WS-01A Firestore Security Specification

## Data Invariants
1. **Default Deny**: All paths outside `/users/{userId}` and `/users/{userId}/reviewNotes/{noteId}` deny all read and write operations.
2. **Verified Identity**: Every authenticated read/write requires `request.auth != null && request.auth.token.email_verified == true`.
3. **Owner-Only PII Isolation**: User profiles (`/users/{userId}`), including `email`, are readable and writable solely by the matching `userId == request.auth.uid`. `list` on `/users` is denied.
4. **Master Gate Parent Sync**: Every `ReviewNote` under `/users/{userId}/reviewNotes/{noteId}` requires the parent `/users/{userId}` document to exist with `uid == request.auth.uid`.
5. **Immutable Identity & Timestamps**: `uid`, `id`, `ownerId`, and `createdAt` cannot change after creation. `createdAt` (on create) and `updatedAt` (on create/update) must equal `request.time`.
6. **Terminal State Locking**: Once a `ReviewNote` reaches `status == 'resolved'`, further updates are rejected (owner may still delete the note).
7. **Strict Schema Enforcement**: Every write passes `isValidUserProfile()` or `isValidReviewNote()` with `hasAll` + `hasOnly` key allowlists, type checks, regex ID guards, and string `.size()` bounds.

## Dirty Dozen Adversarial Payloads
1. **Unauthenticated read of `/users/abc`**: No auth token -> `PERMISSION_DENIED`.
2. **Unverified email spoof on `/users/abc` create**: `email_verified: false` -> `PERMISSION_DENIED`.
3. **Cross-user profile read (`uid: "userB"` reading `/users/userA`)**: `request.auth.uid != userId` -> `PERMISSION_DENIED`.
4. **User enumeration (`list /users`)**: Blanket list disabled -> `PERMISSION_DENIED`.
5. **Shadow field privilege escalation on profile create**: `{ uid, displayName, email, createdAt, updatedAt, role: "admin" }` -> rejected by `hasOnly`.
6. **Email mismatch on profile create**: `incoming.email != request.auth.token.email` -> `PERMISSION_DENIED`.
7. **Client-forged timestamp on profile/note create**: `createdAt: "2020-01-01T00:00:00Z"` -> `incoming.createdAt != request.time` -> `PERMISSION_DENIED`.
8. **ID poisoning on note path or `id` field**: `noteId: "bad id!"` or 200-char string -> rejected by `isValidId()`.
9. **Orphaned note create (no parent `/users/{userId}` doc)**: Fails `hasParentProfile(userId)` -> `PERMISSION_DENIED`.
10. **Note status shortcutting on create**: `status: "resolved"` on initial creation -> `incoming.status == 'open'` fails -> `PERMISSION_DENIED`.
11. **Value poisoning on note update**: `title: 12345` or 2000-char `body` -> fails `isValidReviewNote()`.
12. **Mutating a resolved note**: Updating `title`/`status` when `existing.status == 'resolved'` -> `PERMISSION_DENIED`.

## Verification Notes
- Static rules verification runs via ESLint (`@firebase/eslint-plugin-security-rules`) against `DRAFT_firestore.rules` and final `firestore.rules`.
- Local emulator unit test runner requires `@firebase/rules-unit-testing` and Java/Firestore Emulator, which are not bundled in this runtime; rules are statically audited against all 12 payloads above before deployment via `fax.DeployRules`.
