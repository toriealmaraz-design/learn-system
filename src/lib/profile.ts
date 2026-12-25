/** Two profiles: Malvin (JHS 1) and Mordecai (Class 4). */
export type ProfileKey = "malvin" | "mordecai";

/** Minimal profile data — no real names, no birth dates. */
export type Profile = {
  key: ProfileKey;
  name: string; // class label only
  class: string; // "Basic 7" or "Basic 4"
  icon: string;
};

/** Storage key for the active profile. */
export const PROFILE_KEY = "study-portal-active-profile";

export const PROFILES: Record<ProfileKey, Profile> = {
  malvin: {
    key: "malvin",
    name: "Malvin",
    class: "Basic 7 (JHS 1)",
    icon: "🧑‍🏫",
  },
  mordecai: {
    key: "mordecai",
    name: "Mordecai",
    class: "Basic 4",
    icon: "🧒",
  },
};

/** Check if a profile key has been explicitly set in localStorage.
 *  Returns the key if set, or null if no profile has been chosen yet.
 */
export function useActiveProfileKey(): ProfileKey | null {
  if (typeof window === "undefined") return null;
  const key = localStorage.getItem(PROFILE_KEY);
  return key ? (key as ProfileKey) : null;
}

/** Persist the profile key to localStorage. */
export function setActiveProfileKey(key: ProfileKey) {
  if (typeof window !== "undefined") {
    localStorage.setItem(PROFILE_KEY, key);
  }
}

/** Get the current Profile object — must be used inside a React component. */
export function useGetProfile(): Profile | undefined {
  const key = useActiveProfileKey();
  return key ? PROFILES[key] : undefined;
}

/** Switch the active profile and persist it. */
export function useSwitchProfile(key: ProfileKey) {
  setActiveProfileKey(key);
}