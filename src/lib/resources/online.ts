export interface OnlineResource {
  id: string
  title: string
  url: string
  kind: 'video' | 'article' | 'practice'
  classBand: 'primary' | 'jhs' | 'shs' | 'all'
}

export const ONLINE_RESOURCES: OnlineResource[] = [
  { id: 'r1', title: 'Khan Academy Maths', url: 'https://www.khanacademy.org/math', kind: 'video', classBand: 'all' },
  { id: 'r2', title: 'CrashCourse Science', url: 'https://www.youtube.com/@crashcourse', kind: 'video', classBand: 'jhs' },
  { id: 'r3', title: 'freeCodeCamp', url: 'https://www.freecodecamp.org', kind: 'practice', classBand: 'shs' },
  { id: 'r4', title: 'BBC Bitesize', url: 'https://www.bbc.co.uk/bitesize', kind: 'article', classBand: 'all' },
]

export function resourcesForBand(band: OnlineResource['classBand']): OnlineResource[] {
  return ONLINE_RESOURCES.filter((r) => r.classBand === band || r.classBand === 'all')
}

export function refreshResources(): OnlineResource[] {
  // In this phase resources are curated locally. A backend scraper can replace this list later.
  try { localStorage.setItem('nexuslearn_online_resources', JSON.stringify(ONLINE_RESOURCES)) } catch { /* ignore */ }
  return ONLINE_RESOURCES
}