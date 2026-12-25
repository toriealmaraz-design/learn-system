/** Vitest tests for Learning Loop Mechanics. */

import { describe, it, expect, beforeEach } from "vitest";
import {
  calculateStreak,
  isGraceDay,
  getNextReviewDate,
  RepetitionSchedule,
} from "../../lib/learning-loop";

const ONE_DAY = 86400000;

const today = new Date().toISOString().split("T")[0];
const yesterday = new Date(Date.now() - ONE_DAY).toISOString().split("T")[0];
const twoDaysAgo = new Date(Date.now() - 2 * ONE_DAY).toISOString().split("T")[0];
const eightDaysAgo = new Date(Date.now() - 8 * ONE_DAY).toISOString().split("T")[0];

describe("Learning Loop - calculateStreak", () => {
  it("returns 0 for no dates", () => {
    expect(calculateStreak([])).toBe(0);
  });

  it("returns 1 for single date", () => {
    expect(calculateStreak([today])).toBe(1);
  });

  it("continues streak with 1-day gap (grace day)", () => {
    expect(calculateStreak([yesterday, today])).toBe(2);
  });

  it("resets streak after >1 day gap", () => {
    expect(calculateStreak([twoDaysAgo, yesterday])).toBe(1);
  });

  it("resets streak after >7 day gap", () => {
    expect(calculateStreak([eightDaysAgo])).toBe(1);
  });
});

describe("Learning Loop - isGraceDay", () => {
  it("returns true within one day of last activity", () => {
    const recentYesterday = new Date(Date.now() - ONE_DAY / 2).toISOString().split("T")[0];
    expect(isGraceDay(recentYesterday)).toBe(true);
  });

  it("returns false after one day has passed", () => {
    expect(isGraceDay(twoDaysAgo)).toBe(false);
  });
});

describe("Learning Loop - getNextReviewDate", () => {
  it("returns correct date for perfect quality", () => {
    const result = getNextReviewDate(today, "perfect");
    const resultDate = new Date(result);
    const todayDate = new Date(today);
    const diffDays = Math.ceil(
      (resultDate.getTime() - todayDate.getTime()) / ONE_DAY
    );
    expect(diffDays).toBeGreaterThanOrEqual(1);
    expect(diffDays).toBeLessThanOrEqual(14);
  });

  it("returns correct date for partial quality", () => {
    const result = getNextReviewDate(today, "partial");
    expect(result).toBe((new Date(new Date(today).getTime() + ONE_DAY))
      .toISOString()
      .split("T")[0]);
  });
});

describe("Learning Loop - RepetitionSchedule", () => {
  it("has schedule values defined", () => {
    expect(RepetitionSchedule.Tomorrow).toBe("tomorrow");
    expect(RepetitionSchedule.TwoDays).toBe("2d");
    expect(RepetitionSchedule.FiveDays).toBe("5d");
    expect(RepetitionSchedule.OneWeek).toBe("1w");
    expect(RepetitionSchedule.TwoWeeks).toBe("2w");
  });
});