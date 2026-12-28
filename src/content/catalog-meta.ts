import type { IconName } from '../components/icon'
import type { ClassId } from './classes'

export type SubjectId = 'english' | 'maths' | 'science' | 'computing'

export interface SubjectInfo {
  id: SubjectId
  name: string
  blurb: string
  icon: IconName
  accent: 'brand' | 'accent' | 'success'
}

export const SUBJECTS: SubjectInfo[] = [
  {
    id: 'english',
    name: 'English Language',
    blurb: 'Read with understanding, then show what you got from the text.',
    icon: 'book',
    accent: 'brand',
  },
  {
    id: 'maths',
    name: 'Mathematics',
    blurb: 'Number work you can practise step by step.',
    icon: 'target',
    accent: 'accent',
  },
  {
    id: 'science',
    name: 'Science',
    blurb: 'Look closely at the world and explain what you notice.',
    icon: 'lightbulb',
    accent: 'success',
  },
  {
    id: 'computing',
    name: 'Computing',
    blurb: 'Know the machine, then give it clear instructions.',
    icon: 'terminal',
    accent: 'brand',
  },
]

export function subjectById(id: string): SubjectInfo | undefined {
  return SUBJECTS.find((subject) => subject.id === id)
}

export type TechToolId = 'typing' | 'coding' | 'data-lab'

export interface TechToolInfo {
  id: TechToolId
  name: string
  icon: IconName
  path: string
  levels: Record<ClassId, string>
}

export const TECH_TOOLS: TechToolInfo[] = [
  {
    id: 'typing',
    name: 'Typing trainer',
    icon: 'keyboard',
    path: '/tech/typing',
    levels: {
      B1: 'Find letters and simple keys with guided practice.',
      B2: 'Type short words with both hands.',
      B3: 'Build confidence on the home row.',
      B4: 'Home row first, then the rows above and below it.',
      B5: 'Type longer words and short sentences.',
      B6: 'Improve accuracy with punctuation and numbers.',
      B7: 'Build speed with capitals, punctuation and whole sentences.',
      B8: 'Build speed with longer paragraphs and symbols.',
      B9: 'Practise exam-style typing with accuracy and speed.',
      SHS1: 'Touch typing fluency for essays and exams.',
      SHS2: 'Speed and accuracy under timed practice.',
      SHS3: 'Professional typing for projects and applications.',
    },
  },
  {
    id: 'coding',
    name: 'Coding playground',
    icon: 'code',
    path: '/tech/coding',
    levels: {
      B1: 'Give clear step-by-step instructions.',
      B2: 'Use simple blocks to make actions happen.',
      B3: 'Order commands to solve small puzzles.',
      B4: 'Move a robot with blocks: sequences, loops and conditions.',
      B5: 'Use loops and conditions in block puzzles.',
      B6: 'Plan and debug simple block programs.',
      B7: 'Build a web page with HTML and CSS, then write JavaScript and Python.',
      B8: 'Solve problems with JavaScript and Python.',
      B9: 'Build small projects with code and debugging skills.',
      SHS1: 'Senior high foundation topics.',
      SHS2: 'Senior high intermediate topics.',
      SHS3: 'Senior high exam preparation topics.',
    },
  },
  {
    id: 'data-lab',
    name: 'Data lab',
    icon: 'chart',
    path: '/tech/data-lab',
    levels: {
      B1: 'Sort objects and count groups.',
      B2: 'Make simple tallies and picture charts.',
      B3: 'Read simple tables and bar charts.',
      B4: 'Sort, tally and draw simple tables and bar charts.',
      B5: 'Compare data using tables and bar charts.',
      B6: 'Interpret charts and answer questions from data.',
      B7: 'Pie charts, averages and mode, plus questions to ask about a chart.',
      B8: 'Analyse charts and spot misleading data.',
      B9: 'Use data to make and explain decisions.',
      SHS1: 'Senior high foundation topics.',
      SHS2: 'Senior high intermediate topics.',
      SHS3: 'Senior high exam preparation topics.',
    },
  },
]

export function techToolById(id: string): TechToolInfo | undefined {
  return TECH_TOOLS.find((tool) => tool.id === id)
}
