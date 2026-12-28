/**
 * Password hashing for the Edge runtime (WebCrypto only, no native deps).
 *
 * OWASP Password Storage Cheat Sheet (checked Dec 2026):
 * Argon2id (m=19456, t=2, p=1) is preferred; where it is unavailable,
 * PBKDF2-HMAC-SHA256 with 600,000 iterations is the recommended FIPS-compatible option.
 * Each hash gets a unique 16-byte random salt, and an optional server-side pepper
 * (PASSWORD_PEPPER) adds defence in depth if the database alone is exposed.
 */
import { getPasswordPepper, getPepperVersion } from './env'

export const PBKDF2_ITERATIONS = 600_000
const KEY_BITS = 256
const SALT_BYTES = 16

function toBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(value: string): Uint8Array {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (value.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
  return bytes
}

function randomBytes(count: number): Uint8Array {
  const bytes = new Uint8Array(count)
  crypto.getRandomValues(bytes)
  return bytes
}

async function deriveHash(password: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> {
  const pepper = getPasswordPepper()
  const material = pepper ? `${password}\u0000${pepper}` : password
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(material),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: salt as BufferSource, iterations },
    key,
    KEY_BITS,
  )
  return new Uint8Array(bits)
}

/** Encoded as pbkdf2-sha256$<iterations>$<salt>$<hash>$<pepperVersion> */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_BYTES)
  const derived = await deriveHash(password, salt, PBKDF2_ITERATIONS)
  return `pbkdf2-sha256$${PBKDF2_ITERATIONS}$${toBase64Url(salt)}$${toBase64Url(derived)}$${getPepperVersion()}`
}

/** Constant-time verification; returns false for malformed hashes. */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split('$')
  if (parts.length !== 5 || parts[0] !== 'pbkdf2-sha256') return false
  const iterations = Number(parts[1])
  if (!Number.isInteger(iterations) || iterations < 100_000) return false
  const salt = fromBase64Url(parts[2])
  const expected = fromBase64Url(parts[3])
  if (salt.length < 8 || expected.length !== KEY_BITS / 8) return false

  const actual = await deriveHash(password, salt, iterations)
  let difference = 0
  for (let i = 0; i < expected.length; i += 1) difference |= expected[i] ^ actual[i]
  return difference === 0
}

/** 256-bit CSPRNG session token (OWASP ASVS 11.5.1: >=128 bits). */
export function newSessionToken(): string {
  return toBase64Url(randomBytes(32))
}

/** SHA-256 hex digest, used so the database never stores raw session tokens. */
export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // no 0/O/1/I

/** One-time recovery codes, e.g. "K7M2Q-P9X4T". */
export function newRecoveryCode(): string {
  const pick = () => CODE_ALPHABET[crypto.getRandomValues(new Uint8Array(1))[0] % CODE_ALPHABET.length]
  return `${Array.from({ length: 5 }, pick).join('')}-${Array.from({ length: 5 }, pick).join('')}`
}

export function constantTimeEqual(a: string, b: string): boolean {
  const left = new TextEncoder().encode(a)
  const right = new TextEncoder().encode(b)
  if (left.length !== right.length) return false
  let diff = 0
  for (let i = 0; i < left.length; i += 1) diff |= left[i] ^ right[i]
  return diff === 0
}
