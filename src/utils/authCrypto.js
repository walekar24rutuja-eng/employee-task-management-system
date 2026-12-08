/**
 * Frontend-only demonstration hashing utilities using the browser Web Crypto API.
 *
 * IMPORTANT SECURITY LIMITATION:
 * Client-side SHA-256 hashing without server-side per-user random salts and slow
 * key-derivation functions (e.g., Argon2id, bcrypt, PBKDF2) is strictly for
 * frontend demo purposes and MUST NOT be used for production authentication.
 */

export async function hashPassword(plainPassword) {
  if (!window.crypto?.subtle) {
    throw new Error('Web Crypto API is unavailable in this browser context.');
  }

  const encoder = new TextEncoder();
  const data = encoder.encode(plainPassword);
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function createInitials(fullName) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
