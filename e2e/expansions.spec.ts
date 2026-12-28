import { expect, test } from '@playwright/test'
import { createFirstProfile } from './helpers'
test('prepares, downloads and installs a checked lesson pack', async ({ page }) => {
  await createFirstProfile(page)
  await page.getByRole('link', { name: 'Offline lesson packs', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Offline lesson packs', exact: true })).toBeVisible()
  await page.getByRole('checkbox').first().check()
  await page.getByRole('button', { name: 'Prepare 1 lessons' }).click()
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download prepared pack' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe('study-B4-lessons.json')
  const filePath = await download.path()
  expect(filePath).toBeTruthy()
  await page.getByLabel('Lesson pack file').setInputFiles(filePath!)
  await expect(page.getByRole('status')).toContainText('Integrity checked: 1 text lessons')
  await page.getByRole('button', { name: 'Install checked pack', exact: true }).click()
  await expect(page.getByRole('status')).toContainText('1 lessons installed')
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Offline lesson packs', exact: true })).toBeVisible()
})
test('requires guardian sign-in and does not expose private progress anonymously', async ({ page }) => {
  await page.goto('/guardian')
  await expect(page.getByRole('heading', { name: 'Guardian view', exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Sign in', exact: true })).toBeVisible()
  await expect(page.getByText('Your learner’s progress', { exact: true })).not.toBeVisible()
})
test('downloads an escaped printable certificate from a private API fixture', async ({ page }) => {
  // UI delivery only: the fixture is not evidence of live administrator issuance.
  await page.route('**/api/expansion/certificates', route => route.fulfill({ json: { ok: true, certificates: [{ id: 'test-certificate', title: 'Maths <review>', class_id: 'B4', subject_id: 'maths', score: 80, issued_at: '2026-12-28T10:00:00.000Z' }] } }))
  await createFirstProfile(page)
  await page.getByRole('link', { name: 'Certificates', exact: true }).click()
  await page.getByRole('button', { name: 'View certificate', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Certificate of achievement', exact: true })).toBeVisible()
  const promise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download printable certificate', exact: true }).click()
  const download = await promise
  expect(download.suggestedFilename()).toBe('study-certificate-test-certificate.html')
})
