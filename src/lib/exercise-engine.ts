/** Exercise Engine for Study Portal.
 *  Reusable engine for all exercise types in the curriculum schema.
 *  Provides instant feedback, hints, retry logic, and attempt recording.
 */

export interface ExerciseAttempt {
  /** Unique attempt ID */
  id: string;
  /** Lesson key */
  lessonKey: string;
  /** Section ID */
  sectionId: string;
  /** Exercise type */
  type: string;
  /** User's answer */
  answer: string;
  /** Whether correct */
  correct: boolean;
  /** Number of tries */
  tries: number;
  /** Time spent (ms) */
  timeMs: number;
  /** Hint given? */
  hintGiven: boolean;
  /** Worked answer shown? */
  workedAnswerShown: boolean;
}

/** Exercise schema types from the curriculum */
export type ExerciseType =
  | "multiple_choice"
  | "true_false"
  | "fill_in_blank"
  | "match_pairs"
  | "put_in_order";

/** Get exercise type from schema */
export function getExerciseType(exercise: any): string {
  const t = exercise.type;
  if (t === "multiple_choice") return "multiple_choice";
  if (t === "true_false") return "true_false";
  if (t === "fill_in_blank") return "fill_in_blank";
  if (t === "match_pairs") return "match_pairs";
  if (t === "put_in_order") return "put_in_order";
  return "multiple_choice";
}

/** Mark exercise answer with feedback */
export function markExerciseAnswer(
  exercise: any,
  userAnswer: string,
  previousTries: number = 0
): {
  correct: boolean;
  feedback: string;
  hint: string | null;
  workedAnswer: string;
  newTries: number;
} {
  const type = getExerciseType(exercise);
  const correctAnswer = exercise.correctAnswer || exercise.answer;

  let correct = false;
  let feedback = "";
  let hint: string | null = null;
  let workedAnswer = correctAnswer;
  let tries = previousTries + 1;

  switch (getExerciseType(exercise)) {
    case "multiple_choice": {
      const options = exercise.options ?? [];
      const correctIndex = exercise.correctIndex ?? 0;
      const selectedIndex = options?.indexOf(userAnswer);
      correct = selectedIndex === correctIndex;
      if (correct) {
        feedback = "Correct well done!";
      } else {
        feedback = `Not quite. The correct answer is ${options[correctIndex]}`;
        hint = `Try selecting the option that best completes the statement.`;
      }
      workedAnswer = options?.[correctIndex] ?? correctAnswer;
      break;
    }

    case "true_false": {
      const userLower = (userAnswer || "").trim().toLowerCase();
      const correctLower = (correctAnswer || "").toLowerCase();
      correct = userLower === correctLower;
      if (correct) {
        feedback = "Correct! Great job.";
      } else {
        feedback = `Not quite. The correct answer is ${correctAnswer}.`;
        hint = `Think about whether the statement is true or false.`;
      }
      workedAnswer = correctAnswer;
      break;
    }

    case "fill_in_blank": {
      const normalizedUser = (userAnswer || "").trim().toLowerCase();
      const normalizedCorrect = (correctAnswer || "").toLowerCase();
      correct = normalizedUser === normalizedCorrect;
      if (correct) {
        feedback = "Correct! Well done.";
      } else {
        feedback = `Not quite. The expected answer is ${correctAnswer}.`;
        hint = `Check your spelling or wording.`;
      }
      workedAnswer = correctAnswer;
      break;
    }

    case "match_pairs": {
      const userPairs = (userAnswer || "").split("||").map(s => s.trim());
      const correctPairs = (correctAnswer || "").split("||").map(s => s.trim());
      correct =
        userPairs.length === correctPairs.length &&
        userPairs.every((u: string, i: number) => u === correctPairs[i]);
      if (correct) {
        feedback = "Correct! Excellent matching.";
      } else {
        feedback = `Not quite. The correct pairs are: ${correctPairs.join(" || ")}`;
        hint = `Try matching the items that go together logically.`;
      }
      workedAnswer = correctAnswer;
      break;
    }

    case "put_in_order": {
      // Compare items in order (not sorted) - user must get the sequence right
      const userItems = (userAnswer || "").split(",").map(s => s.trim()).filter(s => s.length > 0);
      const correctItems = (correctAnswer || "").split(",").map(s => s.trim()).filter(s => s.length > 0);
      correct =
        userItems.length === correctItems.length &&
        userItems.every((v: string, i: number) => v === correctItems[i]);
      if (correct) {
        feedback = "Correct! Perfect ordering.";
      } else {
        feedback = `Not quite. The correct order is: ${correctAnswer}`;
        hint = `Think about the logical sequence of these items.`;
      }
      workedAnswer = correctAnswer;
      break;
    }

    default: {
      correct =
        (userAnswer || "").toLowerCase() === (correctAnswer || "").toLowerCase();
      if (correct) {
        feedback = "Correct! Well done.";
      } else {
        feedback = `Not quite. The expected answer is ${correctAnswer}.`;
        hint = `Review the concept and try again.`;
      }
      workedAnswer = correctAnswer;
    }
  }

  return {
    correct,
    feedback,
    hint: hint || null,
    workedAnswer,
    newTries: tries,
  };
}

/** Get hint text for an exercise type */
export function getHint(exercise: any, attempt: { hintGiven: boolean }): string | null {
  const type = getExerciseType(exercise);

  switch (getExerciseType(exercise)) {
    case "multiple_choice":
      if (!attempt.hintGiven) {
        return `Hint: Look at all the options carefully. One of them is correct.`;
      }
      return null;

    case "true_false": {
      if (!attempt.hintGiven) {
        return `Hint: Read the statement carefully. Is it stating a fact that can be proven true or false?`;
      }
      return null;
    }

    case "fill_in_blank": {
      if (!attempt.hintGiven) {
        return `Hint: Check your spelling and make sure your answer matches the expected word exactly.`;
      }
      return null;
    }

    case "match_pairs": {
      if (!attempt.hintGiven) {
        return `Hint: Try to find the logical connection between the two items. What do they have in common?`;
      }
      return null;
    }

    case "put_in_order": {
      if (!attempt.hintGiven) {
        return `Hint: Consider the logical sequence or timeline of these items. What comes first, second, third?`;
      }
      return null;
    }

    default:
      return null;
  }
}

/** Record an exercise attempt */
export function recordAttempt(
  lessonKey: string,
  sectionId: string,
  exerciseType: ExerciseType,
  userAnswer: string,
  correct: boolean,
  timeMs: number
): ExerciseAttempt {
  return {
    id: `${lessonKey}-${sectionId}-${Date.now()}`,
    lessonKey,
    sectionId,
    type: exerciseType,
    answer: userAnswer,
    correct,
    tries: 1,
    timeMs,
    hintGiven: false,
    workedAnswerShown: false,
  };
}

/** Increment tries for an existing attempt */
export function incrementTries(attempt: ExerciseAttempt): ExerciseAttempt {
  return {
    ...attempt,
    tries: attempt.tries + 1,
  };
}

/** Mark hint as given for an attempt */
export function markHintGiven(attempt: ExerciseAttempt): ExerciseAttempt {
  return {
    ...attempt,
    hintGiven: true,
  };
}

/** Mark worked answer as shown for an attempt */
export function markWorkedAnswerShown(attempt: ExerciseAttempt): ExerciseAttempt {
  return {
    ...attempt,
    workedAnswerShown: true,
  };
}