/** IndexedDB-backed storage for learner profiles using Dexie.
 *  Profiles are stored client-side only — no backend.
 *  Each profile has: nickname, avatar, class (B4/B7), and lesson progress.
 *
 *  Usage:
 *   import { useProfileStore } from "@/lib/storage";
 *   const { profiles, setProfile, addProfile } = useProfileStore();
 */

import Dexie, { type Table } from "dexie";

/** Profile record stored in IndexedDB. */
export interface ProfileRecord {
  id: number;
  nickname: string;
  avatar: string; // emoji or URL
  class: "B4" | "B7"; // Basic 4 or Basic 7
  createdAt: Date;
  lastActive: Date;
  /** JSON string of lesson progress: { [lessonKey]: { completed: boolean, xp: number } } */
  progress: string;
}

/** Dexie database class. */
class StudyDB extends Dexie {
  profiles!: Table<ProfileRecord, number>;

  constructor() {
    super("study-portal-db");
    // Version 1: initial schema
    this.version(1).stores({
      profiles: "++id, nickname, class, lastActive, progress",
    });
  }
}

/** Singleton instance (lazy-initialized). */
let dbInstance: StudyDB | null = null;

/** Get (or create) the Dexie database instance. */
function getDB(): StudyDB {
  if (!dbInstance) {
    dbInstance = new StudyDB();
  }
  return dbInstance;
}

/** Save a profile record to IndexedDB. */
export async function saveProfile(profile: Omit<ProfileRecord, "id" | "createdAt" | "lastActive">) {
  const db = getDB();
  const now = new Date();
  const record: ProfileRecord = {
    id: Date.now(), // simple unique id
    createdAt: now,
    lastActive: now,
    ...profile,
    progress: JSON.stringify({}),
  };
  await db.profiles.add(record);
  return record;
}

/** Load all profiles from IndexedDB. */
export async function loadProfiles(): Promise<ProfileRecord[]> {
  const db = getDB();
  return await db.profiles.orderBy("lastActive").reverse().toArray();
}

/** Get a single profile by id. */
export async function getProfile(id: number): Promise<ProfileRecord | undefined> {
  const db = getDB();
  return await db.profiles.get(id);
}

/** Update a profile's lastActive and progress. */
export async function updateProfile(id: number, updates: Partial<ProfileRecord>) {
  const db = getDB();
  await db.profiles.update(id, {
    ...updates,
    lastActive: new Date(),
  });
}

/** Delete a profile by id. */
export async function deleteProfile(id: number) {
  const db = getDB();
  await db.profiles.delete(id);
}

/** Initialize the database and ensure it exists. */
export async function initDB() {
  const db = getDB();
  // await db.version(1).delete(); // Uncomment to reset DB
  await db.open();
  return db;
}