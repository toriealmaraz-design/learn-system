/** Leitner Box Spaced Repetition System.
 *  Questions move between boxes based on recall quality.
 *  Box 1: review tomorrow, Box 2: 3 days, Box 3: 7 days, Box 4: 14 days.
 *  Correct moves up a box; wrong sends back to Box 1.
 */

export type ReviewBox = 1 | 2 | 3 | 4;

/** Initial box for a new question (missed question) */
export function getInitialBox(): ReviewBox {
  return 1;
}

/** Get review interval in days for a given box */
export function getReviewDays(box: ReviewBox): number {
  const intervals = [1, 3, 7, 14];
  return intervals[box - 1];
}

/** Get the next review date from current date and box */
export function getNextReviewDate(currentDate: string, box: ReviewBox): string {
  const days = getReviewDays(box);
  const date = new Date(currentDate);
  date.setDate(date.getDate() + days);
  return date.toISOString().split("T")[0];
}

/** Determine the next box based on answer correctness */
export function nextBox(currentBox: ReviewBox, correct: boolean): ReviewBox {
  if (correct) {
    // Move up one box, max 4
    if (currentBox < 4) {
      return currentBox + 1 as ReviewBox;
    }
    return currentBox; // Already at box 4, stays
  } else {
    // Wrong answer: send back to box 1
    return 1;
  }
}

/** Check if a question is due for review today or earlier */
export function isDueForReview(reviewDate: string): boolean {
  if (!reviewDate) return false;
  const review = new Date(reviewDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Start of today
  return review <= today;
}

/** Format box as friendly text */
export function boxToText(box: ReviewBox): string {
  return `Box ${box}`;
}