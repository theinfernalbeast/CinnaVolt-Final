// Security rules verification cases matching security_spec.md ("Dirty Dozen").
// Intended for execution against the Firebase Emulator Suite (@firebase/rules-unit-testing).

export interface RulesTestCase {
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'ALLOW' | 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: RulesTestCase[] = [
  {
    name: '1. Public visitor cannot get a waitlist entry (PII isolation)',
    operation: 'get',
    path: 'waitlist/entry_001',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Public visitor cannot list waitlist entries (anti-scraping)',
    operation: 'list',
    path: 'waitlist',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Non-admin authenticated user cannot read waitlist entries',
    operation: 'list',
    path: 'waitlist',
    auth: { uid: 'user_123', email: 'other@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. Unverified admin email spoof is rejected',
    operation: 'list',
    path: 'waitlist',
    auth: { uid: 'spoof_1', email: 'theinfernalbeast@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Shadow field injection is rejected on create',
    operation: 'create',
    path: 'waitlist/entry_002',
    auth: null,
    payload: {
      email: 'alex@example.com',
      source: 'hero',
      market: 'USA',
      notifyInbox: 'Moh@cinnavolt.com',
      createdAt: 'REQUEST_TIME',
      isAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Missing required field is rejected on create',
    operation: 'create',
    path: 'waitlist/entry_003',
    auth: null,
    payload: {
      email: 'alex@example.com',
      source: 'hero',
      notifyInbox: 'Moh@cinnavolt.com',
      createdAt: 'REQUEST_TIME',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Client-forged timestamp is rejected on create',
    operation: 'create',
    path: 'waitlist/entry_004',
    auth: null,
    payload: {
      email: 'alex@example.com',
      source: 'hero',
      market: 'USA',
      notifyInbox: 'Moh@cinnavolt.com',
      createdAt: '1999-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. Malformed email fails regex validation',
    operation: 'create',
    path: 'waitlist/entry_005',
    auth: null,
    payload: {
      email: 'invalid-email',
      source: 'hero',
      market: 'USA',
      notifyInbox: 'Moh@cinnavolt.com',
      createdAt: 'REQUEST_TIME',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. Oversized email (>254 chars) fails size bound',
    operation: 'create',
    path: 'waitlist/entry_006',
    auth: null,
    payload: {
      email: `${'a'.repeat(250)}@example.com`,
      source: 'hero',
      market: 'USA',
      notifyInbox: 'Moh@cinnavolt.com',
      createdAt: 'REQUEST_TIME',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Oversized document ID fails isValidId guard',
    operation: 'create',
    path: `waitlist/${'x'.repeat(200)}`,
    auth: null,
    payload: {
      email: 'alex@example.com',
      source: 'hero',
      market: 'USA',
      notifyInbox: 'Moh@cinnavolt.com',
      createdAt: 'REQUEST_TIME',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Disallowed enum value for source or market is rejected',
    operation: 'create',
    path: 'waitlist/entry_007',
    auth: null,
    payload: {
      email: 'alex@example.com',
      source: 'footer-spam',
      market: 'GLOBAL',
      notifyInbox: 'Moh@cinnavolt.com',
      createdAt: 'REQUEST_TIME',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Public update or delete is rejected',
    operation: 'delete',
    path: 'waitlist/entry_001',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
];
