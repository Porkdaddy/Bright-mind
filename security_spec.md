# Security Specification — BrightMind Memory & Cognitive Companion

## 1. Data Invariants
1. **Global Default-Deny**: Any path not explicitly matched in `firestore.rules` is unconditionally denied (`allow read, write: if false;`).
2. **Verified Identity**: All write operations require an authenticated user with `request.auth != null && request.auth.token.email_verified == true`.
3. **Path Variable Hardening**: Every single-document operation (`get`, `create`, `update`, `delete`) validates the path ID using `isValidId(id)` (`id is string && id.size() <= 128 && id.matches('^[a-zA-Z0-9_\\-]+$')`).
4. **No PII Exposure**: No collection stores raw PII (emails, phone numbers, physical addresses). `/users/{userId}` is strictly isolated to `request.auth.uid == userId`.
5. **Strict Schema & Key Whitelisting**: Every `create` and `update` invokes `isValid[Entity](incoming())` checking exact key sets (`hasAll` and `hasOnly`), string length bounds, enum membership, and integer ranges.
6. **Temporal & Identity Immutability**: `createdAt` must equal `request.time` on `create` and remain immutable on `update`. `updatedAt` must equal `request.time`. `ownerId` must equal `request.auth.uid` on `create` and remain immutable on `update`.
7. **Relational Integrity (`exists`)**: Creating a `MemorySession` requires `exists(/databases/$(database)/documents/users/$(request.auth.uid))`. Creating a `CaregiverNote` requires `exists(/databases/$(database)/documents/careShares/$(incoming().shareCode))` and verifies that `get(/databases/$(database)/documents/careShares/$(incoming().shareCode)).data.ownerId == incoming().recipientUid`.
8. **Query Enforcer on `list`**: Every `allow list` rule restricts `resource.data` directly (e.g., `resource.data.ownerId == request.auth.uid` or `resource.data.recipientUid == request.auth.uid`) with zero `get()`/`exists()` calls inside `list`.

---

## 2. The "Dirty Dozen" Payloads

1. **Payload 1 — Shadow Field Injection on UserProfile (`isVerifiedAdmin: true`)**:
   ```json
   {
     "ownerId": "user_1",
     "displayName": "Eleanor",
     "preferredTheme": "botanical",
     "difficultyLevel": 2,
     "soundEnabled": true,
     "voiceEnabled": true,
     "largeText": true,
     "streakDays": 3,
     "totalSessions": 5,
     "shortTermScore": 84,
     "longTermScore": 88,
     "shareCode": "BM-849201",
     "isVerifiedAdmin": true
   }
   ```
2. **Payload 2 — Identity Spoofing on UserProfile (`ownerId != request.auth.uid`)**:
   ```json
   {
     "ownerId": "victim_uid_999",
     "displayName": "Spoofer"
   }
   ```
3. **Payload 3 — Unverified Email Write Attempt (`email_verified: false`)**:
   Authenticated token with `email_verified: false` attempting to create `/users/user_1`.
4. **Payload 4 — Out-of-Bounds Difficulty Level (`difficultyLevel: 99`)**:
   ```json
   {
     "difficultyLevel": 99
   }
   ```
5. **Payload 5 — String Overflow Resource Exhaustion (`displayName` > 80 chars)**:
   `displayName` with 5,000 characters to trigger Denial-of-Wallet storage bloat.
6. **Payload 6 — Immutable `ownerId` / `createdAt` Tampering on Update**:
   Updating `/users/user_1` while changing `ownerId` or `createdAt`.
7. **Payload 7 — Client-Forged Timestamp (`createdAt != request.time`)**:
   Creating a `MemorySession` with a backdated `createdAt` timestamp.
8. **Payload 8 — Orphaned `MemorySession` Without Parent `UserProfile`**:
   Creating `/sessions/session_1` when `/users/$(request.auth.uid)` does not exist.
9. **Payload 9 — Unauthorized Cross-User `UserProfile` Read**:
   User `attacker_1` attempting `get` on `/users/victim_1`.
10. **Payload 10 — Blanket Unfiltered `list` Query on `/sessions`**:
    Authenticated user running `getDocs(collection(db, 'sessions'))` without `where('ownerId', '==', uid)`.
11. **Payload 11 — Forged `CaregiverNote` Targeting Non-Existent Share Code**:
    Creating `/careNotes/note_1` with `shareCode: "FAKE-0000"` where `/careShares/FAKE-0000` does not exist.
12. **Payload 12 — Value Poisoning on `CareShareSnapshot` Update**:
    Updating `shortTermScore` with a string `"one hundred"` or negative value `-50`.
