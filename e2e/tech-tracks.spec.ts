import { expect, test } from '@playwright/test'
import { createFirstProfile, tap } from './helpers'

test.describe('tech track', () => {
  test('coding playground: a B4 block puzzle is solved and marked passed', async ({ page }) => {
    await createFirstProfile(page, { nickname: 'Code Kid', classId: 'B4' })
    await page.goto('/tech/coding')

    await expect(page.getByRole('heading', { name: 'Block puzzles' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Straight to the flag' })).toBeVisible()

    const addForward = page.getByRole('button', { name: 'Move forward', exact: true })
    for (let step = 0; step < 5; step += 1) await tap(page, addForward)
    await tap(page, page.getByRole('button', { name: 'Run program' }))

    await expect(page.locator('.check--passed')).toContainText('Reach the flag')
    await expect(page.locator('.coding__challenge-head')).toContainText('Passed')

    // The next challenge switches over cleanly.
    await tap(page, page.getByRole('button', { name: /Next challenge: Turn the corner/ }))
    await expect(page.getByRole('heading', { name: 'Turn the corner' })).toBeVisible()
    await expect(page.getByText(/The robot starts at column 1, row 1 facing east/)).toBeAttached()
  })

  test('typing trainer: home row stage is passed at 100% accuracy', async ({ page }) => {
    await createFirstProfile(page, { nickname: 'Typer', classId: 'B4' })
    await page.goto('/tech/typing')

    await expect(page.getByRole('heading', { name: 'Typing trainer' })).toBeVisible()
    await page.getByRole('button', { name: /^Home row/ }).click()
    await expect(page.getByRole('heading', { name: 'Home row', level: 1 })).toBeVisible()

    const box = page.getByLabel('Type the text you see above')
    for (const drill of ['asdf jkl;', 'dad sad lad', 'fall had all', 'ask a lad; add a salad']) {
      await box.click()
      await page.keyboard.type(drill, { delay: 5 })
    }

    await expect(page.getByRole('heading', { name: 'Stage passed!' })).toBeVisible()
    await expect(page.getByText('100% accuracy')).toBeVisible()
    await expect(page.getByRole('button', { name: /Start Top row/ })).toBeVisible()
  })

  test('data lab: tally counts are checked and the activity completes', async ({ page }) => {
    await createFirstProfile(page, { nickname: 'Data Kid', classId: 'B4' })
    await page.goto('/tech/data-lab')

    await expect(page.getByRole('heading', { name: 'Data lab' })).toBeVisible()
    await page.getByRole('button', { name: /Tally the fruit stall/ }).click()
    await expect(page.getByText('Practice data').first()).toBeVisible()

    const inputs = page.locator('.tally-row__input')
    await inputs.nth(0).fill('8')
    await inputs.nth(1).fill('5')
    await inputs.nth(2).fill('6')
    await inputs.nth(3).fill('3')
    await page.getByRole('button', { name: 'Check counts' }).click()

    await expect(page.getByText('Every count is right. Activity complete!')).toBeVisible()
    await page.getByRole('button', { name: /Next activity/ }).click()
    await expect(page.getByRole('heading', { name: 'Build a bar chart of attendance' })).toBeVisible()
  })
})
