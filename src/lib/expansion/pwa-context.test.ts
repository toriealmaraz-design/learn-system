import { expect, it } from 'vitest'
import { shouldDisableAppWorker } from './pwa-context'
it('disables application workers in development, previews, iframes and the kill switch', () => {
  expect(shouldDisableAppWorker(false, 'localhost', false, '')).toBe(true)
  expect(shouldDisableAppWorker(true, 'id-preview--project.lovable.app', false, '')).toBe(true)
  expect(shouldDisableAppWorker(true, 'preview-v2--project.gpt-eng.com', false, '')).toBe(true)
  expect(shouldDisableAppWorker(true, 'project--abc-dev.lovable.app', false, '')).toBe(true)
  expect(shouldDisableAppWorker(true, 'app.example.com', true, '')).toBe(true)
  expect(shouldDisableAppWorker(true, 'app.example.com', false, '?sw=off')).toBe(true)
})
it('keeps real published domains and production localhost eligible for offline use', () => {
  expect(shouldDisableAppWorker(true, 'school.example.com', false, '')).toBe(false)
  expect(shouldDisableAppWorker(true, 'preview-v2--school.example.com', false, '')).toBe(false)
  expect(shouldDisableAppWorker(true, 'localhost', false, '')).toBe(false)
})
