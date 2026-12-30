import { expect, test } from '@playwright/test'
import { createFirstProfile } from './helpers'

test.describe('single sign-in / sign-up page', () => {
  test('a learner profile lands on the dashboard and survives a reload', async ({ page }) => {
    await createFirstProfile(page, { nickname: 'Ama' })
    await expect(page).toHaveURL(/\/home$/)

    await page.reload()
    await expect(page.getByRole('heading', { name: /Welcome, Ama/ })).toBeVisible()
    await expect(page).not.toHaveURL(/\/signin|\/setup/)
  })

  test('/setup redirects to sign-in (no local learner setup page)', async ({ page }) => {
    await page.goto('/setup')
    await expect(page).toHaveURL(/\/signin/)
  })

  test('everyone uses one page with Sign in and Create account tabs', async ({ page }) => {
    await page.goto('/signin')
    await expect(page.getByRole('heading', { name: 'Welcome' })).toBeVisible()
    await expect(page.getByRole('tab', { name: 'Sign in' })).toBeVisible()
    await expect(page.getByRole('tab', { name: 'Create account' })).toBeVisible()
    await expect(page.getByText('No class code needed')).toBeVisible()

    await page.getByRole('tab', { name: 'Create account' }).click()
    await expect(page.getByLabel('Full name')).toBeVisible()
    await expect(page.getByLabel('Username')).toBeVisible()
    await expect(page.getByLabel('Password')).toBeVisible()
    await expect(page.getByText('A few quick questions (optional)')).toBeVisible()
    await expect(page.getByText('Class code', { exact: true })).toHaveCount(0)

    await page.goto('/join')
    await expect(page).toHaveURL(/\/signin/)
    await page.goto('/admin/signin')
    await expect(page).toHaveURL(/\/signin/)
  })

  test('a signed-in learner can sign out and is returned to sign-in', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await page.evaluate(() => {
      localStorage.setItem('study-portal:pupil-session', JSON.stringify({
        id: 'pup_abc123',
        username: 'ama.m',
        fullName: 'Ama Mensah',
        level: 'B4',
        subjects: ['Maths'],
        goal: 'practice',
      }))
    })
    await createFirstProfile(page, { nickname: 'Ama' })
    await page.goto('/progress')
    await page.getByRole('button', { name: 'Sign out' }).click()

    await expect(page).toHaveURL(/\/signin$/)
    const session = await page.evaluate(() => localStorage.getItem('study-portal:pupil-session'))
    expect(session).toBeNull()
  })
})
