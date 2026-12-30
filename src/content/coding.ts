import type { ClassId } from './classes'

export type Direction = 0 | 1 | 2 | 3

export interface Cell {
  x: number
  y: number
}

export type BlockKind = 'forward' | 'left' | 'right' | 'repeat' | 'ifBlocked'

export type BlockNode =
  | { kind: 'forward' }
  | { kind: 'left' }
  | { kind: 'right' }
  | { kind: 'repeat'; times: number; body: BlockNode[] }
  | { kind: 'ifBlocked'; body: BlockNode[] }

export type BlockCheckId = 'reach-goal' | 'all-gems' | 'used-loop' | 'used-if'

export interface BlockChallenge {
  id: string
  title: string
  goal: string
  hint: string
  width: number
  height: number
  start: Cell & { dir: Direction }
  flag: Cell
  walls: Cell[]
  gems: Cell[]
  allowed: BlockKind[]
  tests: BlockCheckId[]
}

export interface HtmlCheck {
  type: 'element' | 'style'
  label: string
  /** CSS selector for element checks, or the selector a style rule must target. */
  selector: string
  minCount?: number
  textIncludes?: string
  property?: string
  valueIncludes?: string
}

export interface HtmlChallenge {
  id: string
  title: string
  goal: string
  hint: string
  starter: string
  tests: HtmlCheck[]
}

export interface CodeTest {
  label: string
  args: (string | number | boolean | number[] | string[])[]
  expected: string | number | boolean | number[] | string[]
}

export interface FunctionChallenge {
  id: string
  title: string
  goal: string
  hint: string
  starter: string
  functionName: string
  tests: CodeTest[]
}

export interface CodingLevel {
  id: 'blocks' | 'html' | 'js' | 'python'
  title: string
  classId: ClassId
  tagline: string
  kind: 'blocks' | 'html' | 'function'
  challenges: (BlockChallenge | HtmlChallenge | FunctionChallenge)[]
}

export const BLOCK_CHALLENGES: BlockChallenge[] = [
  {
    id: 'blocks-first-steps',
    title: 'Straight to the flag',
    goal: 'Give the robot a list of steps that takes it to the flag.',
    hint: 'Add a "Move forward" block, then tap Run. You need enough blocks to reach the flag.',
    width: 6,
    height: 3,
    start: { x: 0, y: 1, dir: 1 },
    flag: { x: 5, y: 1 },
    walls: [],
    gems: [],
    allowed: ['forward'],
    tests: ['reach-goal'],
  },
  {
    id: 'blocks-turn-corner',
    title: 'Turn the corner',
    goal: 'Turn right once and keep going until the robot reaches the flag.',
    hint: 'Go forward along the top row first. A "Turn right" block points the robot down.',
    width: 5,
    height: 5,
    start: { x: 0, y: 0, dir: 1 },
    flag: { x: 4, y: 4 },
    walls: [],
    gems: [],
    allowed: ['forward', 'right'],
    tests: ['reach-goal'],
  },
  {
    id: 'blocks-repeat',
    title: 'Over and over',
    goal: 'Collect both gems and reach the flag using a loop.',
    hint: 'Put one "Move forward" inside a "Repeat" block and set the repeat count to the number of steps.',
    width: 7,
    height: 3,
    start: { x: 0, y: 1, dir: 1 },
    flag: { x: 6, y: 1 },
    walls: [],
    gems: [
      { x: 2, y: 1 },
      { x: 4, y: 1 },
    ],
    allowed: ['forward', 'repeat'],
    tests: ['reach-goal', 'all-gems', 'used-loop'],
  },
  {
    id: 'blocks-if-blocked',
    title: 'When the way is blocked',
    goal: 'Use a loop and an "If blocked" block so the robot goes round the wall to the flag.',
    hint: 'Repeat forward twice to reach the wall. "If blocked" runs its blocks only when the wall is in front. Turn right, go down twice, turn left, forward, turn right, forward.',
    width: 4,
    height: 4,
    start: { x: 0, y: 0, dir: 1 },
    flag: { x: 3, y: 3 },
    walls: [
      { x: 3, y: 0 },
      { x: 3, y: 1 },
    ],
    gems: [],
    allowed: ['forward', 'left', 'right', 'repeat', 'ifBlocked'],
    tests: ['reach-goal', 'used-loop', 'used-if'],
  },
  {
    id: 'blocks-gems',
    title: 'Gem hunt',
    goal: 'Collect every gem on the way and finish on the flag.',
    hint: 'A single "Repeat" block with "Move forward" inside can walk the whole row.',
    width: 6,
    height: 3,
    start: { x: 0, y: 0, dir: 1 },
    flag: { x: 5, y: 0 },
    walls: [
      { x: 0, y: 2 },
      { x: 1, y: 2 },
    ],
    gems: [
      { x: 2, y: 0 },
      { x: 4, y: 0 },
    ],
    allowed: ['forward', 'left', 'right', 'repeat', 'ifBlocked'],
    tests: ['reach-goal', 'all-gems', 'used-loop'],
  },
]

export const HTML_CHALLENGES: HtmlChallenge[] = [
  {
    id: 'html-heading',
    title: 'A heading and a paragraph',
    goal: 'Write an <h1> that says "My Study Page" and a <p> with one sentence about you.',
    hint: 'Tags come in pairs: <h1>My Study Page</h1>. Put the paragraph underneath.',
    starter: '<!doctype html>\n<html>\n  <body>\n    \n  </body>\n</html>',
    tests: [
      { type: 'element', label: 'There is an <h1> heading', selector: 'h1', minCount: 1 },
      {
        type: 'element',
        label: 'The heading says "My Study Page"',
        selector: 'h1',
        textIncludes: 'my study page',
      },
      { type: 'element', label: 'There is a <p> paragraph', selector: 'p', minCount: 1 },
    ],
  },
  {
    id: 'html-list',
    title: 'A list of three',
    goal: 'Make a <ul> list with three <li> items: something you learned today.',
    hint: 'Each item goes inside its own <li>…</li>, and all three go inside <ul>…</ul>.',
    starter: '<!doctype html>\n<html>\n  <body>\n    <h1>Today I learned</h1>\n    \n  </body>\n</html>',
    tests: [
      { type: 'element', label: 'There is a <ul> list', selector: 'ul', minCount: 1 },
      { type: 'element', label: 'The list has three <li> items', selector: 'li', minCount: 3 },
    ],
  },
  {
    id: 'html-table',
    title: 'A table of scores',
    goal: 'Build a <table> with a header row (<th>) for Subject and Score, and two rows of <td> data.',
    hint: 'A table needs <tr> rows. Use <th> for headings and <td> for the numbers.',
    starter:
      '<!doctype html>\n<html>\n  <body>\n    <h1>My scores</h1>\n    <table>\n      \n    </table>\n  </body>\n</html>',
    tests: [
      { type: 'element', label: 'There is a <table>', selector: 'table', minCount: 1 },
      { type: 'element', label: 'There are two <th> headings', selector: 'th', minCount: 2 },
      { type: 'element', label: 'There are at least four <td> cells', selector: 'td', minCount: 4 },
      { type: 'element', label: 'There are three <tr> rows', selector: 'tr', minCount: 3 },
    ],
  },
  {
    id: 'html-style',
    title: 'Style the heading',
    goal: 'In a <style> block, give the h1 a colour and centre it with text-align: center.',
    hint: 'Put <style> h1 { color: ...; text-align: center; } </style> inside <head>.',
    starter:
      '<!doctype html>\n<html>\n  <head>\n    <style>\n      \n    </style>\n  </head>\n  <body>\n    <h1>My Study Page</h1>\n    <p>I am learning HTML and CSS.</p>\n  </body>\n</html>',
    tests: [
      { type: 'element', label: 'There is still an <h1>', selector: 'h1', minCount: 1 },
      {
        type: 'style',
        label: 'The h1 rule sets a colour',
        selector: 'h1',
        property: 'color',
      },
      {
        type: 'style',
        label: 'The h1 rule centres the text',
        selector: 'h1',
        property: 'text-align',
        valueIncludes: 'center',
      },
    ],
  },
  {
    id: 'html-card',
    title: 'A card with a class',
    goal: 'Give a div the class "card", put an <h2> and a <p> inside it, and style .card with padding and a border.',
    hint: 'HTML: <div class="card">…</div>. CSS: .card { padding: 12px; border: 2px solid black; }',
    starter:
      '<!doctype html>\n<html>\n  <head>\n    <style>\n      body { font-family: sans-serif; }\n      \n    </style>\n  </head>\n  <body>\n    <h1>My Study Page</h1>\n    <p>This page shows what I can build.</p>\n  </body>\n</html>',
    tests: [
      { type: 'element', label: 'There is an element with class "card"', selector: '.card', minCount: 1 },
      { type: 'element', label: 'The card has an <h2>', selector: '.card h2', minCount: 1 },
      { type: 'element', label: 'The card has a <p>', selector: '.card p', minCount: 1 },
      { type: 'style', label: '.card sets padding', selector: '.card', property: 'padding' },
      { type: 'style', label: '.card sets a border', selector: '.card', property: 'border' },
    ],
  },
]

export const JS_CHALLENGES: FunctionChallenge[] = [
  {
    id: 'js-greet',
    title: 'Say hello',
    goal: 'Finish the function so greet("Ama") returns "Hello, Ama!".',
    hint: 'Use the + sign to join "Hello, " + name + "!".',
    starter: 'function greet(name) {\n  // write your code here\n}\n',
    functionName: 'greet',
    tests: [
      { label: 'greet("Ama")', args: ['Ama'], expected: 'Hello, Ama!' },
      { label: 'greet("Kofi")', args: ['Kofi'], expected: 'Hello, Kofi!' },
    ],
  },
  {
    id: 'js-add',
    title: 'Add two numbers',
    goal: 'Make add(3, 4) return 7 and add(-2, 2) return 0.',
    hint: 'Return a + b.',
    starter: 'function add(a, b) {\n  // write your code here\n}\n',
    functionName: 'add',
    tests: [
      { label: 'add(3, 4) is 7', args: [3, 4], expected: 7 },
      { label: 'add(-2, 2) is 0', args: [-2, 2], expected: 0 },
      { label: 'add(10, 25) is 35', args: [10, 25], expected: 35 },
    ],
  },
  {
    id: 'js-double',
    title: 'Double every number',
    goal: 'Make doubleAll([1, 2, 3]) return [2, 4, 6].',
    hint: 'Create a new array and loop through the numbers, pushing number * 2.',
    starter: 'function doubleAll(numbers) {\n  // write your code here\n}\n',
    functionName: 'doubleAll',
    tests: [
      { label: 'doubleAll([1, 2, 3]) is [2, 4, 6]', args: [[1, 2, 3]], expected: [2, 4, 6] },
      { label: 'doubleAll([]) is []', args: [[]], expected: [] },
      { label: 'doubleAll([10]) is [20]', args: [[10]], expected: [20] },
    ],
  },
  {
    id: 'js-vowels',
    title: 'Count the vowels',
    goal: 'Make countVowels("banana") return 3. Count a, e, i, o and u in any case.',
    hint: 'Loop through each letter and check if "aeiou".includes(letter.toLowerCase()).',
    starter: 'function countVowels(word) {\n  // write your code here\n}\n',
    functionName: 'countVowels',
    tests: [
      { label: 'countVowels("banana") is 3', args: ['banana'], expected: 3 },
      { label: 'countVowels("AEIOU") is 5', args: ['AEIOU'], expected: 5 },
      { label: 'countVowels("rhythm") is 0', args: ['rhythm'], expected: 0 },
    ],
  },
  {
    id: 'js-grade',
    title: 'Pass or try again',
    goal: 'Make grade(50) return "Pass", grade(49) return "Try again", and grade(80) return "Pass".',
    hint: 'Use if (score >= 50) { return "Pass"; } and then return "Try again";',
    starter: 'function grade(score) {\n  // write your code here\n}\n',
    functionName: 'grade',
    tests: [
      { label: 'grade(50) is "Pass"', args: [50], expected: 'Pass' },
      { label: 'grade(49) is "Try again"', args: [49], expected: 'Try again' },
      { label: 'grade(80) is "Pass"', args: [80], expected: 'Pass' },
    ],
  },
]

export const PYTHON_CHALLENGES: FunctionChallenge[] = [
  {
    id: 'py-add',
    title: 'Add two numbers',
    goal: 'Make add(3, 4) return 7.',
    hint: 'Python uses a colon and indentation: def add(a, b):\\n    return a + b',
    starter: 'def add(a, b):\n    # write your code here\n    pass\n',
    functionName: 'add',
    tests: [
      { label: 'add(3, 4) is 7', args: [3, 4], expected: 7 },
      { label: 'add(-2, 2) is 0', args: [-2, 2], expected: 0 },
    ],
  },
  {
    id: 'py-greet',
    title: 'Say hello',
    goal: 'Make greet("Ama") return "Hello, Ama!".',
    hint: 'Return "Hello, " + name + "!" or use an f-string: f"Hello, {name}!"',
    starter: 'def greet(name):\n    # write your code here\n    pass\n',
    functionName: 'greet',
    tests: [
      { label: 'greet("Ama") is "Hello, Ama!"', args: ['Ama'], expected: 'Hello, Ama!' },
      { label: 'greet("Kofi") is "Hello, Kofi!"', args: ['Kofi'], expected: 'Hello, Kofi!' },
    ],
  },
  {
    id: 'py-double',
    title: 'Double every number',
    goal: 'Make double_all([1, 2, 3]) return [2, 4, 6].',
    hint: 'A list comprehension does it in one line: return [n * 2 for n in numbers]',
    starter: 'def double_all(numbers):\n    # write your code here\n    pass\n',
    functionName: 'double_all',
    tests: [
      { label: 'double_all([1, 2, 3]) is [2, 4, 6]', args: [[1, 2, 3]], expected: [2, 4, 6] },
      { label: 'double_all([]) is []', args: [[]], expected: [] },
    ],
  },
  {
    id: 'py-vowels',
    title: 'Count the vowels',
    goal: 'Make count_vowels("banana") return 3.',
    hint: 'For letter in word: if letter.lower() in "aeiou": count = count + 1',
    starter: 'def count_vowels(word):\n    # write your code here\n    pass\n',
    functionName: 'count_vowels',
    tests: [
      { label: 'count_vowels("banana") is 3', args: ['banana'], expected: 3 },
      { label: 'count_vowels("AEIOU") is 5', args: ['AEIOU'], expected: 5 },
      { label: 'count_vowels("rhythm") is 0', args: ['rhythm'], expected: 0 },
    ],
  },
  {
    id: 'py-grade',
    title: 'Pass or try again',
    goal: 'Make grade(50) return "Pass" and grade(49) return "Try again".',
    hint: 'if score >= 50:\\n        return "Pass"\\n    return "Try again"',
    starter: 'def grade(score):\n    # write your code here\n    pass\n',
    functionName: 'grade',
    tests: [
      { label: 'grade(50) is "Pass"', args: [50], expected: 'Pass' },
      { label: 'grade(49) is "Try again"', args: [49], expected: 'Try again' },
      { label: 'grade(80) is "Pass"', args: [80], expected: 'Pass' },
    ],
  },
]

export const CODING_LEVELS: CodingLevel[] = [
  {
    id: 'blocks',
    title: 'Block puzzles',
    classId: 'B4',
    tagline: 'Put blocks in order, use loops and conditions to guide the robot to the flag.',
    kind: 'blocks',
    challenges: BLOCK_CHALLENGES,
  },
  {
    id: 'html',
    title: 'HTML and CSS',
    classId: 'B7',
    tagline: 'Build a web page, see it update live, and check your own work.',
    kind: 'html',
    challenges: HTML_CHALLENGES,
  },
  {
    id: 'js',
    title: 'JavaScript',
    classId: 'B7',
    tagline: 'Write small functions and run tests that tell you what passed.',
    kind: 'function',
    challenges: JS_CHALLENGES,
  },
  {
    id: 'python',
    title: 'Python',
    classId: 'B7',
    tagline: 'Same ideas in Python. The Python engine loads only when you open this level.',
    kind: 'function',
    challenges: PYTHON_CHALLENGES,
  },
]

export function codingLevelsForClass(classId: ClassId): CodingLevel[] {
  const primary = ['B1', 'B2', 'B3', 'B4', 'B5', 'B6']
  if (primary.includes(classId)) {
    return CODING_LEVELS.filter((level) => level.id === 'blocks')
  }
  return CODING_LEVELS.filter((level) => level.id !== 'blocks')
}
