import React from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  getLesson,
  getSubjects,
  type LessonContent,
  type Section,
} from "../content/sample-data";
import { ProfileKey } from "../lib/profile";

export function TechTrack({ key }: { key: string }) {
  const navigate = useNavigate();
  const params = useParams();
  const subjectKey = params.subject || "ict"; // tech track defaults to ICT
  const lessonKey = params.lesson;
  const lesson = lessonKey ? getLesson(key as ProfileKey, subjectKey, lessonKey) : undefined;

  const subjects = getSubjects(key as ProfileKey);

  return (
    <div className="tech-track">
      <header className="tech-header">
        <h2>Tech Track</h2>
        <p className="muted">Co-curricular technology lessons</p>
      </header>

      {lesson ? (
        <TechLesson lesson={lesson} navigate={navigate} profileKey={key} />
      ) : (
        <div className="no-lesson">
          <h3>Tech Track Lesson</h3>
          <p>Select a tech track subject.</p>
          <ul>
            {subjects.map((subject) => {
              const isTech = subject.techTrack;
              if (!isTech) return null;
              return (
                <li key={subject.key}>
                  <a
                    href={`/tech-track/${key}/${subject.key}/math`}
                    style={{ color: "var(--accent)" }}
                  >
                    {subject.name}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

/** The tech-track lesson content. */
function TechLesson({
  lesson,
  navigate,
  profileKey,
}: {
  lesson: LessonContent;
  navigate: import("react-router-dom").NavigateFunction;
  profileKey: string;
}) {
  const location = useLocation();
  const pathSegments = location.pathname.split("/");
  const currentSectionId = pathSegments[pathSegments.length - 1] || "s1";

  const currentIndex = lesson.sections.findIndex(
    (s) => s.id === currentSectionId
  ) + 1;

  const nextSection = lesson.sections[currentIndex] || null;
  const prevSection = currentIndex > 1 ? lesson.sections[currentIndex - 2] : null;

  const goToSection = (sectionId: string) => {
    navigate(`/tech-track/${profileKey}/ict/${lesson.key}/${sectionId}`, {
      replace: true,
    });
  };

  return (
    <div className="lesson-content tech-layout">
      <header className="tech-lesson-header">
        <h3>{lesson.title}</h3>
        <span className="muted">Tech Track · {profileKey}</span>
      </header>

      <div className="progress-bar">
        <div
          className="progress-filled"
          style={{
            width: ((currentIndex ?? 1) / lesson.sections.length) * 100 + "%",
          }}
        />
      </div>

      <main>
        {lesson.sections.map((section) => {
          const isCurrent = section.id === currentSectionId;

          return (
            <section
              key={section.id}
              className={`lesson-section ${isCurrent ? "current" : ""}`}
              style={{
                display: isCurrent ? "block" : "none",
              }}
            >
              <h4>{section.title}</h4>
              <p className="section-prompt">{section.prompt}</p>

              {section.type === "practice" && (
                <PracticeSectionTech
                  section={section}
                  onAnswer={handleAnswerTech}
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
      </div>
    </div>
  );
}

/** Practice pane for tech track. */
function PracticeSectionTech({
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

/* Answer handler for tech track practice */
function handleAnswerTech(answer: string) {
  if (answer === "") return;
  setTimeout(() => {
    alert(answer === "test" ? "Correct!" : "Try again");
  }, 100);
}