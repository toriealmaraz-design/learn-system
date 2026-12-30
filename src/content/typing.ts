import type { ClassId } from './classes'

export interface TypingStage {
  id: string
  title: string
  description: string
  /** Which keys the on-screen keyboard highlights. */
  keys: 'home' | 'top' | 'bottom' | 'all'
  drills: string[]
  targetAccuracy: number
  classIds: ClassId[]
}

export const TYPING_STAGES: TypingStage[] = [
  {
    id: 'home-row',
    title: 'Home row',
    description: 'Rest your fingers on A S D F and J K L ;. Your thumbs stay on the space bar.',
    keys: 'home',
    drills: ['asdf jkl;', 'dad sad lad', 'fall had all', 'ask a lad; add a salad'],
    targetAccuracy: 90,
    classIds: ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9', 'SHS1', 'SHS2', 'SHS3'],
  },
  {
    id: 'top-row',
    title: 'Top row',
    description: 'Reach up to Q W E R T Y U I O P, then bring your fingers back to the home row.',
    keys: 'top',
    drills: ['type write quiet', 'power tower', 'pretty quiet tree', 'we type our work'],
    targetAccuracy: 90,
    classIds: ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9', 'SHS1', 'SHS2', 'SHS3'],
  },
  {
    id: 'bottom-row',
    title: 'Bottom row',
    description: 'Reach down to Z X C V B N M, then return to the home row.',
    keys: 'bottom',
    drills: ['zoo box van', 'cabin buzz', 'mix cab and van', 'zoom in by the bench'],
    targetAccuracy: 90,
    classIds: ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9', 'SHS1', 'SHS2', 'SHS3'],
  },
  {
    id: 'capitals-punctuation',
    title: 'Capitals and punctuation',
    description: 'Use the shift key for a capital letter, then let go. Find the full stop and comma too.',
    keys: 'all',
    drills: ['Ama and Kofi went to Accra.', 'Is it ready? Yes, it is!', 'On Monday, we read, wrote and counted.'],
    targetAccuracy: 90,
    classIds: ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9', 'SHS1', 'SHS2', 'SHS3'],
  },
  {
    id: 'sentences',
    title: 'Whole sentences',
    description: 'Type full sentences with a steady rhythm. Accuracy still comes before speed.',
    keys: 'all',
    drills: [
      'The sun rises in the east.',
      'Water boils when it gets very hot.',
      'A little practice every day makes typing easier.',
    ],
    targetAccuracy: 90,
    classIds: ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9', 'SHS1', 'SHS2', 'SHS3'],
  },
]

export function stagesForClass(classId: ClassId): TypingStage[] {
  return TYPING_STAGES.filter((stage) => stage.classIds.includes(classId))
}

/** Finger assignment for the on-screen keyboard guide. */
export type Finger =
  | 'left-pinky'
  | 'left-ring'
  | 'left-middle'
  | 'left-index'
  | 'thumb'
  | 'right-index'
  | 'right-middle'
  | 'right-ring'
  | 'right-pinky'

export const FINGER_LABELS: Record<Finger, string> = {
  'left-pinky': 'left little finger',
  'left-ring': 'left ring finger',
  'left-middle': 'left middle finger',
  'left-index': 'left index finger',
  thumb: 'thumb',
  'right-index': 'right index finger',
  'right-middle': 'right middle finger',
  'right-ring': 'right ring finger',
  'right-pinky': 'right little finger',
}

const fingerRows: Record<string, Finger> = {
  q: 'left-pinky',
  w: 'left-ring',
  e: 'left-middle',
  r: 'left-index',
  t: 'left-index',
  y: 'right-index',
  u: 'right-index',
  i: 'right-middle',
  o: 'right-ring',
  p: 'right-pinky',
  a: 'left-pinky',
  s: 'left-ring',
  d: 'left-middle',
  f: 'left-index',
  g: 'left-index',
  h: 'right-index',
  j: 'right-index',
  k: 'right-middle',
  l: 'right-ring',
  ';': 'right-pinky',
  z: 'left-pinky',
  x: 'left-ring',
  c: 'left-middle',
  v: 'left-index',
  b: 'left-index',
  n: 'right-index',
  m: 'right-index',
  ',': 'right-middle',
  '.': 'right-ring',
  '/': 'right-pinky',
  ' ': 'thumb',
}

export const KEYBOARD_ROWS = ['qwertyuiop', 'asdfghjkl;', 'zxcvbnm,./']

export function fingerForKey(key: string): Finger {
  return fingerRows[key.toLowerCase()] ?? 'right-index'
}

export function isHomeRowKey(key: string): boolean {
  return 'asdfjkl;'.includes(key.toLowerCase())
}
