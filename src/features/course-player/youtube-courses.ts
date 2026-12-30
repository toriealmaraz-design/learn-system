import type { StructuredCourse } from './types'
import { saveStructuredCourse, getStructuredCourse } from './storage'

export const YOUTUBE_COURSES: StructuredCourse[] = [
  {
    id: 'yt-primary-basics',
    title: 'Primary Basics: Numbers and Words',
    description: 'Free lessons for Primary 1-3 covering counting, reading and simple science. Built from free YouTube videos.',
    createdAt: new Date().toISOString(),
    modules: [
      {
        id: 'm1', title: 'Week 1: Numbers 1 to 20', lessons: [
          { id: 'p1', title: 'Counting objects', type: 'VIDEO', duration: '5 min', videoUrl: 'https://www.youtube.com/watch?v=Hw9f2dARxus', content: '<p>Count objects one by one and match the number.</p>' },
          { id: 'p2', title: 'Number words', type: 'TEXT', duration: '3 min', content: '<p>Write number words from one to twenty.</p>' },
          { id: 'p3', title: 'Quick check', type: 'QUIZ', duration: '2 min', quiz: { questions: [{ id: 'q1', question: 'How many fingers on two hands?', options: ['5', '10', '20'], answer: 1 }] } },
        ],
      },
      {
        id: 'm2', title: 'Week 2: Reading simple words', lessons: [
          { id: 'p4', title: 'Letter sounds', type: 'VIDEO', duration: '6 min', videoUrl: 'https://www.youtube.com/watch?v=-ksblMiliA8', content: '<p>Learn letter sounds and blend them into words.</p>' },
        ],
      },
    ],
  },
  {
    id: 'yt-upper-primary',
    title: 'Upper Primary: Maths and Science',
    description: 'Lessons for Primary 4-6 on fractions, plants and data. Free YouTube videos and checks.',
    createdAt: new Date().toISOString(),
    modules: [
      {
        id: 'm1', title: 'Week 1: Fractions', lessons: [
          { id: 'u1', title: 'What is a fraction?', type: 'VIDEO', duration: '7 min', videoUrl: 'https://www.youtube.com/watch?v=yT1WuyxTCmo', content: '<p>A fraction is a part of a whole.</p>' },
          { id: 'u2', title: 'Adding fractions', type: 'TEXT', duration: '4 min', content: '<p>Add fractions with the same denominator.</p>' },
          { id: 'u3', title: 'Check', type: 'QUIZ', duration: '3 min', quiz: { questions: [{ id: 'q1', question: '1/4 + 1/4 = ?', options: ['1/2', '1/8', '2/4'], answer: 0 }] } },
        ],
      },
      {
        id: 'm2', title: 'Week 2: Plants', lessons: [
          { id: 'u4', title: 'Parts of a plant', type: 'VIDEO', duration: '5 min', videoUrl: 'https://www.youtube.com/watch?v=p3St51F4kE8', content: '<p>Roots, stem, leaves and flowers.</p>' },
        ],
      },
    ],
  },
  {
    id: 'yt-jhs-core',
    title: 'JHS Core: English, Maths and Science',
    description: 'Lessons for JHS 1-3 aligned to NaCCA/GES. Free YouTube videos and quizzes.',
    createdAt: new Date().toISOString(),
    modules: [
      {
        id: 'm1', title: 'Week 1: Algebra basics', lessons: [
          { id: 'j1', title: 'Variables and expressions', type: 'VIDEO', duration: '8 min', videoUrl: 'https://www.youtube.com/watch?v=NybHckSEQBI', content: '<p>Use letters to stand for unknown numbers.</p>' },
          { id: 'j2', title: 'Solving equations', type: 'TEXT', duration: '5 min', content: '<p>Keep both sides equal when solving.</p>' },
          { id: 'j3', title: 'Quiz', type: 'QUIZ', duration: '3 min', quiz: { questions: [{ id: 'q1', question: 'Solve x + 3 = 7', options: ['3', '4', '7'], answer: 1 }] } },
        ],
      },
      {
        id: 'm2', title: 'Week 2: Comprehension', lessons: [
          { id: 'j4', title: 'Reading for meaning', type: 'VIDEO', duration: '6 min', videoUrl: 'https://www.youtube.com/watch?v=n9lDqCO0pBQ', content: '<p>Read the whole passage before answering.</p>' },
        ],
      },
    ],
  },
  {
    id: 'yt-shs-stem',
    title: 'SHS STEM: Physics and ICT',
    description: 'Lessons for SHS 1-3 on motion and basic programming. Free YouTube videos.',
    createdAt: new Date().toISOString(),
    modules: [
      {
        id: 'm1', title: 'Week 1: Motion', lessons: [
          { id: 's1', title: 'Speed and velocity', type: 'VIDEO', duration: '9 min', videoUrl: 'https://www.youtube.com/watch?v=rZo8-ihCA9E', content: '<p>Speed is distance over time.</p>' },
          { id: 's2', title: 'Acceleration', type: 'TEXT', duration: '4 min', content: '<p>Acceleration is change in velocity over time.</p>' },
        ],
      },
      {
        id: 'm2', title: 'Week 2: Programming basics', lessons: [
          { id: 's3', title: 'What is code?', type: 'VIDEO', duration: '7 min', videoUrl: 'https://www.youtube.com/watch?v=PkZNo7MFNFg', content: '<p>Code tells a computer what to do.</p>' },
          { id: 's4', title: 'Check', type: 'QUIZ', duration: '3 min', quiz: { questions: [{ id: 'q1', question: 'A variable stores:', options: ['A value', 'A picture', 'A sound'], answer: 0 }] } },
        ],
      },
    ],
  },
]

export function seedYouTubeCourses() {
  for (const course of YOUTUBE_COURSES) {
    if (!getStructuredCourse(course.id)) saveStructuredCourse(course)
  }
}