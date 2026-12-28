/**
 * A short PIN keeps young children out of the parent area on a shared device.
 * It is stored as a salted hash in IndexedDB, but this is casual protection only:
 * anyone who can use the browser's developer tools can get around it. The parent
 * area says so plainly.
 */

function toHex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

function fallbackHash(input: string): string {
  let first = 0x811c9dc5
  let second = 0x1000193
  for (let index = 0; index < input.length; index += 1) {
    first = Math.imul(first ^ input.charCodeAt(index), 0x01000193) >>> 0
    second = Math.imul(second + input.charCodeAt(index) + index, 0x85ebca6b) >>> 0
  }
  return `${first.toString(16).padStart(8, '0')}${second.toString(16).padStart(8, '0')}`
}

export async function hashPin(pin: string, salt: string): Promise<string> {
  const input = `${salt}:${pin}`
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const bytes = new TextEncoder().encode(input)
    const digest = await crypto.subtle.digest('SHA-256', bytes)
    return toHex(digest)
  }
  return fallbackHash(input)
}

export function createSalt(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `salt-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function isValidPin(pin: string): boolean {
  return /^\d{4}$/.test(pin)
}

export async function verifyPin(pin: string, salt: string, hash: string): Promise<boolean> {
  const candidate = await hashPin(pin, salt)
  return candidate === hash
}
