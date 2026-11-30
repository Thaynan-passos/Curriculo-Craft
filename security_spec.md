# Security Specification — FolioCV Firestore Rules

## 1. Data Invariants

1. **Strict Owner Isolation (PII Protection)**: Every document in `/resumes/{resumeId}` contains PII (full name, email, phone, location). Reads (`get` and `list`), writes (`create`, `update`), and deletes are strictly restricted to the authenticated owner (`resource.data.ownerId == request.auth.uid`).
2. **Verified Identity**: All mutations (`create`, `update`, `delete`) require a verified email token (`request.auth.token.email_verified == true`).
3. **Immutable Ownership & Creation Time**: `ownerId` and `createdAt` can never change after creation.
4. **Server-Side Temporal Integrity**: `createdAt` on create and `updatedAt` on create/update must strictly equal `request.time`.
5. **Path ID Hardening**: Document IDs (`resumeId`) must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters on single-document operations (`get`, `create`, `update`, `delete`).
6. **Strict Schema & Volumetric Caps**: All fields are strictly allowlisted via `hasAll` / `hasOnly` and `affectedKeys().hasOnly(...)`, every string enforces `.size()`, and every array enforces maximum length plus element type checks.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)

1. **Unauthenticated Read**: Anonymous user attempts `get` on `/resumes/res_001`.
2. **Cross-User PII Snooping**: Authenticated user B attempts `get` on `/resumes/res_001` owned by user A.
3. **Blanket List Scraping**: Authenticated user B runs an unfiltered `list` query on `/resumes`.
4. **Identity Spoofing on Create**: User A attempts to `create` a resume with `ownerId: "user_B"`.
5. **Unverified Email Write**: Authenticated user with `email_verified: false` attempts to `create` a resume.
6. **Shadow Field Injection on Create**: User A includes an undocumented ghost field `isAdmin: true` in `create`.
7. **Shadow Update / Privilege Escalation**: User A sends an `update` modifying an undocumented field `plan: "enterprise"`.
8. **Ownership Takeover on Update**: User A attempts to change `ownerId` during `update`.
9. **Immutable Timestamp Tampering**: User A attempts to alter `createdAt` or backdate `updatedAt` to a client-supplied timestamp instead of `request.time`.
10. **Path ID Poisoning**: User A attempts to `create` a document at `/resumes/<200-char-invalid-id-with-spaces>`.
11. **Denial-of-Wallet String/Array Overflow**: User A attempts to write a `summary` of 5000 chars (> 2000 limit) or `skills` array with 50 items (> 30 limit).
12. **Value Poisoning on Allowlisted Key**: User A updates `style.template` to `"malicious_template"` or `style.accentColor` to `"javascript:alert(1)"` (invalid hex pattern).
