import { describe, expect, it } from 'vitest'
import { analyzeMaterial, draftLessonFromMaterial } from '../learning/material-lesson'
import { extractTextFromHtml, readMaterialFile, titleFromFileName } from './read-material'

describe('titleFromFileName', () => {
  it('turns file names into readable titles', () => {
    expect(titleFromFileName('chapter_3-plants.pdf')).toBe('Chapter 3 Plants')
    expect(titleFromFileName('notes.md')).toBe('Notes')
    expect(titleFromFileName('.pdf')).toBe('')
  })
})

describe('extractTextFromHtml', () => {
  it('keeps headings, list items and paragraphs, and drops scripts and navigation', () => {
    const html = `<html><body>
      <nav>Home | About</nav>
      <script>alert('ignore me')</script>
      <h1>Plants around us</h1>
      <p>Plants are living things.</p>
      <h2>What plants need</h2>
      <ul><li>Water</li><li>Air and sunlight</li></ul>
    </body></html>`
    const text = extractTextFromHtml(html)
    expect(text).toContain('# Plants around us')
    expect(text).toContain('# What plants need')
    expect(text).toContain('• Water')
    expect(text).toContain('• Air and sunlight')
    expect(text).toContain('Plants are living things.')
    expect(text).not.toContain('ignore me')
    expect(text).not.toContain('Home')
  })
})

describe('readMaterialFile', () => {
  it('reads plain text files and suggests a title', async () => {
    const file = new File(
      ['# Water\n\nWater moves up the stem of a plant. It reaches every leaf.'],
      'water_notes.txt',
      { type: 'text/plain' },
    )
    const result = await readMaterialFile(file)
    expect(result.ok).toBe(true)
    if (!result.ok || result.kind !== 'text') return
    expect(result.format).toBe('text')
    expect(result.fileName).toBe('water_notes.txt')
    expect(result.titleSuggestion).toBe('Water Notes')
    expect(result.text).toContain('Water moves up the stem')
  })

  it('turns an uploaded lesson file into a lesson instead of material text', async () => {
    const base = {
      classId: 'B4',
      area: 'school',
      subjectId: 'science',
      unit: { id: 'plants', title: 'Plants' },
      order: 1,
      title: 'Plants',
      objective: 'Read about plants.',
      curriculumRef: '',
      status: 'draft',
      estimatedMinutes: 5,
      sections: [{ id: 's1', heading: 'Plants', text: 'Plants need water and sunlight to grow well.' }],
      exercises: [
        {
          id: 'q1',
          sectionId: 's1',
          type: 'true_false',
          prompt: 'Plants need water.',
          answer: true,
          explanation: 'The reading says so.',
        },
      ],
    }
    const file = new File([JSON.stringify({ id: 'b4-science-uploaded-plants', ...base })], 'lesson.json', {
      type: 'application/json',
    })
    const result = await readMaterialFile(file)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.kind).toBe('lesson')
    if (result.kind !== 'lesson') return
    expect(result.lesson.id).toBe('b4-science-uploaded-plants')
    expect(result.titleSuggestion).toBe('Plants')
  })

  it('rejects unsupported files with a helpful message', async () => {
    const result = await readMaterialFile(new File(['hello'], 'photo.png', { type: 'image/png' }))
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error).toContain('not supported')
  })

  it('rejects JSON that is not a lesson', async () => {
    const result = await readMaterialFile(new File(['{"hello":"world"}'], 'notes.json', { type: 'application/json' }))
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error).toContain('not a lesson')
  })

  it('carries uploaded text through the drafting engine into a valid lesson', async () => {
    const file = new File(
      [
        'Parts of a plant\n\nRoots: hold the plant in the soil and take in water\nStem: carry water up to the leaves\nLeaves: make food for the plant using sunlight\n\nPlants need water, air and sunlight every day to grow well.',
      ],
      'plants.txt',
      { type: 'text/plain' },
    )
    const read = await readMaterialFile(file)
    expect(read.ok).toBe(true)
    if (!read.ok || read.kind !== 'text') return
    expect(analyzeMaterial(read.text).pairCount).toBe(3)
    const draft = draftLessonFromMaterial(read.text, {
      classId: 'B4',
      subjectId: 'science',
      order: 3,
      title: read.titleSuggestion,
    })
    expect(draft.ok).toBe(true)
  })
})
