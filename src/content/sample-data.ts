/** Minimal sample data for Malvin (JHS 1) and Mordecai (Class 4).
 *  No real names, no birth dates, no school names in the data itself.
 *  Content lives here; components never embed lesson data.
 */
import type { ProfileKey } from "../lib/profile";

/** School subjects for each class, aligned with Ghana NaCCA curriculum */
export type Subject = {
  key: string;
  name: string;
  techTrack?: boolean; // true if this is the tech co-curricular track
};

/** Units within a subject */
export type Unit = {
  key: string;
  name: string;
  lessons: LessonRef[];
};

export type LessonRef = {
  key: string;
  title: string;
  /** How many sections (read/listen + practice pairs) */
  sections: number;
};

/** A lesson's content: sections of text + practice questions */
export type LessonContent = {
  key: string;
  title: string;
  sections: Section[];
};

export type Section = {
  id: string; // unique within the lesson, e.g. "s1"
  type: "read" | "listen" | "example" | "practice";
  title: string;
  prompt: string; // the text / question prompt
  answer?: string; // for practice: the expected/ model answer (kept client-side)
  explanation?: string; // shown after answering
};

/** Get the subject list for a profile */
export function getSubjects(key: ProfileKey): Subject[] {
  if (key === "malvin") {
    return [
      { key: "math", name: "Mathematics" },
      { key: "english", name: "English Language" },
      { key: "ict", name: "ICT", techTrack: true },
    ];
  }
  if (key === "mordecai") {
    return [
      { key: "math", name: "Mathematics" },
      { key: "english", name: "English Language" },
      { key: "ict", name: "ICT", techTrack: true },
    ];
  }
  return [];
}

/** Get the lessons for a profile+subject */
export function getLessons(key: ProfileKey, subjectKey: string): LessonContent[] {
  // Return sample lessons based on profile and subject
  if (key === "malvin") {
    if (subjectKey === "math") {
      return [
        {
          key: "malvin-math-number",
          title: "Number Basics",
          sections: [
            {
              id: "s1",
              type: "read",
              title: "Place Value",
              prompt:
                "In the number 345, the digit 4 is in the tens place. It represents 40.",
            },
            {
              id: "s2",
              type: "practice",
              title: "Question 1",
              prompt: "What place is the digit 7 in the number 72?",
              answer: "ones",
              explanation:
                "The rightmost digit is the ones place. So 7 in 72 means 7 ones.",
            },
          ],
        },
      ];
    }
    if (subjectKey === "english") {
      return [
        {
          key: "malvin-english-sentences",
          title: "Sentences",
          sections: [
            {
              id: "s1",
              type: "read",
              title: "What is a Sentence?",
              prompt:
                "A sentence is a group of words that tells a complete thought. It starts with a capital letter and ends with a period, question mark, or exclamation point.",
            },
            {
              id: "s2",
              type: "practice",
              title: "Question 1",
              prompt: "Which of these is a sentence? A) cat B) The cat sits C) runs fast",
              answer: "The cat sits",
              explanation:
                "A sentence must tell a complete thought. 'The cat sits' has a subject and a verb.",
            },
          ],
        },
      ];
    }
    if (subjectKey === "ict") {
      return [
        {
          key: "malvin-ict-intro",
          title: "Computer Basics",
          sections: [
            {
              id: "s1",
              type: "read",
              title: "What is a Computer?",
              prompt:
                "A computer is an electronic device that stores, retrieves, and processes data. It can run programs, browse the web, and create documents.",
            },
            {
              id: "s2",
              type: "practice",
              title: "Question 1",
              prompt: "Which of these is NOT a computer? A) phone B) calculator C) pencil",
              answer: "pencil",
              explanation:
                "A pencil is a writing tool, not an electronic device.",
            },
          ],
        },
      ];
    }
    return [];
  }

  if (key === "mordecai") {
    if (subjectKey === "math") {
      return [
        {
          key: "mordecai-math-addition",
          title: "Addition Basics",
          sections: [
            {
              id: "s1",
              type: "read",
              title: "Adding Two Numbers",
              prompt:
                "When we add, we combine two groups to find the total. Example: 3 + 2 = 5.",
            },
            {
              id: "s2",
              type: "practice",
              title: "Question 1",
              prompt: "What is 4 + 3?",
              answer: "7",
              explanation:
                "4 and 3 make 7 together.",
            },
          ],
        },
      ];
    }
    if (subjectKey === "english") {
      return [
        {
          key: "mordecai-english-words",
          title: "Word Families",
          sections: [
            {
              id: "s1",
              type: "read",
              title: "Short a Words",
              prompt:
                "Words with the short a sound: cat, hat, bat, mat, sat. The letter a makes the /æ/ sound.",
            },
            {
              id: "s2",
              type: "practice",
              title: "Question 1",
              prompt: "Choose the word with the short a sound: Bite or Bat?",
              answer: "Bat",
              explanation:
                "Bat has the short /æ/ sound. Bite has a long i sound.",
            },
          ],
        },
      ];
    }
    if (subjectKey === "ict") {
      return [
        {
          key: "mordecai-ict-mouse",
          title: "Using a Mouse",
          sections: [
            {
              id: "s1",
              type: "read",
              title: "Mouse Basics",
              prompt:
                "A mouse has two buttons: left and right. The left button is used most often to click and select. Move the mouse to move the cursor on the screen.",
            },
            {
              id: "s2",
              type: "practice",
              title: "Question 1",
              prompt: "Which button do you click most often?",
              answer: "left",
              explanation:
                "The left mouse button is the main button for clicking and selecting.",
            },
          ],
        },
      ];
    }
    return [];
  }

  return [];
}

/** Get a specific lesson by key */
export function getLesson(
  key: ProfileKey,
  subjectKey: string,
  lessonKey: string
): LessonContent | undefined {
  const lessons = getLessons(key, subjectKey);
  return lessons.find((l) => l.key === lessonKey);
}