import { expect, type Locator, type Page } from '@playwright/test'

/** Seeds a local learner profile and lands on the dashboard (no /setup page). */
export async function createFirstProfile(
  page: Page,
  options: { nickname?: string; classId?: 'B4' | 'B7' } = {},
) {
  const nickname = options.nickname ?? 'Test Learner'
  const classId = options.classId ?? 'B4'
  const id = crypto.randomUUID()

  await page.goto('/signin')
  await page.evaluate(
    async ({ id, nickname, classId }) => {
      const profile = {
        id,
        nickname,
        avatarId: 'male-1',
        classId,
        createdAt: new Date().toISOString(),
        accountType: 'student',
      }
      await new Promise<void>((resolve, reject) => {
        const req = indexedDB.open('study-portal')
        req.onerror = () => reject(req.error)
        req.onsuccess = () => {
          const db = req.result
          const tx = db.transaction(['profiles'], 'readwrite')
          tx.objectStore('profiles').put(profile)
          tx.oncomplete = () => { db.close(); resolve() }
          tx.onerror = () => { db.close(); reject(tx.error) }
        }
      })
      localStorage.setItem('study-portal:active-profile', id)
    },
    { id, nickname, classId },
  )

  await page.goto('/home')
  await expect(page.getByRole('heading', { name: new RegExp(nickname) })).toBeVisible()
}

/** Scrolls a control to the middle of the screen first, clear of the sticky top bar and bottom nav. */
export async function tap(page: Page, target: Locator) {
  await target.evaluate((element) => element.scrollIntoView({ block: 'center' }))
  await target.click()
}

/** On phones the practice pane sits behind the "Practise" tab; on laptops both panes show together. */
export async function openPractice(page: Page) {
  // The panes only exist once the lesson session is on screen (not while a summary is showing).
  await page.locator('.player__panes').waitFor()
  const practiseTab = page.getByRole('tab', { name: 'Practise' })
  if (await practiseTab.isVisible() && (await practiseTab.getAttribute('aria-selected')) !== 'true') {
    await practiseTab.click()
  }
}

export async function chooseOption(page: Page, name: string) {
  const radio = page.getByRole('radio', { name, exact: true })
  // The real control is clipped to a pixel; learners tap the option card around it.
  await radio.locator('..').click()
  await expect(radio).toBeChecked()
}

export async function checkAnswer(page: Page, label: 'Check answer' | 'Try again' = 'Check answer') {
  await page.getByRole('button', { name: label }).click()
}

export async function clickNext(page: Page, label = 'Next') {
  await page.getByRole('button', { name: label, exact: true }).click()
}

/** Answers the six questions of "Find the main idea" (the first B4 English lesson). */
export async function answerMainIdeaLesson(
  page: Page,
  options: { missFirst?: boolean; workedOnSecond?: boolean } = {},
) {
  // Question 1: multiple choice.
  await openPractice(page)
  await expect(page.getByRole('heading', { name: /Which question helps you find the main idea/ })).toBeVisible()
  await chooseOption(page, 'How many words are in the paragraph?')
  if (options.missFirst) {
    await checkAnswer(page)
    await expect(page.getByText('Not quite yet. Have another look.')).toBeVisible()
    await expect(page.getByText(/Think about the question that asks for the big thing/)).toBeVisible()
    await chooseOption(page, 'What is this paragraph mostly about?')
    await checkAnswer(page, 'Try again')
  } else {
    await chooseOption(page, 'What is this paragraph mostly about?')
    await checkAnswer(page)
  }
  await expect(page.getByText('Yes, that is right!')).toBeVisible()
  await clickNext(page)

  // Question 2: true or false.
  await openPractice(page)
  await expect(page.getByRole('heading', { name: /A paragraph usually has one main idea/ })).toBeVisible()
  if (options.workedOnSecond) {
    await chooseOption(page, 'False')
    await checkAnswer(page)
    await expect(page.getByText('Not quite yet. Have another look.')).toBeVisible()
    await checkAnswer(page, 'Try again')
    await expect(page.getByText('Let’s look at this one together')).toBeVisible()
    await expect(page.getByText('The answer: True')).toBeVisible()
  } else {
    await chooseOption(page, 'True')
    await checkAnswer(page)
    await expect(page.getByText('Yes, that is right!')).toBeVisible()
  }
  await clickNext(page)

  // Question 3: fill the blank.
  await openPractice(page)
  await expect(page.getByRole('heading', { name: /are called/ })).toBeVisible()
  await page.getByLabel('Your answer').fill('details')
  await checkAnswer(page)
  await expect(page.getByText('Yes, that is right!')).toBeVisible()
  await clickNext(page)

  // Question 4: multiple choice.
  await openPractice(page)
  await chooseOption(page, 'Kofi takes care of his bicycle.')
  await checkAnswer(page)
  await expect(page.getByText('Yes, that is right!')).toBeVisible()
  await clickNext(page)

  // Question 5: match the pairs (second reading part starts here).
  await openPractice(page)
  await expect(page.getByRole('heading', { name: /Match each detail/ })).toBeVisible()
  await page.getByRole('button', { name: 'He washes it', exact: true }).click()
  await page.getByRole('button', { name: 'keeps it clean', exact: true }).click()
  await page.getByRole('button', { name: 'He oils the chain', exact: true }).click()
  await page.getByRole('button', { name: 'keeps it moving smoothly', exact: true }).click()
  await page.getByRole('button', { name: 'He checks the brakes', exact: true }).click()
  await page.getByRole('button', { name: 'keeps him safe', exact: true }).click()
  await checkAnswer(page)
  await expect(page.getByText('Yes, that is right!')).toBeVisible()
  await clickNext(page)

  // Question 6: put the steps in order.
  await openPractice(page)
  await expect(page.getByRole('heading', { name: /Put the steps for finding a main idea in order/ })).toBeVisible()
  for (const step of ['Read the whole paragraph', 'Ask what it is mostly about', 'Say the big idea in your own words', 'Check that the details support it']) {
    await page.getByRole('button', { name: step, exact: true }).click()
  }
  await checkAnswer(page)
  await expect(page.getByText('Yes, that is right!')).toBeVisible()
  await clickNext(page, 'Finish lesson')
}
