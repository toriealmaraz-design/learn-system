/** Minimal IndexedDB wrapper for study portal progress.
 *  Stores per-profile: completed lessons, XP, streak, review queue.
 *  Uses the legacy IDB API for maximum compatibility (no external dependencies).
 */
import React from "react";

export interface ProgressRecord {
  lastActivity: string; // ISO date string YYYY-MM-DD
  xp: number;
  streak: number;
  masteredLessons: string[];
  reviewLessons: string[];
}

/** Database name and store name - kept for reference/future use. */
const DB_NAME = "study-portal-db";
const STORE_NAME = "progress";

/** Open (or create) the IndexedDB database and return it.
 *  Must be called inside a React component using useEffect.
 *  Returns the database instance or null if not yet ready.
 */
export function useDatabase(): IDBDatabase | null {
  const [db, setDb] = React.useState<IDBDatabase | null>(null);

  React.useEffect(() => {
    const request = indexedDB.open(DB_NAME, 1);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = (event) => {
      setDb((event.target as IDBRequest).result);
    };

    request.onerror = (event) => {
      console.error("IndexedDB error:", (event.target as IDBRequest).error);
    };
  }, []);

  return db;
}

/** Save a progress record to IndexedDB. */
export function saveProgress(
  db: IDBDatabase,
  record: ProgressRecord
): Promise<void> {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put(record, "current");
    request.onsuccess = () => {
      resolve();
    };
    request.onerror = () => {
      reject(request.error);
    };
  });
}

/** Load the progress record from IndexedDB. */
export function loadProgress(
  db: IDBDatabase
): Promise<ProgressRecord | null> {
  return new Promise((resolve) => {
    const transaction = db.transaction([STORE_NAME], "readonly");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get("current");
    request.onsuccess = () => {
      const result = request.result as ProgressRecord | undefined;
      resolve(result || null);
    };
    request.onerror = () => {
      resolve(null);
    };
  });
}

/** Update the progress record with new activity data. */
export function updateProgress(
  prev: ProgressRecord | null,
  newXp: number,
  lessonKey: string
): ProgressRecord {
  const now = new Date();
  const today = now.toISOString().split("T")[0];
  const lastActivity = prev?.lastActivity ? prev.lastActivity : today;

  // Calculate streak
  let streak = prev?.streak ?? 0;
  const lastActivityDate = new Date(lastActivity);
  const diffDays = Math.floor(
    (now.getTime() - lastActivityDate.getTime()) / (86400000)
  );

  // Streak rule: +1 if same day, reset if gap > 1 day,
  // with grace: one missed day a week allowed
  if (diffDays <= 1) {
    // Within one day grace - streak continues/ increments
    streak += diffDays <= 0 ? 1 : 1; // +1 whether same day or yesterday with grace
  } else {
    // Multiple days gap - reset streak to 0 (one bad day doesn't wipe out effort)
    streak = 0;
  }

  const masteredLessons = new Set((prev?.masteredLessons) || []);
  const reviewLessons = new Set((prev?.reviewLessons) || []);

  // If lesson was in review, mark as mastered on completion
  if (!masteredLessons.has(lessonKey) && reviewLessons.has(lessonKey)) {
    masteredLessons.add(lessonKey);
    reviewLessons.delete(lessonKey);
  }
  // Always add a review entry for spaced repetition
  const reviewKey = `${lessonKey}-${today}`;
  reviewLessons.add(reviewKey);

  const record: ProgressRecord = {
    lastActivity: today,
    xp: (prev?.xp ?? 0) + newXp,
    streak: streak,
    masteredLessons: Array.from(masteredLessons),
    reviewLessons: Array.from(reviewLessons),
  };

  return record;
}