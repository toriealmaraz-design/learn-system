// @ts-ignore
import React from "react";
// @ts-ignore
import { useEffect } from "react";
// @ts-ignore
import { speakText, stopSpeech } from "../lib/tts";

interface LessonPlayerProps {
  lessonKey: string;
  // @ts-ignore
  subjectKey: string;
}

/** Split-screen lesson player: left = read, right = practice */
export function LessonPlayer({ lessonKey }: LessonPlayerProps) {
  // Sample lesson data
  const lesson = {
    key: lessonKey,
    title: "Sample Lesson",
    sections: [
      {
        id: "s1",
        type: "read",
        prompt: "This is a sample read section. Listen to the text above.",
      },
      {
        id: "s2",
        type: "practice",
        prompt: "What is the main idea?",
        answer: "main idea",
        explanation: "The main idea is the central point of the text.",
      },
    ],
  };

  const activeSection = lesson.sections[0];

  const speakSection = () => {
    if (!("speechSynthesis" in window)) {
      alert("Speech not available");
      return;
    }
    speakText(activeSection.prompt, () => {});
  };

  useEffect(() => {
    return () => stopSpeech();
  }, []);

  return (
    <div>
      <h2>{lesson.title}</h2>
      <button onClick={speakSection}>Read Aloud</button>
      <p>{activeSection.prompt}</p>
    </div>
  );
}