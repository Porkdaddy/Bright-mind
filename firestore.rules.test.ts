/**
 * Hardened Firestore Security Rules Test Suite
 * Verifies all "Dirty Dozen" adversarial payloads return PERMISSION_DENIED.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  collection: string;
  operation: 'create' | 'update' | 'get' | 'list' | 'delete';
  expectedResult: 'PERMISSION_DENIED';
  payload?: Record<string, unknown>;
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Shadow Field Injection on UserProfile',
    collection: '/users/user_1',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payload: { ownerId: 'user_1', isVerifiedAdmin: true },
  },
  {
    id: 2,
    name: 'Identity Spoofing on UserProfile',
    collection: '/users/user_1',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payload: { ownerId: 'other_user' },
  },
  {
    id: 3,
    name: 'Unverified Email Write Attempt',
    collection: '/users/user_1',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Out-of-Bounds Difficulty Level (99)',
    collection: '/users/user_1',
    operation: 'update',
    expectedResult: 'PERMISSION_DENIED',
    payload: { difficultyLevel: 99 },
  },
  {
    id: 5,
    name: 'String Overflow Resource Exhaustion (displayName > 80 chars)',
    collection: '/users/user_1',
    operation: 'update',
    expectedResult: 'PERMISSION_DENIED',
    payload: { displayName: 'A'.repeat(200) },
  },
  {
    id: 6,
    name: 'Immutable ownerId Tampering on Update',
    collection: '/users/user_1',
    operation: 'update',
    expectedResult: 'PERMISSION_DENIED',
    payload: { ownerId: 'hijacked_uid' },
  },
  {
    id: 7,
    name: 'Client-Forged Timestamp on MemorySession Create',
    collection: '/sessions/sess_1',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
  },
  {
    id: 8,
    name: 'Orphaned MemorySession Without Parent UserProfile',
    collection: '/sessions/sess_1',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Unauthorized Cross-User UserProfile Read',
    collection: '/users/victim_1',
    operation: 'get',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Blanket Unfiltered List Query on Sessions',
    collection: '/sessions',
    operation: 'list',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Forged CaregiverNote Targeting Non-Existent Share Code',
    collection: '/careNotes/note_1',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payload: { shareCode: 'INVALID99' },
  },
  {
    id: 12,
    name: 'Value Poisoning on CareShareSnapshot Update',
    collection: '/careShares/BM-123456',
    operation: 'update',
    expectedResult: 'PERMISSION_DENIED',
    payload: { shortTermScore: -50 },
  },
];
