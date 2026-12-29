export interface QuizQuestion {
  id: string
  subject: 'maths' | 'english' | 'science' | 'social'
  exam: 'BECE' | 'WASSCE'
  question: string
  options: string[]
  answer: number
  explanation: string
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  { id: 'm1', subject: 'maths', exam: 'BECE', question: 'What is 1/2 + 1/4?', options: ['1/4', '2/4', '3/4', '1'], answer: 2, explanation: '1/2 = 2/4, so 2/4 + 1/4 = 3/4.' },
  { id: 'm2', subject: 'maths', exam: 'BECE', question: 'Solve: 3x = 12. What is x?', options: ['3', '4', '5', '6'], answer: 1, explanation: 'Divide both sides by 3: x = 4.' },
  { id: 'm3', subject: 'maths', exam: 'BECE', question: 'What is 15% of 200?', options: ['20', '25', '30', '35'], answer: 2, explanation: '15/100 × 200 = 30.' },
  { id: 'm4', subject: 'maths', exam: 'WASSCE', question: 'If a = 2 and b = 3, what is a² + b²?', options: ['5', '9', '13', '25'], answer: 2, explanation: '4 + 9 = 13.' },
  { id: 'm5', subject: 'maths', exam: 'WASSCE', question: 'What is the area of a circle with radius 7? (π = 22/7)', options: ['44', '154', '308', '616'], answer: 1, explanation: 'πr² = (22/7)×49 = 154.' },
  { id: 'm6', subject: 'maths', exam: 'BECE', question: 'Which is the largest: 0.5, 1/2, 50%?', options: ['0.5', '1/2', '50%', 'They are equal'], answer: 3, explanation: 'All three represent the same value.' },
  { id: 'e1', subject: 'english', exam: 'BECE', question: 'Choose the correct plural: leaf', options: ['leafs', 'leaves', 'leafes', 'leaf'], answer: 1, explanation: 'The plural of leaf is leaves.' },
  { id: 'e2', subject: 'english', exam: 'BECE', question: 'Identify the noun: "The dog runs fast."', options: ['runs', 'fast', 'dog', 'the'], answer: 2, explanation: 'Dog is a noun.' },
  { id: 'e3', subject: 'english', exam: 'BECE', question: 'Which word is an adjective? "The tall boy ran."', options: ['tall', 'boy', 'ran', 'the'], answer: 0, explanation: 'Tall describes the boy.' },
  { id: 'e4', subject: 'english', exam: 'WASSCE', question: 'Choose the synonym of "happy":', options: ['sad', 'joyful', 'angry', 'tired'], answer: 1, explanation: 'Joyful means happy.' },
  { id: 'e5', subject: 'english', exam: 'WASSCE', question: 'Which sentence is correct?', options: ['He go to school.', 'He goes to school.', 'He going to school.', 'He gone to school.'], answer: 1, explanation: 'Third person singular takes "goes".' },
  { id: 's1', subject: 'science', exam: 'BECE', question: 'Which part of a plant absorbs water?', options: ['Leaves', 'Stem', 'Roots', 'Flowers'], answer: 2, explanation: 'Roots absorb water and minerals.' },
  { id: 's2', subject: 'science', exam: 'BECE', question: 'What gas do plants take in during photosynthesis?', options: ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Hydrogen'], answer: 1, explanation: 'Plants take in carbon dioxide.' },
  { id: 's3', subject: 'science', exam: 'BECE', question: 'What is the unit of force?', options: ['Joule', 'Newton', 'Watt', 'Pascal'], answer: 1, explanation: 'Force is measured in newtons.' },
  { id: 's4', subject: 'science', exam: 'WASSCE', question: 'What is H2O?', options: ['Salt', 'Water', 'Acid', 'Sugar'], answer: 1, explanation: 'H2O is water.' },
  { id: 's5', subject: 'science', exam: 'WASSCE', question: 'Which organ pumps blood?', options: ['Lungs', 'Liver', 'Heart', 'Kidney'], answer: 2, explanation: 'The heart pumps blood.' },
  { id: 'so1', subject: 'social', exam: 'BECE', question: 'Ghana gained independence in which year?', options: ['1950', '1957', '1960', '1966'], answer: 1, explanation: 'Ghana became independent on 6 March 1957.' },
  { id: 'so2', subject: 'social', exam: 'BECE', question: 'Who was Ghana’s first president?', options: ['Kwame Nkrumah', 'J.B. Danquah', 'Kofi Annan', 'Jerry Rawlings'], answer: 0, explanation: 'Kwame Nkrumah was the first president.' },
  { id: 'so3', subject: 'social', exam: 'WASSCE', question: 'The three arms of government are:', options: ['Police, Army, Navy', 'Executive, Legislature, Judiciary', 'President, VP, PM', 'Court, School, Hospital'], answer: 1, explanation: 'Executive, Legislature, Judiciary.' },
  { id: 'so4', subject: 'social', exam: 'WASSCE', question: 'Which is a renewable resource?', options: ['Coal', 'Oil', 'Solar', 'Gas'], answer: 2, explanation: 'Solar energy is renewable.' },
]
