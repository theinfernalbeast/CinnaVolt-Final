import { STORAGE_KEY } from '../constants/launch';

// Synchronized verbatim with firebase-blueprint.json WaitlistEntry constraints
export const EMAIL_MIN_LENGTH = 5;
export const EMAIL_MAX_LENGTH = 254;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type WaitlistSource = 'hero' | 'waitlist-band';

export function validateEmail(raw: string): {
  valid: boolean;
  email: string;
  error?: string;
} {
  const email = raw.trim().toLowerCase();
  if (!email) {
    return { valid: false, email, error: 'Please enter your email address.' };
  }
  if (email.length < EMAIL_MIN_LENGTH || email.length > EMAIL_MAX_LENGTH) {
    return {
      valid: false,
      email,
      error: `Email must be between ${EMAIL_MIN_LENGTH} and ${EMAIL_MAX_LENGTH} characters.`,
    };
  }
  if (!EMAIL_PATTERN.test(email)) {
    return {
      valid: false,
      email,
      error: 'Enter a valid email address (for example, alex@domain.com).',
    };
  }
  return { valid: true, email };
}

export function getSavedWaitlistEmail(): string | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    const result = validateEmail(stored);
    return result.valid ? result.email : null;
  } catch {
    return null;
  }
}

export function saveWaitlistEmail(email: string): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, email);
  } catch {
    // Ignore storage quota / privacy restrictions
  }
}

export function clearWaitlistEmail(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage restrictions
  }
}

/**
 * Persists a validated early-access waitlist signup to Firestore (`/waitlist`)
 * and stores Moh@cinnavolt.com notification metadata.
 */
export async function saveWaitlistToFirestore(
  email: string,
  source: WaitlistSource
): Promise<void> {
  const [{ addDoc, collection, serverTimestamp }, { db, OperationType, handleFirestoreError }] =
    await Promise.all([import('firebase/firestore'), import('./firebase')]);

  const path = 'waitlist';
  try {
    await addDoc(collection(db, path), {
      email,
      source,
      market: 'USA',
      notifyInbox: 'Moh@cinnavolt.com',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/**
 * Fires a non-blocking Netlify Forms POST when deployed on Netlify.
 * Configured to route submissions to Moh@cinnavolt.com.
 */
export function submitToNetlifyForm(email: string): void {
  try {
    const body = new URLSearchParams({
      'form-name': 'early-access',
      'bot-field': '',
      email,
      recipient: 'Moh@cinnavolt.com',
    }).toString();

    void fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    }).catch(() => {
      // Ignore network errors outside Netlify runtime
    });
  } catch {
    // Ignore unexpected encoding errors
  }
}
