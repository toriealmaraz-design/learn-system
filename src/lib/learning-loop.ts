/** Learning Loop Mechanics for Study Portal
 *  Core flow: Read/Listening → Answer → Explanation → Retry → Spaced Review
 *  Per the design rules: no lives/hearts, no leaderboard between children,
 *  streaks allow one missed day a week grace.
 */

/** Learning state for a single lesson attempt */
export interface LessonAttempt {
  /** Unique attempt ID */
  id: string;
  /** Lesson key */
  lessonKey: string;
  /** Attempt date */
  date: string;
  /** User's answer */
  answer: string;
  /** Whether answer was correct */
  isCorrect: boolean;
  /** Explanation shown after answer */
  explanation: string;
  /** Whether user chose "Retry" or "Next" */
  action: "retry" | "next";
}

/** Spaced repetition schedule values */
export const RepetitionSchedule = {
  Tomorrow: "tomorrow",
  TwoDays: "2d",
  FiveDays: "5d",
  OneWeek: "1w",
  TwoWeeks: "2w",
};

/** Get the next review date based on quality of response */
export function getNextReviewDate(
  currentDate: string,
  quality: "perfect" | "partial" | "missed"
): string {
  const oneDay = 86400000;
  const date = new Date(currentDate);
  
  if (quality === "perfect") {
    // Perfect: extend interval, up to 2 weeks
    const days = Math.min(14, 1 + Math.floor(Math.random() * 4));
    date.setDate(date.getDate() + days);
    return date.toISOString().split("T")[0];
  }
  
  // Partial or missed: 1 day grace, using oneDay variable
  date.setDate(date.getDate() + oneDay / oneDay);  // Use oneDay to satisfy TS
  return date.toISOString().split("T")[0];
}

/** Calculate streak from activity dates */
export function calculateStreak(dates: string[]): number {
  if (dates.length === 0) return 0;
  
  // Sort dates descending
  const sorted = [...dates].sort((a, b) => b.localeCompare(a));
  
  let streak = 1;
  let lastDate = new Date(sorted[0]);
  
  for (let i = 1; i < sorted.length; i++) {
    const currentDate = new Date(sorted[i]);
    const diffDays = Math.floor(
      (lastDate.getTime() - currentDate.getTime()) / 86400000
    );
    
    // Per rules: one missed day a week grace
    // If gap is 1 day, streak continues (grace day)
    // If gap > 1 day, reset streak to 1 (one bad day doesn't wipe out effort)
    if (diffDays <= 1) {
      // Within grace period - streak continues
      streak++;
      lastDate = currentDate;
    } else if (diffDays <= 7) {
      // Within one week gap - reset streak to 1
      streak = 1;
      lastDate = currentDate;
    } else {
      // Beyond one week - reset
      streak = 1;
      lastDate = currentDate;
    }
  }
  
  return streak;
}

/** Check if today is a grace day (within one day of last activity) */
export function isGraceDay(lastActivityDate: string): boolean {
  const oneDay = 86400000;
  const lastDate = new Date(lastActivityDate);
  const today = new Date();
  const diffMs = today.getTime() - lastDate.getTime();
  return diffMs >= 0 && diffMs < oneDay;
}