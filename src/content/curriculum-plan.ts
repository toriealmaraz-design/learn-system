export type TermPlan = {
  term: string
  weeks: { week: number; focus: string; activities: string[] }[]
}

export const THREE_MONTH_PLAN: TermPlan = {
  term: 'Term 1 (3 months / 12 weeks)',
  weeks: [
    { week: 1, focus: 'Foundations and routines', activities: ['Diagnostic review', 'Core literacy/numeracy baseline', 'Set learning goals'] },
    { week: 2, focus: 'Reading and number sense', activities: ['Comprehension practice', 'Place value/number operations', 'Science observation'] },
    { week: 3, focus: 'Grammar and operations', activities: ['Sentence building', 'Addition/subtraction or algebra basics', 'Computing basics'] },
    { week: 4, focus: 'Understanding texts and problem solving', activities: ['Main idea/details', 'Word problems', 'Hands-on science'] },
    { week: 5, focus: 'Writing and measurement', activities: ['Paragraph writing', 'Measurement/data', 'Digital safety'] },
    { week: 6, focus: 'Review and mastery check', activities: ['Practice quiz', 'Remedial support', 'Project/activity'] },
    { week: 7, focus: 'Application', activities: ['Real-life reading', 'Applied maths', 'Experiment/coding task'] },
    { week: 8, focus: 'Communication and reasoning', activities: ['Speaking/listening', 'Reasoning skills', 'Science investigation'] },
    { week: 9, focus: 'Digital and data skills', activities: ['Typing/coding', 'Charts/data', 'Research skills'] },
    { week: 10, focus: 'Project week', activities: ['Mini project', 'Presentation', 'Peer feedback (teacher/parent guided)'] },
    { week: 11, focus: 'Revision', activities: ['Spaced review', 'Weak-topic practice', 'Past questions style'] },
    { week: 12, focus: 'Assessment and next-term plan', activities: ['End-of-term assessment', 'Progress report', 'Set next goals'] },
  ],
}
