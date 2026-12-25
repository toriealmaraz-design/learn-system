import React from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  getLesson,
  getLessons,
  getSubjects,
  type LessonContent,
  type Section,
} from "../content/sample-data";
import {
  useDatabase,
  loadProgress,
  saveProgress,
  updateProgress,
  type ProgressRecord,
} from "../lib/indexeddb";
import { ProfileKey } from "../lib/profile";

export function LessonPath({ key }: { key: string }) {
  const navigate = useNavigate();
  const location = useLocation();

  const params = useParams();
  const subjectKey = params.subject || "math";
  const lessonRefKey =
    params.lesson || Object.keys(getLessons(key as ProfileKey, subjectKey))?.[0];

  const subjects = getSubjects(key as ProfileKey);
  const lesson = lessonRefKey ? getLesson(key as ProfileKey, subjectKey, lessonRefKey) : undefined;

  const homeLink = `/lesson/${key}/home`;

  // IndexedDB progress integration
  const db = useDatabase();
  const [progress, setProgress] = React.useState<ProgressRecord | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);

  // Load progress on mount
  React.useEffect(() => {
    if (db) {
      loadProgress(db).then((result) => setProgress(result));
    }
  }, [db]);

  // Handle lesson completion - save progress
  const completeLesson = (newXp: number, lessonKey: string) => {
    if (!db) return;
    setIsSaving(true);
    const prev = progress;
    const newRecord = updateProgress(prev, newXp, lessonKey);
    saveProgress(db, newRecord).then(() => {
      setProgress(newRecord);
      setIsSaving(false);
    });
  };

  return (
    <div className="lesson-path">
      <header className="lesson-header">
        <button
          onClick={() => navigate(homeLink, { replace: true })}
          className="back-btn"
        >
          Back to {subjects[0]?.name || "Home"}
        </button>

        <span className="subject-path">
          {subjects.find((s) => s.key === subjectKey)?.name || subjectKey}
        </span>

        {lesson && (
          <span className="lesson-curr">
            {lesson.title} — {location.pathname.split("/").at(-1) || "home"}
          </span>
        )}
      </header>

      {lesson ? (
        <LessonLesson
          lesson={lesson}
          navigate={navigate}
          profileKey={key}
          onLessonComplete={completeLesson}
          isSaving={isSaving}
          progress={progress}
        />
      ) : (
        <div className="no-lesson">
          <h3>No lesson selected</h3>
          <p>Start by choosing a subject.</p>
          <ul>
            {subjects.map((subject) => (
              <li key={subject.key}>
                <a
                  href={`/lesson/${key}/${subject.key}/math`}
                  style={{ color: "var(--accent)" }}
                >
                  {subject.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/** The actual lesson reader + practice pane. */
function LessonLesson({
  lesson,
  navigate,
  profileKey,
  onLessonComplete,
  isSaving,
  progress,
}: {
  lesson: LessonContent;
  navigate: import("react-router-dom").NavigateFunction;
  profileKey: string;
  onLessonComplete: (newXp: number, lessonKey: string) => void;
  isSaving: boolean;
  progress: ProgressRecord | null;
}) {
  const location = useLocation();
  const pathSegments = location.pathname.split("/");
  const currentSectionId = pathSegments[pathSegments.length - 1] || "s1";

  // Find the current section by ID
  const currentSection = lesson.sections.find(
    (s) => s.id === currentSectionId
  ) || lesson.sections[0];
  const currentIndex = lesson.sections.findIndex(
    (s) => s.id === currentSectionId
  );

  const nextSection = lesson.sections[currentIndex + 1] || null;
  const prevSection = currentIndex > 0 ? lesson.sections[currentIndex - 1] : null;

  const goToSection = (sectionId: string) => {
    navigate(`/lesson/${profileKey}/math/${lesson.key}/${sectionId}`, {
      replace: true,
    });
  };

  // Practice answer handler
  const handleAnswer = (answer: string) => {
    if (currentSection.answer && answer === currentSection.answer) {
      // Lesson completed - grant XP and update progress
      const newXp = 10; // award 10 XP per completed lesson
      onLessonComplete(newXp, lesson.key);
      goToSection(nextSection?.id ?? lesson.sections[0]?.id ?? "");
    } else {
      alert("Not quite — try again");
    }
  };

  // Display progress summary if available
  const streakDisplay = progress ? (
    <div className="progress-summary">
      <span>{progress.xp} XP</span>
      <span>•</span>
      <span>{progress.streak}-day streak</span>
    </div>
  ) : null;

  return (
    <div className="lesson-content">
      {streakDisplay}

      <div className="progress-bar">
        <div
          className="progress-filled"
          style={{ width: `${((currentIndex ?? 0) + 1) / lesson.sections.length * 100}%` }}
        />
      </div>

      <main>
        {lesson.sections.map((section) => {
          const isCurrent = section.id === currentSectionId;

          return (
            <section
              key={section.id}
              className={`lesson-section ${isCurrent ? "current" : ""}`}
              style={{ display: isCurrent ? "block" : "none" }}
            >
              <h3>{section.title}</h3>
              <p className="section-prompt">{section.prompt}</p>

              {section.type === "practice" && (
                <PracticeSection
                  section={section}
                  onAnswer={handleAnswer}
                />
              )}

              {section.type === "example" && (
                <p className="example-text">
                  <strong>{section.title}:</strong> {section.prompt}
                </p>
              )}

              <hr className="section-divider" />
            </section>
          );
        })}
      </main>

      {currentSection.type === "practice" && currentSectionId !== "" && (
        <div className="bottom-nav">
          {prevSection && (
            <button onClick={() => goToSection(prevSection.id)} className="nav-btn">
              Back
            </button>
          )}
          {nextSection && (
            <button
              onClick={() => goToSection(nextSection.id)}
              className="nav-btn next-btn"
            >
              Next
            </button>
          )}
          {isSaving && (
            <span className="muted">Saving progress...</span>
          )}
        </div>
      )}
    </div>
  );
}

/** Practice pane: shows a question, accepts answer, gives feedback. */
function PracticeSection({
  section,
  onAnswer,
}: {
  section: Section;
  onAnswer: (answer: string) => void;
}) {
  const [userAnswer, setUserAnswer] = React.useState("");
  const [showFeedback, setShowFeedback] = React.useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAnswer(userAnswer);
    setShowFeedback(true);
  };

  return (
    <form onSubmit={handleSubmit} className="practice-form">
      <h4>{section.title}</h4>
      <p className="question-prompt">{section.prompt}</p>

      <input
        type="text"
        value={userAnswer}
        onChange={(e) => setUserAnswer(e.target.value)}
        placeholder="Your answer"
        className="answer-input"
        required
      />

      <button type="submit" className="submit-btn">
        Submit
      </button>

      {showFeedback && (
        <div
          className={`feedback ${section.answer === userAnswer ? "correct" : "incorrect"}`}
        >
          {section.answer === userAnswer ? "Well done!" : "Not quite."}
          {section.explanation && (
            <p className="feedback-explanation">{section.explanation}</p>
          )}
        </div>
      )}
      </form>
  );
}