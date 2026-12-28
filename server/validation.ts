import { z } from 'zod'

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email('Enter a valid email address')
  .max(254)

/** NIST SP 800-63B: favour length over composition rules; block a few very common passwords. */
const COMMON_PASSWORDS = new Set([
  'password', 'password123', '123456789', '12345678', 'qwerty123', 'letmein123',
  'admin12345', 'welcome123', 'iloveyou12', 'abc123456', 'passw0rd123',
])

export const passwordSchema = z
  .string()
  .min(10, 'Use at least 10 characters')
  .max(128, 'Keep the password under 128 characters')
  .refine((value) => !COMMON_PASSWORDS.has(value.toLowerCase()), {
    message: 'Choose a less common password',
  })

export const signupSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  consent: z.literal(true, { error: 'Please confirm you are the parent or guardian' }),
})

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(128),
})

export const recoverSchema = z.object({
  email: emailSchema,
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{8,20}$/, 'Enter a recovery code'),
  newPassword: passwordSchema,
})

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: passwordSchema,
})

export const nicknameSchema = z.string().trim().min(1).max(20)
export const classIdSchema = z.enum(['B1','B2','B3','B4','B5','B6','B7','B8','B9','SHS1','SHS2','SHS3'])
export const avatarIdSchema = z.enum(['sun', 'sea', 'leaf', 'sky', 'plum', 'clay'])

export const assignmentSchema = z.object({
  id: z.string().min(1).max(80),
  childProfileId: z.string().min(1).max(80),
  lessonId: z.string().min(1).max(120),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  note: z.string().trim().max(240).optional(),
  completed: z.boolean().optional(),
})

/** Snapshot size cap: 8 MB of JSON is plenty for two children's full history. */
export const MAX_SYNC_BYTES = 8 * 1024 * 1024

export const syncEnvelopeSchema = z.object({
  app: z.literal('study-portal'),
  version: z.literal(1),
  exportedAt: z.string().datetime(),
  data: z.looseObject({
    profiles: z.array(z.looseObject({ id: z.string().min(1).max(80), nickname: z.string().max(20), avatarId: z.string().max(40), classId: classIdSchema })),
    progress: z.array(z.unknown()),
    attempts: z.array(z.unknown()),
    review: z.array(z.unknown()),
    activity: z.array(z.unknown()),
    badges: z.array(z.unknown()),
    typing: z.array(z.unknown()),
    coding: z.array(z.unknown()),
    datalab: z.array(z.unknown()),
    surveys: z.array(z.unknown()),
    settings: z.array(z.unknown()),
    customLessons: z.array(z.unknown()),
    statusOverrides: z.array(z.unknown()),
    materials: z.array(z.unknown()).optional(),
    assignments: z.array(z.unknown()).optional(),
  }),
})

export const assignmentInputSchema = z.object({
  id: z.string().min(1).max(80),
  childProfileId: z.string().min(1).max(80),
  lessonId: z.string().min(1).max(120),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  note: z.string().trim().max(240).optional(),
  completed: z.boolean().optional(),
})

export const schoolClassSchema = z.object({
  name: z.string().trim().min(1, 'Class name is required').max(80, 'Keep the class name under 80 characters'),
  level: classIdSchema,
})

export const pupilClassCodeSchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9]{1,4}-[A-Za-z0-9]{3,8}$/, 'Enter the class code your teacher gave you')
  .transform((value) => value.toUpperCase())

export const pupilJoinSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name').max(80, 'That name is too long'),
  username: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9._-]{3,20}$/, 'Use 3–20 letters, numbers, dots, dashes or underscores for your username')
    .transform((value) => value.toLowerCase()),
  password: z.string().min(6, 'Use at least 6 characters').max(128, 'Keep the password under 128 characters'),
  guardianConsent: z.literal(true, { error: 'Please confirm your parent or guardian agrees' }),
  // Onboarding answers — replace the old class-code requirement.
  level: classIdSchema.default('B4'),
  subjects: z.array(z.string().trim().min(1).max(30)).max(6).default([]),
  goal: z.string().trim().max(80).default(''),
})
