#!/usr/bin/env node
/**
 * Server-only admin creation (no browser route).
 * Usage:
 *   DATABASE_URL="..." ADMIN_EMAIL="admin@example.com" ADMIN_PASSWORD="..." node scripts/create-admin.mjs
 * Optional: ADMIN_PASSWORD can be omitted to read from stdin prompt (non-echo not guaranteed).
 * Never prints secrets.
 */
import { neon } from '@neondatabase/serverless'
import crypto from 'node:crypto'

const PBKDF2_ITERATIONS = 600_000
const KEY_BITS = 256
const SALT_BYTES = 16

function b64url(buf) { return Buffer.from(buf).toString('base64url') }
function randomBytes(n) { return crypto.randomBytes(n) }
function normalizeEmail(v) { return v.trim().toLowerCase() }

function validatePassword(password) {
  if (password.length < 10 || password.length > 72) return 'Password must be 10-72 characters.'
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) return 'Password must include a letter and a number.'
  return null
}

/** Must match the format verified by server/password.ts (verifyPassword). */
async function hashPassword(password) {
  const salt = randomBytes(SALT_BYTES)
  const pepper = process.env.PASSWORD_PEPPER || ''
  const material = pepper ? `${password}\u0000${pepper}` : password
  const key = await new Promise((resolve, reject) => {
    crypto.pbkdf2(material, salt, PBKDF2_ITERATIONS, KEY_BITS / 8, 'sha256', (e, k) => e ? reject(e) : resolve(k))
  })
  const pepperVersion = process.env.PEPPER_VERSION || 'v1'
  return `pbkdf2-sha256$${PBKDF2_ITERATIONS}$${b64url(salt)}$${b64url(key)}$${pepperVersion}`
}

const databaseUrl = process.env.DATABASE_URL
const email = normalizeEmail(process.env.ADMIN_EMAIL || '')
const password = process.env.ADMIN_PASSWORD || ''

if (!databaseUrl) { console.error('DATABASE_URL is required.'); process.exit(1) }
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { console.error('Valid ADMIN_EMAIL is required.'); process.exit(1) }
const pwError = validatePassword(password)
if (pwError) { console.error(pwError); process.exit(1) }

const sql = neon(databaseUrl)
const existing = await sql`select id, email, role, created_at from parent_accounts order by created_at asc`
if (existing.length > 0) {
  console.error('Admin account already exists. No account created.')
  console.error('Existing accounts (review before deciding):')
  for (const row of existing) console.error(`- ${row.id} ${row.email} role=${row.role ?? 'unknown'} created=${row.created_at}`)
  process.exit(2)
}

const passwordHash = await hashPassword(password)
const id = `par_${randomBytes(12).toString('hex')}`
await sql`
  insert into parent_accounts (id, email, password_hash, role, consent_at, updated_at)
  values (${id}, ${email}, ${passwordHash}, 'admin', ${new Date().toISOString()}, now())
`
console.log(`Admin account created for ${email} (id ${id}).`)
