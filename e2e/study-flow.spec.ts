import { writeFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import {
  answerMainIdeaLesson,
  checkAnswer,
  chooseOption,
  clickNext,
  createFirstProfile,
  openPractice,
  tap,
} from './helpers'

const WATER_CYCLE_NOTES = `# The water cycle

Water is always moving between the land, the sea and the sky. The sun heats water in the sea and rivers.

## Evaporation

Evaporation: when water changes into water vapour and rises into the air
Condensation: when water vapour cools down and turns into tiny drops
Precipitation: when the drops join together and fall as rain

## The order of the water cycle

1. The sun heats the water in the sea.
2. Water turns into vapour and rises.
3. The vapour cools and forms clouds.
4. The drops fall back to the ground as rain.`

/** A tiny one-page PDF with an uncompressed text stream, enough for the on-device reader. */
function simplePdf(content: string): Buffer {
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 /Resources << /Font << /F1 5 0 R >> >> >>',
    '<< /Type /Page /Parent 2 0 R /Contents 4 0 R >>',
    `<< /Length ${Buffer.byteLength(content, 'latin1')} >>\nstream\n${content}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ]
  let body = '%PDF-1.7\n'
  objects.forEach((object, index) => {
    body += `${index + 1} 0 obj\n${object}\nendobj\n`
  })
  body += 'trailer\n<< /Root 1 0 R >>\n%%EOF\n'
  return Buffer.from(body, 'latin1')
}

test.describe('study flow', () => {
  test('first run: a learner profile is created and the dashboard shows the way in', async ({ page }) => {
    await createFirstProfile(page, { nickname: 'Ama' })

    await expect(page.getByRole('heading', { name: /Ama/ })).toBeVisible()
    await expect(page.getByRole('link', { name: /Continue learning/i })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Subjects' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Tech track' })).toBeVisible()
    // B4 learner sees B4 subjects with their lesson counts.
    await expect(page.getByRole('link', { name: /English Language, 0 of 2 lessons done/ })).toBeVisible()
    // Draft lessons are not in the path yet.
    await expect(page.getByText('Lessons coming soon')).toHaveCount(0)
  })

  test('finishing a lesson: hints, retry, worked answer, then mastery on the second try', async ({ page }) => {
    await createFirstProfile(page, { nickname: 'Kofi' })
    await page.getByRole('link', { name: /Continue learning/i }).click()

    await expect(page).toHaveURL(/\/lesson\/b4-english-main-idea/)
    await expect(page.getByRole('heading', { name: 'Find the main idea', exact: true })).toBeVisible()
    await expect(page.getByText('Part 1 of 2')).toBeVisible()

    // First attempt: one retry and one worked answer, so 4 of 6 right on the first try (67%).
    await answerMainIdeaLesson(page, { missFirst: true, workedOnSecond: true })
    await expect(page.getByRole('heading', { name: 'Good work finishing' })).toBeVisible()
    await expect(page.getByText('67%')).toBeVisible()
    await expect(page.getByText(/\+20 XP/)).toBeVisible()
    // The two missed questions are listed with their answers to review.
    await expect(page.getByRole('heading', { name: 'What to review' })).toBeVisible()
    await expect(page.getByText('Answer:').first()).toBeVisible()

    // Second attempt: everything right on the first try, so the lesson is mastered.
    await page.getByRole('button', { name: /Try this lesson again/i }).click()
    await answerMainIdeaLesson(page)
    await expect(page.getByRole('heading', { name: 'You mastered this lesson' })).toBeVisible()
    await expect(page.getByText('100%')).toBeVisible()
    await expect(page.getByText(/\+15 XP/)).toBeVisible()

    // Back on the path the lesson shows as mastered and the next one is open.
    await page.getByRole('link', { name: /Back to the subject path/i }).click()
    await expect(page).toHaveURL(/\/subject\/english/)
    await expect(page.getByRole('link', { name: /Find the main idea.*Mastered/ })).toBeVisible()
    await expect(page.getByRole('link', { name: /Put a story in order.*Ready to start/ })).toBeVisible()
    await expect(page.getByText('1 of 2 lessons done')).toBeVisible()
  })

  test('smart review: due questions are answered, earn XP and move on', async ({ page }) => {
    await createFirstProfile(page, { nickname: 'Adwoa' })
    await page.getByRole('link', { name: /Continue learning/i }).click()
    await answerMainIdeaLesson(page, { missFirst: true, workedOnSecond: true })
    await expect(page.getByRole('heading', { name: 'Good work finishing' })).toBeVisible()

    // Nothing is due yet: missed questions come back tomorrow.
    await page.goto('/review')
    await expect(page.getByRole('heading', { name: 'Nothing to review right now' })).toBeVisible()

    // Bring the two cards forward as if tomorrow had come.
    await page.evaluate(async () => {
      const request = indexedDB.open('study-portal')
      const database = await new Promise<IDBDatabase>((resolve, reject) => {
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error)
      })
      const transaction = database.transaction('review', 'readwrite')
      const store = transaction.objectStore('review')
      const all = await new Promise<{ id: string; dueAt: string }[]>((resolve) => {
        const get = store.getAll()
        get.onsuccess = () => resolve(get.result)
      })
      for (const card of all) store.put({ ...card, dueAt: '2020-01-01' })
      await new Promise((resolve) => {
        transaction.oncomplete = resolve
      })
      database.close()
    })

    await page.reload()
    await expect(page.getByRole('heading', { name: 'Remember it again' })).toBeVisible()
    await expect(page.getByText('0 of 2 answered')).toBeVisible()

    // Card 1 (multiple choice about the main idea).
    await chooseOption(page, 'What is this paragraph mostly about?')
    await checkAnswer(page)
    await expect(page.getByText('Yes, that is right!')).toBeVisible()
    await clickNext(page, 'Next question')

    // Card 2 (true or false).
    await chooseOption(page, 'True')
    await checkAnswer(page)
    await expect(page.getByText('Yes, that is right!')).toBeVisible()
    await clickNext(page, 'Finish review')

    await expect(page.getByRole('heading', { name: '2 of 2 right' })).toBeVisible()
    await expect(page.getByText('You earned 4 XP.')).toBeVisible()
    // Each question links back to the part of the lesson that teaches it.
    await expect(page.getByRole('link', { name: /Read again: Find the main idea/ }).first()).toBeVisible()
  })

  test('parent area: PIN gate, child stats, approving a draft lesson and unlocking all lessons', async ({ page }) => {
    await createFirstProfile(page, { nickname: 'Yaw' })

    await page.goto('/parent')
    await expect(page.getByRole('heading', { name: 'Set a parent PIN' })).toBeVisible()
    await page.getByLabel('New PIN').fill('2468')
    await page.getByLabel('Type the PIN again').fill('2468')
    await page.getByRole('button', { name: 'Save PIN' }).click()

    await expect(page.getByRole('heading', { name: 'Parent area', exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Yaw', exact: true })).toBeVisible()
    await expect(page.getByText('Time on task')).toBeVisible()

    // Lessons tab: the two built-in drafts are waiting for review.
    await page.getByRole('tab', { name: /Lessons/ }).click()
    await expect(page.getByRole('heading', { name: 'Lessons waiting for review' })).toBeVisible()
    const draftRow = page.locator('.lesson-row').filter({ hasText: 'Living and non-living things' })
    await expect(draftRow).toBeVisible()

    // Preview shows the content and the answers.
    await draftRow.getByRole('link', { name: 'Preview' }).click()
    await expect(page).toHaveURL(/\/parent\/preview\/b4-science-living-and-non-living/)
    await expect(page.getByText('Preview only.')).toBeVisible()
    await expect(page.getByText('Mango tree').first()).toBeVisible()
    await page.getByRole('link', { name: 'Parent area' }).click()

    // Locking leaves the area and asks for the PIN again.
    await page.getByRole('button', { name: 'Lock parent area' }).click()
    await expect(page).toHaveURL(/\/home/)
    await page.goto('/parent')
    await expect(page.getByRole('heading', { name: 'Parent area', exact: true })).toBeVisible()
    await page.getByLabel('PIN', { exact: true }).fill('9999')
    await page.getByRole('button', { name: 'Unlock' }).click()
    await expect(page.getByText('That PIN is not right. Try again.')).toBeVisible()
    await page.getByLabel('PIN', { exact: true }).fill('2468')
    await page.getByRole('button', { name: 'Unlock' }).click()
    await expect(page.getByRole('button', { name: 'Lock parent area' })).toBeVisible()

    // Approve the draft, then check the learner path.
    await page.getByRole('tab', { name: /Lessons/ }).click()
    await page
      .locator('.lesson-row')
      .filter({ hasText: 'Living and non-living things' })
      .getByRole('button', { name: 'Mark checked' })
      .click()
    await expect(page.locator('.lesson-row').filter({ hasText: 'Living and non-living things' })).toHaveCount(0)
    await expect(page.locator('.lesson-row').filter({ hasText: 'Input and output devices' })).toBeVisible()

    // Unlock every lesson for this child.
    await page.getByRole('tab', { name: /Children/ }).click()
    const unlockEveryLesson = page.getByRole('checkbox', { name: /Unlock every lesson/i })
    await unlockEveryLesson.locator('..').click()
    await expect(unlockEveryLesson).toBeChecked()

    await page.goto('/subject/science')
    await expect(page.getByRole('link', { name: /Living and non-living things/ })).toBeVisible()
    await expect(page.getByRole('link', { name: /Plants/ })).toBeVisible()
    await expect(page.getByRole('link', { name: /Living and non-living things.*Ready to start/ })).toBeVisible()

    // Open the newly approved lesson and read it in the player.
    await page.getByRole('link', { name: /Living and non-living things/ }).click()
    await expect(page).toHaveURL(/\/lesson\/b4-science-living-and-non-living/)
    await expect(page.getByRole('heading', { name: 'Living and non-living things' })).toBeVisible()
    await openPractice(page)
    await expect(page.getByRole('heading', { name: /Which of these is living/ })).toBeVisible()
  })

  test('parent area: upload material, draft a lesson, check it and play it', async ({ page }, testInfo) => {
    await createFirstProfile(page, { nickname: 'Adjoa', classId: 'B4' })

    await page.goto('/parent')
    await expect(page.getByRole('heading', { name: 'Set a parent PIN' })).toBeVisible()
    await page.getByLabel('New PIN').fill('1357')
    await page.getByLabel('Type the PIN again').fill('1357')
    await page.getByRole('button', { name: 'Save PIN' }).click()
    await expect(page.getByRole('heading', { name: 'Parent area', exact: true })).toBeVisible()

    await page.getByRole('tab', { name: 'Material' }).click()
    await expect(page.getByRole('heading', { name: 'Material to lessons' })).toBeVisible()

    // A PDF is read on the device and its text lands in the box.
    const pdfPath = testInfo.outputPath('plants.pdf')
    await writeFile(
      pdfPath,
      simplePdf('BT /F1 12 Tf 72 720 Td (Roots hold the plant in the soil and take in water.) Tj ET'),
    )
    await page.getByLabel('Upload learning material').setInputFiles(pdfPath)
    await expect(page.getByText('Read 11 words from plants.pdf.')).toBeVisible()
    await expect(page.getByLabel('Paste the text, or check what was read from the file')).toHaveValue(
      'Roots hold the plant in the soil and take in water.',
    )

    // Text notes with headings, key words and steps give a richer draft.
    const notesPath = testInfo.outputPath('water_cycle.txt')
    await writeFile(notesPath, WATER_CYCLE_NOTES)
    await page.getByLabel('Upload learning material').setInputFiles(notesPath)
    await expect(page.getByText(/Read \d+ words from water_cycle\.txt/)).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Plan the lesson' })).toBeVisible()
    await expect(page.getByLabel('Lesson title')).toHaveValue('The water cycle')

    await page.getByLabel('Lesson title').fill('Water in motion')
    await tap(page, page.getByRole('button', { name: 'Draft lesson from material' }))

    // The lesson editor opens with the drafted parts and questions ready to refine.
    await expect(page.getByText(/Drafted from your material/)).toBeVisible()
    await expect(page.getByLabel('Lesson id (used in the web address)')).toHaveValue(
      'b4-science-water-in-motion',
    )
    await expect(page.getByLabel('Heading').first()).toHaveValue('The water cycle')
    await expect(page.getByLabel('Question type').first()).toHaveValue('fill_in_blank')

    await tap(page, page.getByRole('button', { name: 'Save lesson' }))
    await expect(page.getByRole('heading', { name: 'Editing: Water in motion' })).toBeVisible()
    await tap(page, page.getByRole('button', { name: 'Close' }))

    // The draft waits for review until a parent marks it checked.
    const reviewRow = page
      .locator('.lesson-row')
      .filter({ hasText: 'Water in motion' })
      .filter({ has: page.getByRole('button', { name: 'Mark checked' }) })
    await expect(reviewRow).toBeVisible()
    await tap(page, reviewRow.getByRole('button', { name: 'Mark checked' }))
    await expect(reviewRow).toHaveCount(0)
    const savedRow = page.locator('.lesson-row').filter({ hasText: 'Water in motion' })
    await expect(savedRow.getByText('Checked')).toBeVisible()

    // The material is kept on the device so more lessons can be made from it.
    await tap(page, page.getByRole('tab', { name: 'Material' }))
    await expect(page.locator('.material-row').filter({ hasText: 'Water in motion' })).toContainText(
      'water_cycle.txt',
    )

    // Open the new lesson from its own address and answer its first question.
    await tap(page, page.getByRole('tab', { name: 'Children' }))
    const unlockEveryLesson = page.getByRole('checkbox', { name: /Unlock every lesson/i })
    await unlockEveryLesson.locator('..').click()
    await expect(unlockEveryLesson).toBeChecked()

    await page.goto('/lesson/b4-science-water-in-motion')
    await expect(page.getByRole('heading', { name: 'Water in motion' }).first()).toBeVisible()
    await openPractice(page)
    await page.getByLabel('Your answer').fill('always')
    await checkAnswer(page)
    await expect(page.getByText('Yes, that is right!')).toBeVisible()
  })
})
