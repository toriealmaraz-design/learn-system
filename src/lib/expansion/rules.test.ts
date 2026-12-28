import { describe, expect, it } from 'vitest'
import { assessmentSchema, canStart, certificateEligible, deadline, escapeHtml, markAssessment, publicAssessment, type Assessment } from './rules'
const test: Assessment = { title: 'Teacher test', kind: 'unit', classId: 'B4', subjectId: 'maths', unitId: 'number', opensAt: '2026-12-28T10:00:00.000Z', closesAt: '2026-12-28T11:00:00.000Z', durationMinutes: 10, questions: [{ id: 'q1', prompt: 'One plus one?', options: ['Two', 'Three'], answer: 0 }, { id: 'q2', prompt: 'Two plus one?', options: ['Two', 'Three'], answer: 1 }] }
describe('Assessment rules', () => {
  it('counts every question once, including unanswered questions', () => expect(markAssessment(test, { q1: 0 })).toEqual({ correct: 1, total: 2, score: 50 }))
  it('does not count unknown question IDs', () => expect(markAssessment(test, { forged: 0 })).toEqual({ correct: 0, total: 2, score: 0 }))
  it('marks all correct answers as 100%', () => expect(markAssessment(test, { q1: 0, q2: 1 }).score).toBe(100))
  it('does not expose answer keys to learners', () => expect(publicAssessment(test).questions[0]).not.toHaveProperty('answer'))
  it('rejects invalid answer indexes', () => expect(assessmentSchema.safeParse({ ...test, questions: [{ ...test.questions[0], answer: 9 }] }).success).toBe(false))
  it('rejects duplicate question IDs', () => expect(assessmentSchema.safeParse({ ...test, questions: [test.questions[0], test.questions[0]] }).success).toBe(false))
  it('rejects a unit test without a unit', () => expect(assessmentSchema.safeParse({ ...test, unitId: '' }).success).toBe(false))
  it('rejects reversed schedule dates', () => expect(assessmentSchema.safeParse({ ...test, closesAt: test.opensAt }).success).toBe(false))
  it('opens exactly on the opening time', () => expect(canStart(test, Date.parse(test.opensAt), 'B4')).toBe(true))
  it('does not start before opening', () => expect(canStart(test, Date.parse(test.opensAt) - 1, 'B4')).toBe(false))
  it('does not start at closing', () => expect(canStart(test, Date.parse(test.closesAt), 'B4')).toBe(false))
  it('rejects another class', () => expect(canStart(test, Date.parse(test.opensAt), 'B7')).toBe(false))
  it('keeps the timer anchored to the original start', () => expect(deadline(test, test.opensAt)).toBe(Date.parse(test.opensAt) + 600000))
  it('caps time at the test closing date', () => expect(deadline(test, '2026-12-28T10:59:00.000Z')).toBe(Date.parse(test.closesAt)))
  it('requires reviewed and submitted progress for certificates', () => expect(certificateEligible({ score: 100, reviewedAt: null, submittedAt: test.opensAt })).toBe(false))
  it('requires at least 70% for a verified certificate', () => { expect(certificateEligible({ score: 69, reviewedAt: test.closesAt, submittedAt: test.opensAt })).toBe(false); expect(certificateEligible({ score: 70, reviewedAt: test.closesAt, submittedAt: test.opensAt })).toBe(true) })
  it('does not certify unsubmitted records', () => expect(certificateEligible({ score: 100, reviewedAt: test.closesAt, submittedAt: null })).toBe(false))
  it('escapes untrusted names and titles in certificate HTML', () => expect(escapeHtml('<script>"a"&\'b\'</script>')).toBe('&lt;script&gt;&quot;a&quot;&amp;&#39;b&#39;&lt;/script&gt;'))
})
