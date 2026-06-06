# Security Specification - EtherChat

## Data Invariants
1. A user can only write their own profile (`/users/{uid}`).
2. A chat can only be read by users who are listed in `participantIds`.
3. A message can only be created by a participant of the chat.
4. Messages are immutable once sent (for history integrity).
5. Chat `participantIds` must be a list of strings with a maximum size (e.g., 500 for groups).
6. Timestamps (`createdAt`, `timestamp`) must match `request.time`.

## The Dirty Dozen Payloads (Attempted Violations)
1. **Identity Spoofing**: User A trying to update User B's display name.
2. **Chat Peeking**: User C (not in chat) trying to read messages in `/chats/chat123/messages`.
3. **Ghost Participant**: Creating a chat where `participantIds` doesn't include the creator.
4. **Time Travel**: Sending a message with a `timestamp` from 2010.
5. **Orphaned Message**: Sending a message to a chat that doesn't exist.
6. **Chat Hijack**: User A trying to remove User B from a DM chat they don't own.
7. **Size Bomb**: Sending a message with 2MB of text.
8. **Field Injection**: Adding `isAdmin: true` to a user profile.
9. **Message Update**: User A trying to edit a message they already sent (if immutability is enforced).
10. **Global Read**: Attempting to list all users in the system without filtering.
11. **Chat Forgery**: Creating a chat with 10,000 participants (unbounded list attack).
12. **Status Poisoning**: Setting another user's status to "offline".

## Test Runner (firestore.rules.test.ts placeholder)
We will verify that these payloads return `PERMISSION_DENIED`.
