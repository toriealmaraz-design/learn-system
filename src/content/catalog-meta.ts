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
      B4: 'Home row first, then the rows above and below it.',
      B7: 'Build speed with capitals, punctuation and whole sentences.',
    },
  },
  {
    id: 'coding',
    name: 'Coding playground',
    icon: 'code',
    path: '/tech/coding',
    levels: {
      B4: 'Move a robot with blocks: sequences, loops and conditions.',
      B7: 'Build a web page with HTML and CSS, then write JavaScript and Python.',
    },
  },
  {
    id: 'data-lab',
    name: 'Data lab',
    icon: 'chart',
    path: '/tech/data-lab',
    levels: {
      B4: 'Sort, tally and draw simple tables and bar charts.',
      B7: 'Pie charts, averages and mode, plus questions to ask about a chart.',
    },
  },
]

export function techToolById(id: string): TechToolInfo | undefined {
  return TECH_TOOLS.find((tool) => tool.id === id)
}
