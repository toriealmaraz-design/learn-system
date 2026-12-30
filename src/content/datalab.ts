import type { ClassId } from './classes'

/** Every data set in the lab is made up for practice and labelled as such in the UI. */

export interface SortActivity {
  kind: 'sort'
  id: string
  classIds: ClassId[]
  title: string
  context: string
  groups: { id: string; label: string }[]
  items: { id: string; label: string; groupId: string }[]
}

export interface TallyActivity {
  kind: 'tally'
  id: string
  classIds: ClassId[]
  title: string
  context: string
  items: { id: string; label: string; count: number }[]
}

export interface BarBuildActivity {
  kind: 'bar-build'
  id: string
  classIds: ClassId[]
  title: string
  context: string
  unit: string
  step: number
  max: number
  data: { id: string; label: string; value: number }[]
}

export interface ChartQuestion {
  id: string
  prompt: string
  answers: string[]
  explanation: string
}

export interface BarReadActivity {
  kind: 'bar-read'
  id: string
  classIds: ClassId[]
  title: string
  context: string
  unit: string
  data: { label: string; value: number }[]
  questions: ChartQuestion[]
}

export interface PieReadActivity {
  kind: 'pie-read'
  id: string
  classIds: ClassId[]
  title: string
  context: string
  data: { label: string; value: number }[]
  questions: ChartQuestion[]
}

export interface AverageActivity {
  kind: 'average'
  id: string
  classIds: ClassId[]
  title: string
  context: string
  values: number[]
  questions: { id: string; prompt: string; answer: number; explanation: string }[]
}

export type DataLabActivity =
  | SortActivity
  | TallyActivity
  | BarBuildActivity
  | BarReadActivity
  | PieReadActivity
  | AverageActivity

export const DATALAB_ACTIVITIES: DataLabActivity[] = [
  {
    kind: 'sort',
    id: 'sort-market',
    classIds: ['B1', 'B2', 'B3', 'B4', 'B5', 'B6'],
    title: 'Sort the market goods',
    context: 'Practice data: Ama spread her shopping on the table. Sort each item into the right group.',
    groups: [
      { id: 'fruit', label: 'Fruit' },
      { id: 'vegetable', label: 'Vegetable' },
      { id: 'not-food', label: 'Not food' },
    ],
    items: [
      { id: 'mango', label: 'Mango', groupId: 'fruit' },
      { id: 'banana', label: 'Banana', groupId: 'fruit' },
      { id: 'orange', label: 'Orange', groupId: 'fruit' },
      { id: 'okro', label: 'Okro', groupId: 'vegetable' },
      { id: 'tomato', label: 'Tomato', groupId: 'vegetable' },
      { id: 'cassava', label: 'Cassava', groupId: 'vegetable' },
      { id: 'pencil', label: 'Pencil', groupId: 'not-food' },
      { id: 'exercise-book', label: 'Exercise book', groupId: 'not-food' },
    ],
  },
  {
    kind: 'sort',
    id: 'sort-prices',
    classIds: ['B7', 'B8', 'B9', 'SHS1', 'SHS2', 'SHS3'],
    title: 'Cheap or expensive?',
    context:
      'Practice data: prices of items at a market, in Ghana cedis. Sort each item: under GH₵5 is "Cheap", GH₵5 or more is "Expensive".',
    groups: [
      { id: 'cheap', label: 'Cheap (under GH₵5)' },
      { id: 'expensive', label: 'Expensive (GH₵5 or more)' },
    ],
    items: [
      { id: 'pencil', label: 'Pencil — GH₵1', groupId: 'cheap' },
      { id: 'eraser', label: 'Eraser — GH₵2', groupId: 'cheap' },
      { id: 'ruler', label: 'Ruler — GH₵3', groupId: 'cheap' },
      { id: 'bread', label: 'Loaf of bread — GH₵4', groupId: 'cheap' },
      { id: 'exercise-book', label: 'Exercise book — GH₵6', groupId: 'expensive' },
      { id: 'calculator', label: 'Calculator — GH₵28', groupId: 'expensive' },
      { id: 'school-bag', label: 'School bag — GH₵45', groupId: 'expensive' },
    ],
  },
  {
    kind: 'tally',
    id: 'tally-stall',
    classIds: ['B1', 'B2', 'B3', 'B4', 'B5', 'B6'],
    title: 'Tally the fruit stall',
    context:
      'Practice data: the tally marks show how many fruits a stall sold today. Count the marks and type each number.',
    items: [
      { id: 'mangoes', label: 'Mangoes', count: 8 },
      { id: 'oranges', label: 'Oranges', count: 5 },
      { id: 'bananas', label: 'Bananas', count: 6 },
      { id: 'pineapples', label: 'Pineapples', count: 3 },
    ],
  },
  {
    kind: 'bar-build',
    id: 'bar-attendance',
    classIds: ['B1', 'B2', 'B3', 'B4', 'B5', 'B6'],
    title: 'Build a bar chart of attendance',
    context:
      'Practice data: the number of learners present each day last week. Use the buttons under each bar to make the chart match the table, then check.',
    unit: 'learners',
    step: 2,
    max: 30,
    data: [
      { id: 'mon', label: 'Monday', value: 24 },
      { id: 'tue', label: 'Tuesday', value: 27 },
      { id: 'wed', label: 'Wednesday', value: 22 },
      { id: 'thu', label: 'Thursday', value: 26 },
    ],
  },
  {
    kind: 'bar-read',
    id: 'bar-savings',
    classIds: ['B7', 'B8', 'B9', 'SHS1', 'SHS2', 'SHS3'],
    title: 'Read the savings chart',
    context: 'Practice data: cedis saved each week by a learner. Read the chart and answer the questions.',
    unit: 'GH₵',
    data: [
      { label: 'Week 1', value: 15 },
      { label: 'Week 2', value: 20 },
      { label: 'Week 3', value: 18 },
      { label: 'Week 4', value: 25 },
    ],
    questions: [
      {
        id: 'most',
        prompt: 'Which week saved the most?',
        answers: ['week 4', 'week four', '4', 'w4'],
        explanation: 'The tallest bar is Week 4, at GH₵25.',
      },
      {
        id: 'more',
        prompt: 'How much more did Week 4 save than Week 2? Give the number in cedis.',
        answers: ['5', 'gh₵5', 'ghc5', '5 cedis', 'gh₵ 5', '5.0'],
        explanation: 'Week 4 saved GH₵25 and Week 2 saved GH₵20, so the difference is GH₵5.',
      },
    ],
  },
  {
    kind: 'pie-read',
    id: 'pie-travel',
    classIds: ['B7', 'B8', 'B9', 'SHS1', 'SHS2', 'SHS3'],
    title: 'How we come to school',
    context:
      'Practice data: 30 learners were asked how they travel to school. Look at the pie chart, then answer.',
    data: [
      { label: 'Walk', value: 12 },
      { label: 'Trotro', value: 9 },
      { label: 'Car', value: 5 },
      { label: 'Bicycle', value: 4 },
    ],
    questions: [
      {
        id: 'common',
        prompt: 'Which way of travelling is the most common?',
        answers: ['walk', 'walking', 'on foot'],
        explanation: 'Walk is the biggest slice with 12 learners.',
      },
      {
        id: 'trotro',
        prompt: 'How many learners come by trotro?',
        answers: ['9', 'nine'],
        explanation: 'The trotro slice stands for 9 learners.',
      },
      {
        id: 'walk-percent',
        prompt: 'What percentage of the learners walk to school? Give the number.',
        answers: ['40', '40%', '40 percent', '40 per cent'],
        explanation: '12 out of 30 walk. 12 ÷ 30 = 0.4, which is 40%.',
      },
    ],
  },
  {
    kind: 'average',
    id: 'average-books',
    classIds: ['B7', 'B8', 'B9', 'SHS1', 'SHS2', 'SHS3'],
    title: 'Mean, mode and range',
    context:
      'Practice data: the number of books read in a month by 7 learners: 2, 4, 3, 4, 5, 1, 2.',
    values: [2, 4, 3, 4, 5, 1, 2],
    questions: [
      {
        id: 'mean',
        prompt: 'What is the mean number of books?',
        answer: 3,
        explanation: 'Add them: 2 + 4 + 3 + 4 + 5 + 1 + 2 = 21. Divide by 7: 21 ÷ 7 = 3.',
      },
      {
        id: 'mode',
        prompt: 'What is the mode?',
        answer: 2,
        explanation: 'The mode is the most common number. 2 appears twice, more than any other.',
      },
      {
        id: 'range',
        prompt: 'What is the range?',
        answer: 4,
        explanation: 'Range = largest − smallest = 5 − 1 = 4.',
      },
    ],
  },
]

export function datalabActivitiesForClass(classId: ClassId): DataLabActivity[] {
  return DATALAB_ACTIVITIES.filter((activity) => activity.classIds.includes(classId))
}
