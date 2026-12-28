import { z } from 'zod'

export const questionSchema = z.object({
  id: z.string().min(1).max(80), prompt: z.string().trim().min(1).max(2000),
  options: z.array(z.string().trim().min(1).max(500)).min(2).max(5),
  answer: z.number().int().min(0),
}).refine(q => q.answer < q.options.length && new Set(q.options).size === q.options.length, 'Invalid answer or duplicate options')
export const assessmentSchema = z.object({
  title: z.string().trim().min(1).max(120), kind: z.enum(['unit', 'term']),
  classId: z.enum(['B4', 'B7']), subjectId: z.enum(['english', 'maths', 'science', 'computing']),
  unitId: z.string().trim().max(100), opensAt: z.string().datetime(), closesAt: z.string().datetime(),
  durationMinutes: z.number().int().min(1).max(120),
  questions: z.array(questionSchema).min(1).max(60),
}).refine(t => Date.parse(t.closesAt) > Date.parse(t.opensAt), 'Closing time must follow opening time')
  .refine(t => t.kind !== 'unit' || t.unitId.length > 0, 'Unit tests require a unit')
  .refine(t => new Set(t.questions.map(q => q.id)).size === t.questions.length, 'Question IDs must be unique')
export type Assessment = z.infer<typeof assessmentSchema>
export function publicAssessment(test: Assessment) {
  return { ...test, questions: test.questions.map(({ id, prompt, options }) => ({ id, prompt, options })) }
}
export function markAssessment(test: Assessment, answers: Record<string, number>) {
  const correct = test.questions.filter(q => answers[q.id] === q.answer).length
  return { correct, total: test.questions.length, score: Math.round(correct / test.questions.length * 100) }
}
export function canStart(test: Assessment, now: number, classId: string) {
  return classId === test.classId && now >= Date.parse(test.opensAt) && now < Date.parse(test.closesAt)
}
export function deadline(test: Assessment, startedAt: string) {
  return Math.min(Date.parse(test.closesAt), Date.parse(startedAt) + test.durationMinutes * 60_000)
}
export function certificateEligible(attempt: { score: number | null; reviewedAt: string | null; submittedAt: string | null }) {
  return attempt.submittedAt !== null && attempt.reviewedAt !== null && attempt.score !== null && attempt.score >= 70
}
export function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
}
