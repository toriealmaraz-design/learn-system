import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Button } from '../../components/button'
import { Icon } from '../../components/icon'
import { SUBJECTS } from '../../content/catalog-meta'
import { CLASS_IDS, CLASS_LABELS } from '../../content/classes'
import {
  issuesFromError,
  lessonSchema,
  validateLesson,
  type ClassId,
  type ContentIssue,
  type Exercise,
  type Lesson,
  type LessonSection,
} from '../../content/schema'
import { saveCustomLesson } from '../../lib/storage/lessons'

export function slugify(value: string, fallback: string): string {
  const slug = value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
  return slug || fallback
}

export function newLessonTemplate(classId: ClassId, subjectId: string, order: number): Lesson {
  return {
    id: '',
    classId,
    area: 'school',
    subjectId,
    unit: { id: '', title: '' },
    order,
    title: '',
    objective: '',
    curriculumRef: '',
    status: 'draft',
    estimatedMinutes: 8,
    sections: [{ id: 's1', heading: '', text: '' }],
    exercises: [],
  }
}

function blankExercise(id: string, sectionId: string, type: Exercise['type']): Exercise {
  switch (type) {
    case 'multiple_choice':
      return { id, sectionId, type, prompt: '', explanation: '', options: ['', '', ''], answer: '' }
    case 'true_false':
      return { id, sectionId, type, prompt: '', explanation: '', answer: true }
    case 'fill_in_blank':
      return { id, sectionId, type, prompt: '', explanation: '', answers: [''] }
    case 'match_pairs':
      return {
        id,
        sectionId,
        type,
        prompt: '',
        explanation: '',
        pairs: [
          { left: '', right: '' },
          { left: '', right: '' },
        ],
      }
    case 'put_in_order':
      return {
        id,
        sectionId,
        type,
        prompt: '',
        explanation: '',
        items: [
          { id: 'a', text: '' },
          { id: 'b', text: '' },
          { id: 'c', text: '' },
        ],
      }
  }
}

const EXERCISE_TYPE_LABELS: Record<Exercise['type'], string> = {
  multiple_choice: 'Multiple choice',
  true_false: 'True or false',
  fill_in_blank: 'Fill the blank',
  match_pairs: 'Match pairs',
  put_in_order: 'Put in order',
}

function downloadJson(lesson: Lesson) {
  const blob = new Blob([JSON.stringify(lesson, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${lesson.id || 'lesson'}.json`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

type LessonEditorProps = {
  initial: Lesson
  isNew: boolean
  /** Optional note shown above the form, e.g. when a draft came from uploaded material. */
  banner?: string
  onSaved: (lesson: Lesson) => void
  onCancel?: () => void
}

export function LessonEditor({ initial, isNew, banner, onSaved, onCancel }: LessonEditorProps) {
  const [draft, setDraft] = useState<Lesson>(initial)
  const [issues, setIssues] = useState<ContentIssue[]>([])
  const [message, setMessage] = useState('')
  const [idTouched, setIdTouched] = useState(!isNew || initial.id !== '')
  const [unitTouched, setUnitTouched] = useState(!isNew || initial.unit.id !== '')
  const fileRef = useRef<HTMLInputElement>(null)

  function patch(changes: Partial<Lesson>) {
    setDraft((prev) => ({ ...prev, ...changes }))
    setMessage('')
  }

  function handleTitle(value: string) {
    setDraft((prev) => ({
      ...prev,
      title: value,
      id: idTouched ? prev.id : slugify(value, ''),
    }))
  }

  function handleUnitTitle(value: string) {
    setDraft((prev) => ({
      ...prev,
      unit: {
        title: value,
        id: unitTouched ? prev.unit.id : slugify(value, ''),
      },
    }))
  }

  // ----- Sections -----

  function updateSection(index: number, changes: Partial<LessonSection>) {
    setDraft((prev) => ({
      ...prev,
      sections: prev.sections.map((section, position) =>
        position === index ? { ...section, ...changes } : section,
      ),
    }))
    setMessage('')
  }

  function addSection() {
    setDraft((prev) => ({
      ...prev,
      sections: [...prev.sections, { id: `s${prev.sections.length + 1}`, heading: '', text: '' }],
    }))
  }

  function removeSection(index: number) {
    setDraft((prev) => {
      if (prev.sections.length <= 1) return prev
      const removed = prev.sections[index]
      const sections = prev.sections.filter((_, position) => position !== index)
      return {
        ...prev,
        sections,
        exercises: prev.exercises.filter((exercise) => exercise.sectionId !== removed.id),
      }
    })
    setMessage('Removed that part and its questions.')
  }

  // ----- Exercises -----

  function updateExercise(index: number, next: Exercise) {
    setDraft((prev) => ({
      ...prev,
      exercises: prev.exercises.map((exercise, position) => (position === index ? next : exercise)),
    }))
    setMessage('')
  }

  function addExercise() {
    setDraft((prev) => {
      const number = prev.exercises.length + 1
      const sectionId = prev.sections[0]?.id ?? 's1'
      return {
        ...prev,
        exercises: [...prev.exercises, blankExercise(`q${number}`, sectionId, 'multiple_choice')],
      }
    })
  }

  function removeExercise(index: number) {
    setDraft((prev) => ({ ...prev, exercises: prev.exercises.filter((_, position) => position !== index) }))
    setMessage('')
  }

  function changeExerciseType(index: number, type: Exercise['type']) {
    setDraft((prev) => ({
      ...prev,
      exercises: prev.exercises.map((exercise, position) =>
        position === index
          ? { ...blankExercise(exercise.id, exercise.sectionId, type), prompt: exercise.prompt, explanation: exercise.explanation, ...(exercise.hint ? { hint: exercise.hint } : {}) }
          : exercise,
      ),
    }))
  }

  // ----- Actions -----

  function showIssues(nextIssues: ContentIssue[], prefix: string) {
    setIssues(nextIssues)
    setMessage(
      `${prefix} ${nextIssues.length} thing${nextIssues.length === 1 ? '' : 's'} need${
        nextIssues.length === 1 ? 's' : ''
      } attention.`,
    )
  }

  async function handleSave(event?: FormEvent) {
    event?.preventDefault()
    const validated = validateLesson(draft)
    if (!validated.ok) {
      showIssues(validated.issues, 'Not saved yet:')
      return
    }
    await saveCustomLesson(validated.lesson)
    setDraft(validated.lesson)
    setIssues([])
    setMessage(
      validated.lesson.status === 'checked'
        ? 'Saved. Learners can see this lesson now.'
        : 'Saved as a draft. Preview it now, then mark it as checked when you are happy with it.',
    )
    onSaved(validated.lesson)
  }

  function handleExport() {
    const result = lessonSchema.safeParse(draft)
    if (!result.success) {
      showIssues(issuesFromError(result.error), 'Not exported yet:')
      return
    }
    downloadJson(result.data)
    setMessage('Exported the lesson JSON file.')
  }

  async function handleImportFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const text = await file.text()
    let value: unknown
    try {
      value = JSON.parse(text)
    } catch {
      setMessage('')
      setIssues([{ path: 'file', message: 'That file is not valid JSON.' }])
      return
    }
    const validated = validateLesson(value)
    if (!validated.ok) {
      showIssues(validated.issues, 'The file was not imported:')
      return
    }
    setDraft(validated.lesson)
    setIssues([])
    setIdTouched(true)
    setUnitTouched(true)
    setMessage(`Imported “${validated.lesson.title}”. Press “Save lesson” to add it to the library.`)
  }

  return (
    <form className="lesson-editor" onSubmit={handleSave} noValidate>
      <div className="lesson-editor__bar">
        <div>
          <h3>{isNew ? 'New lesson' : `Editing: ${initial.title || draft.title || 'lesson'}`}</h3>
          <p className="subtle">
            Everything stays on this device. Learners only see lessons marked as checked.
          </p>
        </div>
        <div className="row">
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={(event) => void handleImportFile(event)}
            aria-label="Import a lesson JSON file"
          />
          <Button variant="ghost" size="sm" onClick={() => fileRef.current?.click()} icon={<Icon name="upload" size={16} />}>
            Import JSON
          </Button>
          <Button variant="ghost" size="sm" onClick={handleExport} icon={<Icon name="download" size={16} />}>
            Export JSON
          </Button>
          {onCancel ? (
            <Button variant="ghost" size="sm" onClick={onCancel}>
              Close
            </Button>
          ) : null}
          <Button type="submit" size="sm" icon={<Icon name="check" size={16} />}>
            Save lesson
          </Button>
        </div>
      </div>

      {banner ? (
        <p className="lesson-editor__banner" role="status">
          <Icon name="sparkles" size={16} /> {banner}
        </p>
      ) : null}

      {message ? (
        <p className="lesson-editor__message" role="status">
          {message}
        </p>
      ) : null}

      {issues.length > 0 ? (
        <div className="lesson-editor__issues" role="alert">
          <p className="lesson-editor__issues-title">Please fix these:</p>
          <ul>
            {issues.map((issue, index) => (
              <li key={`${issue.path}-${index}`}>
                <code>{issue.path}</code> — {issue.message}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <fieldset className="editor-card">
        <legend>About this lesson</legend>
        <div className="editor-grid">
          <label className="field editor-grid__wide">
            <span>Title</span>
            <input className="input" value={draft.title} onChange={(event) => handleTitle(event.target.value)} />
          </label>
          <label className="field">
            <span>Lesson id (used in the web address)</span>
            <input
              className="input"
              value={draft.id}
              onChange={(event) => {
                setIdTouched(true)
                patch({ id: event.target.value })
              }}
              placeholder="e.g. b4-science-weather"
            />
          </label>
          <label className="field">
            <span>Class</span>
            <select
              className="select"
              value={draft.classId}
              onChange={(event) => patch({ classId: event.target.value as ClassId })}
            >
              {CLASS_IDS.map((id) => (
                <option key={id} value={id}>
                  {id} · {CLASS_LABELS[id]}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Subject</span>
            <select
              className="select"
              value={draft.subjectId}
              onChange={(event) => patch({ subjectId: event.target.value })}
            >
              {SUBJECTS.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Position in the subject path</span>
            <input
              className="input"
              type="number"
              min={1}
              max={99}
              value={draft.order}
              onChange={(event) => patch({ order: Math.max(1, Number(event.target.value) || 1) })}
            />
          </label>
          <label className="field">
            <span>Unit title</span>
            <input className="input" value={draft.unit.title} onChange={(event) => handleUnitTitle(event.target.value)} />
          </label>
          <label className="field">
            <span>Unit id</span>
            <input
              className="input"
              value={draft.unit.id}
              onChange={(event) => {
                setUnitTouched(true)
                patch({ unit: { ...draft.unit, id: event.target.value } })
              }}
            />
          </label>
          <label className="field editor-grid__wide">
            <span>Objective (what the learner will be able to do)</span>
            <textarea
              className="textarea"
              rows={2}
              value={draft.objective}
              onChange={(event) => patch({ objective: event.target.value })}
            />
          </label>
          <label className="field">
            <span>Curriculum code</span>
            <input
              className="input"
              value={draft.curriculumRef}
              onChange={(event) => patch({ curriculumRef: event.target.value })}
              placeholder="Leave empty if you do not have it"
            />
            <span className="field__help">Leave this empty rather than guessing a code.</span>
          </label>
          <label className="field">
            <span>Estimated minutes</span>
            <input
              className="input"
              type="number"
              min={2}
              max={30}
              value={draft.estimatedMinutes}
              onChange={(event) => patch({ estimatedMinutes: Math.max(2, Number(event.target.value) || 2) })}
            />
          </label>
          <label className="field">
            <span>Status</span>
            <select
              className="select"
              value={draft.status}
              onChange={(event) => patch({ status: event.target.value === 'checked' ? 'checked' : 'draft' })}
            >
              <option value="draft">Draft (only parents can preview)</option>
              <option value="checked">Checked (learners can see it)</option>
            </select>
          </label>
        </div>
      </fieldset>

      <fieldset className="editor-card">
        <legend>Reading parts</legend>
        {draft.sections.map((section, index) => (
          <div key={index} className="editor-subcard">
            <div className="editor-subcard__head">
              <strong>
                Part {index + 1} <span className="subtle">(id: {section.id || 'not set'})</span>
              </strong>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeSection(index)}
                disabled={draft.sections.length <= 1}
                icon={<Icon name="trash" size={16} />}
              >
                Remove part
              </Button>
            </div>
            <label className="field">
              <span>Heading</span>
              <input
                className="input"
                value={section.heading}
                onChange={(event) => updateSection(index, { heading: event.target.value })}
              />
            </label>
            <label className="field">
              <span>Text to read</span>
              <textarea
                className="textarea"
                rows={4}
                value={section.text}
                onChange={(event) => updateSection(index, { text: event.target.value })}
              />
            </label>
            <div className="editor-grid">
              <label className="field">
                <span>Picture address (optional)</span>
                <input
                  className="input"
                  value={section.image?.src ?? ''}
                  onChange={(event) =>
                    updateSection(index, {
                      image: event.target.value
                        ? { src: event.target.value, alt: section.image?.alt ?? '' }
                        : undefined,
                    })
                  }
                />
              </label>
              <label className="field">
                <span>Picture description (for screen readers)</span>
                <input
                  className="input"
                  value={section.image?.alt ?? ''}
                  onChange={(event) =>
                    updateSection(index, {
                      image: { src: section.image?.src ?? '', alt: event.target.value },
                    })
                  }
                />
              </label>
              <label className="field">
                <span>Audio recording address (optional)</span>
                <input
                  className="input"
                  value={section.audioUrl ?? ''}
                  onChange={(event) => updateSection(index, { audioUrl: event.target.value || undefined })}
                />
              </label>
            </div>
          </div>
        ))}
        <Button variant="secondary" size="sm" onClick={addSection} icon={<Icon name="plus" size={16} />}>
          Add a part
        </Button>
      </fieldset>

      <fieldset className="editor-card">
        <legend>Questions</legend>
        {draft.exercises.length === 0 ? (
          <p className="subtle">No questions yet. Every part needs at least one question.</p>
        ) : null}
        {draft.exercises.map((exercise, index) => (
          <div key={index} className="editor-subcard">
            <div className="editor-subcard__head">
              <strong>
                Question {index + 1} <span className="subtle">(id: {exercise.id || 'not set'})</span>
              </strong>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeExercise(index)}
                icon={<Icon name="trash" size={16} />}
              >
                Remove question
              </Button>
            </div>

            <div className="editor-grid">
              <label className="field">
                <span>Question id</span>
                <input
                  className="input"
                  value={exercise.id}
                  onChange={(event) => updateExercise(index, { ...exercise, id: event.target.value })}
                />
              </label>
              <label className="field">
                <span>Belongs to part</span>
                <select
                  className="select"
                  value={exercise.sectionId}
                  onChange={(event) => updateExercise(index, { ...exercise, sectionId: event.target.value })}
                >
                  {draft.sections.map((section, sectionIndex) => (
                    <option key={section.id} value={section.id}>
                      Part {sectionIndex + 1}: {section.heading || section.id}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Question type</span>
                <select
                  className="select"
                  value={exercise.type}
                  onChange={(event) => changeExerciseType(index, event.target.value as Exercise['type'])}
                >
                  {Object.entries(EXERCISE_TYPE_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Hint shown after a wrong first try (optional)</span>
                <input
                  className="input"
                  value={exercise.hint ?? ''}
                  onChange={(event) =>
                    updateExercise(index, {
                      ...exercise,
                      hint: event.target.value || undefined,
                    })
                  }
                />
              </label>
              <label className="field editor-grid__wide">
                <span>Question</span>
                <textarea
                  className="textarea"
                  rows={2}
                  value={exercise.prompt}
                  onChange={(event) => updateExercise(index, { ...exercise, prompt: event.target.value })}
                />
              </label>
              <label className="field editor-grid__wide">
                <span>Explanation (why the answer is right)</span>
                <textarea
                  className="textarea"
                  rows={2}
                  value={exercise.explanation}
                  onChange={(event) => updateExercise(index, { ...exercise, explanation: event.target.value })}
                />
              </label>
            </div>

            <ExerciseFields
              exercise={exercise}
              onChange={(next) => updateExercise(index, next)}
            />
          </div>
        ))}
        <Button variant="secondary" size="sm" onClick={addExercise} icon={<Icon name="plus" size={16} />}>
          Add a question
        </Button>
      </fieldset>
    </form>
  )
}

function ExerciseFields({
  exercise,
  onChange,
}: {
  exercise: Exercise
  onChange: (next: Exercise) => void
}) {
  switch (exercise.type) {
    case 'multiple_choice':
      return (
        <div className="editor-answers">
          <p className="field__help">Write 2 to 5 options, then choose which one is correct.</p>
          {exercise.options.map((option, optionIndex) => (
            <div key={optionIndex} className="editor-row">
              <label className="field editor-row__grow">
                <span>Option {optionIndex + 1}</span>
                <input
                  className="input"
                  value={option}
                  onChange={(event) =>
                    onChange({
                      ...exercise,
                      options: exercise.options.map((value, position) =>
                        position === optionIndex ? event.target.value : value,
                      ),
                    })
                  }
                />
              </label>
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  onChange({ ...exercise, options: exercise.options.filter((_, position) => position !== optionIndex) })
                }
                disabled={exercise.options.length <= 2}
                aria-label={`Remove option ${optionIndex + 1}`}
                icon={<Icon name="trash" size={16} />}
              />
            </div>
          ))}
          <div className="row">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onChange({ ...exercise, options: [...exercise.options, ''] })}
              disabled={exercise.options.length >= 5}
              icon={<Icon name="plus" size={16} />}
            >
              Add option
            </Button>
          </div>
          <label className="field">
            <span>Correct answer</span>
            <select
              className="select"
              value={exercise.options.includes(exercise.answer) ? exercise.answer : ''}
              onChange={(event) => onChange({ ...exercise, answer: event.target.value })}
            >
              <option value="">Choose the correct option</option>
              {exercise.options.map((option, optionIndex) => (
                <option key={optionIndex} value={option}>
                  {option || `Option ${optionIndex + 1} (empty)`}
                </option>
              ))}
            </select>
          </label>
        </div>
      )
    case 'true_false':
      return (
        <label className="field">
          <span>Correct answer</span>
          <select
            className="select"
            value={exercise.answer ? 'true' : 'false'}
            onChange={(event) => onChange({ ...exercise, answer: event.target.value === 'true' })}
          >
            <option value="true">True</option>
            <option value="false">False</option>
          </select>
        </label>
      )
    case 'fill_in_blank':
      return (
        <label className="field">
          <span>Accepted answers (separate with commas)</span>
          <input
            className="input"
            value={exercise.answers.join(', ')}
            onChange={(event) =>
              onChange({
                ...exercise,
                answers: event.target.value.split(',').map((value) => value.trim()).filter((value) => value.length > 0),
              })
            }
            placeholder="e.g. roots, root"
          />
          <span className="field__help">The first answer is shown to learners. Capitals do not matter.</span>
        </label>
      )
    case 'match_pairs':
      return (
        <div className="editor-answers">
          <p className="field__help">Each left item must have a matching right item.</p>
          {exercise.pairs.map((pair, pairIndex) => (
            <div key={pairIndex} className="editor-row">
              <label className="field editor-row__grow">
                <span>Left {pairIndex + 1}</span>
                <input
                  className="input"
                  value={pair.left}
                  onChange={(event) =>
                    onChange({
                      ...exercise,
                      pairs: exercise.pairs.map((value, position) =>
                        position === pairIndex ? { ...value, left: event.target.value } : value,
                      ),
                    })
                  }
                />
              </label>
              <label className="field editor-row__grow">
                <span>Right {pairIndex + 1}</span>
                <input
                  className="input"
                  value={pair.right}
                  onChange={(event) =>
                    onChange({
                      ...exercise,
                      pairs: exercise.pairs.map((value, position) =>
                        position === pairIndex ? { ...value, right: event.target.value } : value,
                      ),
                    })
                  }
                />
              </label>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onChange({ ...exercise, pairs: exercise.pairs.filter((_, position) => position !== pairIndex) })}
                disabled={exercise.pairs.length <= 2}
                aria-label={`Remove pair ${pairIndex + 1}`}
                icon={<Icon name="trash" size={16} />}
              />
            </div>
          ))}
          <div className="row">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onChange({ ...exercise, pairs: [...exercise.pairs, { left: '', right: '' }] })}
              disabled={exercise.pairs.length >= 5}
              icon={<Icon name="plus" size={16} />}
            >
              Add pair
            </Button>
          </div>
        </div>
      )
    case 'put_in_order':
      return (
        <div className="editor-answers">
          <p className="field__help">Write the steps in the correct order, top to bottom.</p>
          {exercise.items.map((item, itemIndex) => (
            <div key={item.id} className="editor-row">
              <span className="editor-row__step">{itemIndex + 1}</span>
              <label className="field editor-row__grow">
                <span className="sr-only">Step {itemIndex + 1}</span>
                <input
                  className="input"
                  value={item.text}
                  onChange={(event) =>
                    onChange({
                      ...exercise,
                      items: exercise.items.map((value) =>
                        value.id === item.id ? { ...value, text: event.target.value } : value,
                      ),
                    })
                  }
                />
              </label>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onChange({ ...exercise, items: exercise.items.filter((value) => value.id !== item.id) })}
                disabled={exercise.items.length <= 3}
                aria-label={`Remove step ${itemIndex + 1}`}
                icon={<Icon name="trash" size={16} />}
              />
            </div>
          ))}
          <div className="row">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                const letters = 'abcdef'
                const nextLetter = letters[exercise.items.length] ?? `x${exercise.items.length}`
                onChange({ ...exercise, items: [...exercise.items, { id: nextLetter, text: '' }] })
              }}
              disabled={exercise.items.length >= 6}
              icon={<Icon name="plus" size={16} />}
            >
              Add step
            </Button>
          </div>
        </div>
      )
  }
}
