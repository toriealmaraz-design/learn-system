/** Vitest tests for Leitner Box Spaced Repetition System. */

import { describe, it, expect } from "vitest";
import {
  getInitialBox,
  getReviewDays,
  getNextReviewDate,
  nextBox,
  isDueForReview,
} from "../../lib/leitterner";

describe("Leitner Box - getInitialBox", () => {
  it("returns 1 as initial box", () => {
    expect(getInitialBox()).toBe(1);
  });
});

describe("Leitner Box - getReviewDays", () => {
  it("returns 1 day for Box 1", () => {
    expect(getReviewDays(1)).toBe(1);
  });

  it("returns 3 days for Box 2", () => {
    expect(getReviewDays(2)).toBe(3);
  });

  it("returns 7 days for Box 3", () => {
    expect(getReviewDays(3)).toBe(7);
  });

  it("returns 14 days for Box 4", () => {
    expect(getReviewDays(4)).toBe(14);
  });
});

describe("Leitner Box - getNextReviewDate", () => {
  const today = new Date("2026-12-25").toISOString().split("T")[0];

  it("returns tomorrow's date for Box 1", () => {
    const result = getNextReviewDate(today, 1);
    expect(result).toBe("2026-12-26");
  });

  it("returns 3 days later for Box 2", () => {
    const result = getNextReviewDate(today, 2);
    expect(result).toBe("2026-12-28");
  });

  it("returns 7 days later for Box 3", () => {
    const result = getNextReviewDate(today, 3);
    expect(result).toBe("2027-01-01");
  });

  it("returns 14 days later for Box 4", () => {
    const result = getNextReviewDate(today, 4);
    expect(result).toBe("2027-01-08");
  });
});

describe("Leitner Box - nextBox", () => {
  it("moves up one box when correct, max 4", () => {
    expect(nextBox(1, true)).toBe(2);
    expect(nextBox(3, true)).toBe(4);
    expect(nextBox(4, true)).toBe(4); // Already at max
  });

  it("sends back to Box 1 when wrong", () => {
    expect(nextBox(2, false)).toBe(1);
    expect(nextBox(4, false)).toBe(1);
  });
});

describe("Leitner Box - isDueForReview", () => {
  it("returns true for past review date", () => {
    expect(isDueForReview("2026-12-20")).toBe(true);
  });

  it("returns false for future review date", () => {
    expect(isDueForReview("2027-01-10")).toBe(false);
  });
});