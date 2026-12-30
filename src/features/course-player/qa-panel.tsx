import { useEffect, useState } from 'react'
import { loadCourseQuestions, saveCourseQuestions, type CourseQuestion } from './storage'

interface QAPanelProps {
  lessonId: string
  author: string
}

export function QAPanel({ lessonId, author }: QAPanelProps) {
  const [questions, setQuestions] = useState<CourseQuestion[]>([])
  const [text, setText] = useState('')

  useEffect(() => {
    setQuestions(loadCourseQuestions(lessonId))
  }, [lessonId])

  function ask() {
    const q = text.trim()
    if (!q) return
    const next: CourseQuestion = {
      id: `q-${Date.now()}`,
      lessonId,
      author,
      text: q,
      createdAt: new Date().toISOString(),
    }
    const updated = [next, ...questions]
    setQuestions(updated)
    saveCourseQuestions(lessonId, updated)
    setText('')
  }

  function answer(id: string, value: string) {
    const updated = questions.map((q) =>
      q.id === id ? { ...q, answer: value, answeredBy: author } : q,
    )
    setQuestions(updated)
    saveCourseQuestions(lessonId, updated)
  }

  return (
    <div className="cp-qa">
      <div className="cp-qa__compose">
        <textarea
          className="cp-qa__input"
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ask a question about this lesson..."
        />
        <button type="button" className="cp-qa__btn" onClick={ask} disabled={!text.trim()}>
          Post question
        </button>
      </div>
      <div className="cp-qa__list">
        {questions.length === 0 ? (
          <p className="cp-qa__empty">No questions yet. Be the first to ask.</p>
        ) : (
          questions.map((q) => (
            <div key={q.id} className="cp-qa__item">
              <p className="cp-qa__author">{q.author}</p>
              <p className="cp-qa__text">{q.text}</p>
              {q.answer ? (
                <div className="cp-qa__answer">
                  <p className="cp-qa__author">{q.answeredBy ?? 'Instructor'}</p>
                  <p className="cp-qa__text">{q.answer}</p>
                </div>
              ) : (
                <div className="cp-qa__reply">
                  <input
                    className="cp-qa__replyinput"
                    placeholder="Add an answer..."
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const v = (e.target as HTMLInputElement).value.trim()
                        if (v) {
                          answer(q.id, v)
                          ;(e.target as HTMLInputElement).value = ''
                        }
                      }
                    }}
                  />
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}