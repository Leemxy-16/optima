/**
 * Unique public Optima IDs: OPT-XXXXXX.
 *
 * Every account gets one short, readable ID in addition to its Firebase
 * uid. The ID is claimed once, in a transaction that writes both the
 * registry document `optimaIds/{OPT-XXXXXX}` ({ uid }) and
 * `users/{uid}.optimaId`. Because the registry document id IS the Optima
 * ID, two users can never hold the same one: the second claim finds the
 * registry document taken and retries with a fresh candidate.
 * firestore.rules mirror this — a profile's optimaId can only move from
 * empty to an ID whose registry document (after the same transaction)
 * names the caller, and it can never change afterwards.
 */
import { db, doc, runTransaction } from './firebase';

// No I, O, 0 or 1: students read these IDs aloud and type them on phones.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const OPTIMA_ID_PATTERN = /^OPT-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/;

export function isOptimaId(value: unknown): value is string {
  return typeof value === 'string' && OPTIMA_ID_PATTERN.test(value);
}

function generateCandidate(): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let suffix = '';
  for (const b of bytes) suffix += ALPHABET[b % ALPHABET.length];
  return `OPT-${suffix}`;
}

class IdTaken extends Error {}

/**
 * Return the user's Optima ID, claiming one first if they do not have
 * one yet (new accounts, and existing accounts from before IDs existed).
 * Returns null when the profile document does not exist yet.
 */
export async function ensureOptimaId(uid: string): Promise<string | null> {
  if (!uid || uid === 'guest') return null;
  const userRef = doc(db, 'users', uid);

  for (let attempt = 0; attempt < 8; attempt++) {
    try {
      return await runTransaction(db, async (tx) => {
        const userSnap = await tx.get(userRef);
        if (!userSnap.exists()) return null;

        const existing = userSnap.data().optimaId;
        if (isOptimaId(existing)) {
          // Backfill the registry for an ID set by hand in the console.
          const regRef = doc(db, 'optimaIds', existing);
          const regSnap = await tx.get(regRef);
          if (!regSnap.exists()) {
            tx.set(regRef, { uid, createdAtMs: Date.now() });
          }
          return existing;
        }

        const candidate = generateCandidate();
        const regRef = doc(db, 'optimaIds', candidate);
        const regSnap = await tx.get(regRef);
        if (regSnap.exists()) throw new IdTaken(candidate);
        tx.set(regRef, { uid, createdAtMs: Date.now() });
        tx.update(userRef, { optimaId: candidate });
        return candidate;
      });
    } catch (err) {
      if (err instanceof IdTaken) continue; // collision: draw again
      throw err;
    }
  }
  throw new Error('Could not claim a unique Optima ID. Please try again.');
}
