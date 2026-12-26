#!/usr/bin/env node
/** Read-only account listing for admin decision. Never prints passwords/secrets. */
import { neon } from '@neondatabase/serverless'
const databaseUrl = process.env.DATABASE_URL
if (!databaseUrl) { console.error('DATABASE_URL is required.'); process.exit(1) }
const sql = neon(databaseUrl)
const rows = await sql`select id, email, role, created_at, last_login_at from parent_accounts order by created_at asc`
console.log(JSON.stringify(rows, null, 2))
