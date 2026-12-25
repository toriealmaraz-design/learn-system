import { expect, test } from '@playwright/test'
import {
  answerMainIdeaLesson,
  checkAnswer,
  chooseOption,
  clickNext,
  createFirstProfile,
  openPractice,
} from './helpers'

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
})
