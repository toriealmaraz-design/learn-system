import { expect, test } from '@playwright/test'
import { createFirstProfile } from './helpers'

test.describe('course player', () => {
  test('renders the sample course and updates progress when a lesson is marked done', async ({ page }) => {
    await createFirstProfile(page, { nickname: 'Test Learner' })
    await page.goto('/courses')
    await page.getByRole('link', { name: 'Start course' }).click()
    await expect(page).toHaveURL(/\/course\/sample-digital-marketing/)

    await expect(page.getByRole('heading', { name: 'Digital Marketing Basics' }).first()).toBeVisible()
    await expect(page.locator('iframe')).toBeVisible()
    await expect(page.getByText(/0\/6 lessons/).first()).toBeVisible()

    await page.getByRole('button', { name: 'Done' }).first().click()
    await expect(page.getByText(/1\/6 lessons/).first()).toBeVisible()
    await expect(page.getByText('Completed').first()).toBeVisible()
  })

  test('Q&A tab lets a learner post a question', async ({ page }) => {
    await createFirstProfile(page, { nickname: 'Test Learner' })
    await page.goto('/course/sample-digital-marketing')

    await page.getByRole('button', { name: 'Q&A' }).click()
    await page.getByPlaceholder('Ask a question about this lesson...').fill('What is SEO?')
    await page.getByRole('button', { name: 'Post question' }).click()
    await expect(page.getByText('What is SEO?')).toBeVisible()
  })

  test('Announcements tab shows the empty state for a student', async ({ page }) => {
    await createFirstProfile(page, { nickname: 'Test Learner' })
    await page.goto('/course/sample-digital-marketing')

    await page.locator('.cp-tab', { hasText: 'Announcements' }).click()
    await expect(page.getByText('No announcements yet.')).toBeVisible()
  })

  test('AI widget opens and returns the not-connected answer', async ({ page }) => {
    await createFirstProfile(page, { nickname: 'Test Learner' })
    await page.goto('/course/sample-digital-marketing')

    await page.getByRole('button', { name: 'Open Nexus AI' }).click()
    await expect(page.getByRole('dialog', { name: 'Nexus AI' })).toBeVisible()

    await page.getByPlaceholder('Ask a question...').fill('Hello')
    await page.getByRole('button', { name: 'Send' }).click()
    await expect(page.getByText(/not connected to an AI service|Could not answer|Could not reach the tutor/i)).toBeVisible()
  })

  test('Next Lesson button moves to the next lesson', async ({ page }) => {
    await createFirstProfile(page, { nickname: 'Test Learner' })
    await page.goto('/course/sample-digital-marketing')

    await expect(page.getByRole('heading', { name: 'What is digital marketing?' }).first()).toBeVisible()
    await page.getByRole('button', { name: 'Next Lesson' }).click()
    await expect(page.getByRole('heading', { name: 'The marketing funnel' })).toBeVisible()
  })
})