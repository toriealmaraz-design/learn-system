/** Vitest tests for Exercise Engine marking logic.
 *  Covers all 5 exercise types: multiple_choice, true_false, fill_in_blank, match_pairs, put_in_order
 */

import { describe, it, expect, beforeEach } from "vitest";
import {
  markExerciseAnswer,
  getExerciseType,
  recordAttempt,
  getHint,
  markHintGiven,
  markWorkedAnswerShown,
  incrementTries,
} from "../../lib/exercise-engine";

const multipleChoiceExercise = {
  type: "multiple_choice",
  options: ["A", "B", "C", "D"],
  correctIndex: 2,
};

const trueFalseExercise = {
  type: "true_false",
  correctAnswer: "true",
};

const fillInBlankExercise = {
  type: "fill_in_blank",
  correctAnswer: "water",
};

const matchPairsExercise = {
  type: "match_pairs",
  correctAnswer: "cat||animal",
};

const putInOrderExercise = {
  type: "put_in_order",
  correctAnswer: "first,second,third",
};

describe("Exercise Engine - markExerciseAnswer", () => {
  describe("multiple_choice", () => {
    it("returns correct when selected index matches correctIndex", () => {
      const result = markExerciseAnswer(
        multipleChoiceExercise,
        "C",
        0
      );
      expect(result.correct).toBe(true);
      expect(result.feedback).toBe("Correct well done!");
    });

    it("returns incorrect when selected index does not match", () => {
      const result = markExerciseAnswer(
        multipleChoiceExercise,
        "A",
        0
      );
      expect(result.correct).toBe(false);
      expect(result.feedback).toBe(
        "Not quite. The correct answer is C"
      );
      expect(result.hint).toBe(
        "Try selecting the option that best completes the statement."
      );
    });
  });

  describe("true_false", () => {
    it("returns correct for true", () => {
      const result = markExerciseAnswer(
        { ...trueFalseExercise, userAnswer: "true" },
        "true",
        0
      );
      expect(result.correct).toBe(true);
      expect(result.feedback).toBe("Correct! Great job.");
    });

    it("returns incorrect for false", () => {
      const result = markExerciseAnswer(
        { ...trueFalseExercise, userAnswer: "false" },
        "false",
        0
      );
      expect(result.correct).toBe(false);
      expect(result.feedback).toBe(
        "Not quite. The correct answer is true."
      );
      expect(result.hint).toBe(
        "Think about whether the statement is true or false."
      );
    });
  });

  describe("fill_in_blank", () => {
    it("returns correct for matching answer", () => {
      const result = markExerciseAnswer(
        { ...fillInBlankExercise, userAnswer: "water" },
        "water",
        0
      );
      expect(result.correct).toBe(true);
      expect(result.feedback).toBe("Correct! Well done.");
    });

    it("returns incorrect for non-matching answer", () => {
      const result = markExerciseAnswer(
        { ...fillInBlankExercise, userAnswer: "fire" },
        "fire",
        0
      );
      expect(result.correct).toBe(false);
      expect(result.feedback).toBe(
        "Not quite. The expected answer is water."
      );
      expect(result.hint).toBe(
        "Check your spelling or wording."
      );
    });
  });

  describe("match_pairs", () => {
    it("returns correct for matching pairs", () => {
      const result = markExerciseAnswer(
        { ...matchPairsExercise, userAnswer: "cat||animal" },
        "cat||animal",
        0
      );
      expect(result.correct).toBe(true);
      expect(result.feedback).toBe("Correct! Excellent matching.");
    });

    it("returns incorrect for non-matching pairs", () => {
      const result = markExerciseAnswer(
        { ...matchPairsExercise, userAnswer: "dog||animal" },
        "dog||animal",
        0
      );
      expect(result.correct).toBe(false);
      expect(result.feedback).toBe(
        "Not quite. The correct pairs are: cat || animal"
      );
      expect(result.hint).toBe(
        "Try matching the items that go together logically."
      );
    });
  });

  describe("put_in_order", () => {
    it("returns correct for correct order", () => {
      const result = markExerciseAnswer(
        { ...putInOrderExercise, userAnswer: "first,second,third" },
        "first,second,third",
        0
      );
      expect(result.correct).toBe(true);
      expect(result.feedback).toBe("Correct! Perfect ordering.");
    });

    it("returns incorrect for wrong order", () => {
      const result = markExerciseAnswer(
        { ...putInOrderExercise, userAnswer: "third,second,first" },
        "third,second,first",
        0
      );
      expect(result.correct).toBe(false);
      expect(result.feedback).toBe(
        "Not quite. The correct order is: first,second,third"
      );
    });
  });
});

describe("Exercise Engine - getExerciseType", () => {
  it("identifies multiple_choice", () => {
    expect(getExerciseType({ type: "multiple_choice" })).toBe(
      "multiple_choice"
    );
  });

  it("identifies true_false", () => {
    expect(getExerciseType({ type: "true_false" })).toBe("true_false");
  });

  it("identifies fill_in_blank", () => {
    expect(getExerciseType({ type: "fill_in_blank" })).toBe(
      "fill_in_blank"
    );
  });

  it("identifies match_pairs", () => {
    expect(getExerciseType({ type: "match_pairs" })).toBe("match_pairs");
  });

  it("identifies put_in_order", () => {
    expect(getExerciseType({ type: "put_in_order" })).toBe("put_in_order");
  });

  it("defaults to multiple_choice for unknown type", () => {
    expect(getExerciseType({ type: "unknown" })).toBe("multiple_choice");
  });
});

describe("Exercise Engine - getHint", () => {
  const mcExercise = { type: "multiple_choice" };
  const tfExercise = { type: "true_false", correctAnswer: "true" };
  const fibExercise = { type: "fill_in_blank", correctAnswer: "water" };
  const mpExercise = { type: "match_pairs", correctAnswer: "cat||animal" };
  const poExercise = { type: "put_in_order", correctAnswer: "first,second,third" };

  it("gives hint for multiple_choice", () => {
    const result = getHint(mcExercise, { hintGiven: false });
    expect(result).toBe(
      "Hint: Look at all the options carefully. One of them is correct."
    );
  });

  it("gives hint for true_false", () => {
    const result = getHint(tfExercise, { hintGiven: false });
    expect(result).toBe(
      "Hint: Read the statement carefully. Is it stating a fact that can be proven true or false?"
    );
  });

  it("gives hint for fill_in_blank", () => {
    const result = getHint(fibExercise, { hintGiven: false });
    expect(result).toBe(
      "Hint: Check your spelling and make sure your answer matches the expected word exactly."
    );
  });

  it("gives hint for match_pairs", () => {
    const result = getHint(mpExercise, { hintGiven: false });
    expect(result).toBe(
      "Hint: Try to find the logical connection between the two items. What do they have in common?"
    );
  });

  it("gives hint for put_in_order", () => {
    const result = getHint(poExercise, { hintGiven: false });
    expect(result).toBe(
      "Hint: Consider the logical sequence or timeline of these items. What comes first, second, third?"
    );
  });

  it("returns null after hint given", () => {
    const result = getHint(mcExercise, { hintGiven: true });
    expect(result).toBeNull();
  });
});

describe("Exercise Engine - recordAttempt", () => {
  it("creates attempt with correct structure", () => {
    const attempt = recordAttempt(
      "malvin",
      "s1",
      "multiple_choice",
      "C",
      true,
      1000
    );

    expect(attempt).toHaveProperty("id");
    expect(attempt).toHaveProperty("lessonKey", "malvin");
    expect(attempt).toHaveProperty("sectionId", "s1");
    expect(attempt).toHaveProperty("type", "multiple_choice");
    expect(attempt).toHaveProperty("answer", "C");
    expect(attempt).toHaveProperty("correct", true);
    expect(attempt).toHaveProperty("tries", 1);
    expect(attempt).toHaveProperty("timeMs", 1000);
    expect(attempt).toHaveProperty("hintGiven", false);
    expect(attempt).toHaveProperty("workedAnswerShown", false);
  });
});

describe("Exercise Engine - incrementTries", () => {
  it("increments tries count", () => {
    const attempt = recordAttempt(
      "malvin",
      "s1",
      "multiple_choice",
      "C",
      true,
      1000
    );
    const incremented = incrementTries(attempt);

    expect(incremented.tries).toBe(2);
  });
});

describe("Exercise Engine - markHintGiven", () => {
  it("marks hint as given", () => {
    const attempt = recordAttempt(
      "malvin",
      "s1",
      "multiple_choice",
      "C",
      true,
      1000
    );
    const marked = markHintGiven(attempt);

    expect(marked.hintGiven).toBe(true);
  });
});

describe("Exercise Engine - markWorkedAnswerShown", () => {
  it("marks worked answer as shown", () => {
    const attempt = recordAttempt(
      "malvin",
      "s1",
      "multiple_choice",
      "C",
      true,
      1000
    );
    const marked = markWorkedAnswerShown(attempt);

    expect(marked.workedAnswerShown).toBe(true);
  });
});