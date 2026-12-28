import { useMemo, useRef, useState, type ChangeEvent } from 'react'
import { Button } from '../../components/button'
import { Card } from '../../components/card'
import { Icon } from '../../components/icon'
import { Modal } from '../../components/modal'
import { useToast } from '../../components/toast'
import { SUBJECTS } from '../../content/catalog-meta'
import { CLASS_IDS, CLASS_LABELS, type ClassId } from '../../content/classes'
import type { Lesson } from '../../content/schema'
import type { MaterialFormat, MaterialRecord } from '../../lib/db'
import type { CatalogEntry } from '../../lib/learning/path'
import {
  analyzeMaterial,
  countWords,
  draftLessonFromMaterial,
} from '../../lib/learning/material-lesson'
import { readMaterialFile } from '../../lib/material/read-material'
import { useMaterials } from '../../lib/storage/hooks'
import { deleteMaterial } from '../../lib/storage/materials'
import { pluralise } from '../../lib/text'

const MAX_SECTIONS = 4

const FORMAT_LABELS: Record<MaterialFormat, string> = {
  text: 'Text file',
  markdown: 'Markdown',
  html: 'Web page',
  pdf: 'PDF',
  pasted: 'Pasted text',
}

type MaterialStudioProps = {
  entries: CatalogEntry[]
  defaultClassId: ClassId
  /** A finished draft is ready for the parent to check in the lesson editor. */
  onDraftLesson: (lesson: Lesson, material: DraftMaterial) => void
  /** An uploaded lesson JSON file opens straight in the editor. */
  onOpenLesson: (lesson: Lesson) => void
}

export type DraftMaterial = {
  title: string
  fileName: string
  format: MaterialFormat
  text: string
}

export function MaterialStudio({
  entries,
  defaultClassId,
  onDraftLesson,
  onOpenLesson,
}: MaterialStudioProps) {
  const toast = useToast()
  const fileRef = useRef<HTMLInputElement>(null)
  const materials = useMaterials()

  const [text, setText] = useState('')
  const [fileName, setFileName] = useState('')
  const [format, setFormat] = useState<MaterialFormat>('pasted')
  const [title, setTitle] = useState('')
  const [unitTitle, setUnitTitle] = useState('')
  const [classId, setClassId] = useState<ClassId>(defaultClassId)
  const [subjectId, setSubjectId] = useState('science')
  const [startPart, setStartPart] = useState(1)
  const [warnings, setWarnings] = useState<string[]>([])
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [reading, setReading] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<MaterialRecord | null>(null)

  const analysis = useMemo(() => (text.trim().length > 0 ? analyzeMaterial(text) : null), [text])
  const partCount = analysis?.parts.length ?? 0
  const effectiveStart = Math.min(Math.max(1, startPart), Math.max(1, partCount))
  const lastPart = Math.min(partCount, effectiveStart + MAX_SECTIONS - 1)

  const nextOrder = useMemo(() => {
    const orders = entries.filter((entry) => entry.classId === classId && entry.subjectId === subjectId)
    return orders.reduce((largest, entry) => Math.max(largest, entry.order), 0) + 1
  }, [entries, classId, subjectId])

  function clearFeedback() {
    setError('')
    setMessage('')
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    clearFeedback()
    setWarnings([])
    setReading(true)
    try {
      const result = await readMaterialFile(file)
      if (!result.ok) {
        setError(result.error)
        return
      }
      if (result.kind === 'lesson') {
        setMessage(`“${result.lesson.title}” is a saved lesson. It is opening in the lesson editor so you can check it and save it.`)
        onOpenLesson(result.lesson)
        return
      }
      const loaded = analyzeMaterial(result.text)
      const suggestion = loaded.title || result.titleSuggestion || result.fileName
      setText(result.text)
      setFormat(result.format)
      setFileName(result.fileName)
      setTitle(suggestion)
      setUnitTitle(suggestion)
      setStartPart(1)
      setWarnings(result.warnings)
      setMessage(
        `Read ${pluralise(countWords(result.text), 'word')} from ${result.fileName}. Check the text below, change anything that looks wrong, then draft the lesson.`,
      )
    } catch {
      setError('That file could not be read. Open it in another app, copy the text, and paste it into the box instead.')
    } finally {
      setReading(false)
    }
  }

  function handleTextChange(value: string) {
    setText(value)
    setStartPart(1)
    setWarnings([])
    clearFeedback()
  }

  function loadSavedMaterial(material: MaterialRecord) {
    clearFeedback()
    setText(material.text)
    setFormat(material.format)
    setFileName(material.fileName)
    setTitle(material.title)
    setUnitTitle(material.title)
    setStartPart(1)
    setWarnings([])
    setMessage(`Loaded “${material.title}” from saved material.`)
  }

  function handleDraft() {
    if (!analysis) return
    clearFeedback()
    const chosenTitle = title.trim() || analysis.title
    const result = draftLessonFromMaterial(text, {
      classId,
      subjectId,
      title: chosenTitle,
      unitTitle: unitTitle.trim() || chosenTitle,
      order: nextOrder,
      startPart: effectiveStart,
      maxSections: MAX_SECTIONS,
      existingIds: entries.map((entry) => entry.id),
    })
    if (!result.ok) {
      setError(result.error)
      return
    }
    setMessage(result.message)
    onDraftLesson(result.lesson, { title: chosenTitle, fileName, format, text })
  }

  async function confirmDelete() {
    if (!pendingDelete) return
    await deleteMaterial(pendingDelete.id)
    setPendingDelete(null)
    toast.push('Material removed from this device.', 'success')
  }

  return (
    <div className="material">
      <Card className="material__intro">
        <div className="material__intro-head">
          <span className="material__icon" aria-hidden="true">
            <Icon name="upload" size={22} />
          </span>
          <div>
            <h3>Draft a lesson from your material</h3>
            <p className="muted">
              Upload notes, a PDF, a web page or pasted text. The system reads it on this device,
              splits it into reading parts and writes questions from it. You check and edit
              everything before learners see it.
            </p>
          </div>
        </div>
        <ol className="material__steps">
          <li>
            <span className="material__step-number" aria-hidden="true">1</span>
            <span>Add the material: upload a file or paste the text.</span>
          </li>
          <li>
            <span className="material__step-number" aria-hidden="true">2</span>
            <span>Choose the class, subject and title.</span>
          </li>
          <li>
            <span className="material__step-number" aria-hidden="true">3</span>
            <span>Draft it, check the answers, save it as a draft and mark it checked.</span>
          </li>
        </ol>
      </Card>

      <Card className="material__intake">
        <div className="material__intake-head">
          <div>
            <h3>Add material</h3>
            <p className="muted">
              PDF, plain text, Markdown, HTML or a saved lesson (.json). PDFs need the text layer
              that normal PDFs have; a scanned picture cannot be read.
            </p>
          </div>
          <input
            ref={fileRef}
            type="file"
            className="sr-only"
            aria-label="Upload learning material"
            accept=".pdf,.txt,.md,.markdown,.html,.htm,.json,application/pdf,text/plain,text/markdown,text/html,application/json"
            onChange={(event) => void handleFile(event)}
          />
          <Button
            variant="secondary"
            onClick={() => fileRef.current?.click()}
            disabled={reading}
            icon={<Icon name="upload" size={16} />}
          >
            {reading ? 'Reading file…' : 'Upload a file'}
          </Button>
        </div>

        <div className="field">
          <label htmlFor="material-text">Paste the text, or check what was read from the file</label>
          <textarea
            id="material-text"
            className="textarea material__text"
            rows={8}
            value={text}
            aria-describedby="material-text-help"
            onChange={(event) => handleTextChange(event.target.value)}
            placeholder="Paste notes, a textbook page or any reading here. Markdown headings (# Heading), bullet lists and lines like “Roots: hold the plant in the soil” help the system write better questions."
          />
          <span className="field__help" id="material-text-help">
            Everything stays on this device. Nothing is uploaded to the internet.
          </span>
        </div>

        {warnings.length > 0 ? (
          <ul className="material__warnings" role="status">
            {warnings.map((warning, index) => (
              <li key={index}>{warning}</li>
            ))}
          </ul>
        ) : null}

        {error ? (
          <p className="material__error" role="alert">
            {error}
          </p>
        ) : null}
        {message ? (
          <p className="lesson-editor__message" role="status">
            {message}
          </p>
        ) : null}
      </Card>

      {analysis ? (
        <Card className="material__plan">
          <div className="material__plan-head">
            <h3>Plan the lesson</h3>
            <p className="material__stats" role="status">
              {pluralise(analysis.wordCount, 'word')} · {pluralise(partCount, 'reading part')} found
              {analysis.pairCount > 0 ? ` · ${pluralise(analysis.pairCount, 'key word')} to match` : ''}
              {analysis.stepCount >= 3 ? ` · ${pluralise(analysis.stepCount, 'step')} in order` : ''}
            </p>
          </div>

          <div className="editor-grid">
            <label className="field">
              <span>Class</span>
              <select
                className="select"
                value={classId}
                onChange={(event) => setClassId(event.target.value as ClassId)}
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
                value={subjectId}
                onChange={(event) => setSubjectId(event.target.value)}
              >
                {SUBJECTS.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Lesson title</span>
              <input
                className="input"
                value={title}
                placeholder={analysis.title}
                onChange={(event) => setTitle(event.target.value)}
              />
            </label>
            <label className="field">
              <span>Unit title</span>
              <input
                className="input"
                value={unitTitle}
                placeholder={title.trim() || analysis.title}
                onChange={(event) => setUnitTitle(event.target.value)}
              />
            </label>
            {partCount > MAX_SECTIONS ? (
              <label className="field">
                <span>Start from reading part</span>
                <select
                  className="select"
                  value={effectiveStart}
                  onChange={(event) => setStartPart(Number(event.target.value))}
                >
                  {analysis.parts.map((part, index) => (
                    <option key={index} value={index + 1}>
                      Part {index + 1}: {part.heading}
                    </option>
                  ))}
                </select>
                <span className="field__help">
                  One lesson uses up to {MAX_SECTIONS} parts. Draft the first lesson, then come back
                  and start from the next part for the next lesson.
                </span>
              </label>
            ) : null}
            <label className="field">
              <span>Position in the subject path</span>
              <input className="input" type="number" readOnly value={nextOrder} aria-describedby="material-order-help" />
              <span className="field__help" id="material-order-help">
                Next free place in {CLASS_LABELS[classId]} {SUBJECTS.find((subject) => subject.id === subjectId)?.name}.
              </span>
            </label>
          </div>

          <div className="material__plan-foot">
            <p className="muted">
              {partCount === 1
                ? 'Part 1 will become the reading.'
                : `Parts ${effectiveStart}–${lastPart} of ${partCount} will become the reading.`}
              {' '}The system will write fill-in-the-blank, matching, multiple-choice and ordering
              questions where the material allows it.
            </p>
            <Button onClick={handleDraft} icon={<Icon name="sparkles" size={16} />}>
              Draft lesson from material
            </Button>
          </div>
        </Card>
      ) : null}

      <Card className="material__library">
        <div className="material__library-head">
          <div>
            <h3>Saved material</h3>
            <p className="muted">
              Material you draft a lesson from is kept here on this device, so you can make more
              lessons from it later.
            </p>
          </div>
        </div>
        {materials.length === 0 ? (
          <p className="subtle">Nothing saved yet. Upload or paste material above to begin.</p>
        ) : (
          <ul className="material-list">
            {materials.map((material) => (
              <li key={material.id} className="material-row">
                <div className="material-row__main">
                  <strong>{material.title}</strong>
                  <p className="subtle">
                    {material.fileName ? `${material.fileName} · ` : ''}
                    {FORMAT_LABELS[material.format]} · {pluralise(material.wordCount, 'word')} ·{' '}
                    {material.createdAt.slice(0, 10)}
                  </p>
                </div>
                <div className="row">
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<Icon name="edit" size={16} />}
                    onClick={() => loadSavedMaterial(material)}
                  >
                    Use for a lesson
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={<Icon name="trash" size={16} />}
                    onClick={() => setPendingDelete(material)}
                  >
                    Remove
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Modal
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        title="Remove this material?"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setPendingDelete(null)}>
              Keep it
            </Button>
            <Button variant="danger" onClick={() => void confirmDelete()}>
              Remove material
            </Button>
          </>
        }
      >
        <p>
          “{pendingDelete?.title}” will be removed from this device. Lessons already drafted from it
          are not affected.
        </p>
      </Modal>
    </div>
  )
}
