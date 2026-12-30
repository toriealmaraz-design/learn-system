import type { StructuredCourse } from './types'

export const SAMPLE_COURSE_ID = 'sample-digital-marketing'

export const sampleCourse: StructuredCourse = {
  id: SAMPLE_COURSE_ID,
  title: 'Digital Marketing Basics',
  description:
    'Learn the core skills of digital marketing: SEO, social media, email and analytics. Short lessons with videos, reading and quick checks.',
  createdAt: new Date().toISOString(),
  modules: [
    {
      id: 'm1',
      title: 'Introduction to Digital Marketing',
      lessons: [
        {
          id: 'l1',
          title: 'What is digital marketing?',
          type: 'VIDEO',
          duration: '6 min',
          videoUrl: 'https://www.youtube.com/watch?v=nU-IIXBWlS4',
          content:
            '<p>Digital marketing uses online channels to reach and engage customers. It includes search, social, email and paid ads.</p>',
        },
        {
          id: 'l2',
          title: 'The marketing funnel',
          type: 'TEXT',
          duration: '4 min',
          content:
            '<p>The funnel has three stages: awareness, consideration and conversion. Each stage needs different content and channels.</p>',
        },
        {
          id: 'l3',
          title: 'Check your understanding',
          type: 'QUIZ',
          duration: '3 min',
          quiz: {
            questions: [
              {
                id: 'q1',
                question: 'Which stage of the funnel is about turning visitors into customers?',
                options: ['Awareness', 'Consideration', 'Conversion', 'Retention'],
                answer: 2,
              },
            ],
          },
        },
      ],
    },
    {
      id: 'm2',
      title: 'Search Engine Optimisation (SEO)',
      lessons: [
        {
          id: 'l4',
          title: 'How search engines work',
          type: 'VIDEO',
          duration: '7 min',
          videoUrl: 'https://www.youtube.com/watch?v=hF515-0Tduk',
          content: '<p>Search engines crawl, index and rank pages. Good SEO helps your pages appear higher in results.</p>',
        },
        {
          id: 'l5',
          title: 'Keywords and content',
          type: 'TEXT',
          duration: '5 min',
          content:
            '<p>Choose keywords people actually search for. Write helpful content that answers the search intent.</p>',
        },
      ],
    },
    {
      id: 'm3',
      title: 'Social Media Marketing',
      lessons: [
        {
          id: 'l6',
          title: 'Choosing platforms',
          type: 'VIDEO',
          duration: '5 min',
          videoUrl: 'https://www.youtube.com/watch?v=I2pwcAVonKI',
          content: '<p>Pick platforms where your audience spends time. Focus on one or two before expanding.</p>',
        },
      ],
    },
  ],
}