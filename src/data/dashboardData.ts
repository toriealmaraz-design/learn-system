// Centralized mock data for the Learninja LMS dashboard.
// Replace these exports with API/CMS calls when a backend is available.

export type NavItem = {
  id: string
  label: string
  icon: string
  badge?: number
}

export const navItems: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: 'layout-dashboard' },
  { id: 'assignment', label: 'Assignment', icon: 'clipboard-list' },
  { id: 'reports', label: 'Reports', icon: 'bar-chart-3', badge: 12 },
  { id: 'file-storage', label: 'File Storage', icon: 'folder' },
  { id: 'inbox', label: 'Inbox', icon: 'mail', badge: 7 },
  { id: 'settings', label: 'Settings', icon: 'settings' },
]

export const brand = {
  name: 'Learninja',
  accentDot: true,
}

export const greeting = {
  name: 'Maietry',
  emoji: '👋',
  title: 'Hello Maietry',
  subtitle: "Let's learn something new today!",
}

export const search = {
  placeholder: 'Search from courses...',
}

export type CourseCard = {
  title: string
  tint: string
  icon: string
  metrics: [number, number, number]
}

export const courseCards: CourseCard[] = [
  { title: 'Basic: HTML and CSS', tint: '#E9E7FD', icon: 'code-2', metrics: [24, 8, 99] },
  { title: 'Branding Design', tint: '#FCECE2', icon: 'pen-tool', metrics: [18, 6, 72] },
  { title: 'Motion Design', tint: '#EAF6E8', icon: 'activity', metrics: [12, 4, 54] },
]

export type HoursPoint = {
  month: string
  study: number
  exams: number
}

export const hoursSpent: HoursPoint[] = [
  { month: 'Jan', study: 40, exams: 12 },
  { month: 'Feb', study: 55, exams: 32 },
  { month: 'Mar', study: 30, exams: 18 },
  { month: 'Apr', study: 65, exams: 24 },
  { month: 'May', study: 48, exams: 20 },
]

export const hoursMax = 80
export const hoursStep = 20

export type PerformanceReadout = {
  label: string
  value: string
}

export const performanceOptions = ['Monthly', 'Weekly', 'Semester'] as const
export type PerformanceTimeframe = (typeof performanceOptions)[number]

export const performanceByTimeframe: Record<PerformanceTimeframe, PerformanceReadout> = {
  Monthly: { label: 'Your Point:', value: '8.966' },
  Weekly: { label: 'Your Point:', value: '8.412' },
  Semester: { label: 'Your Point:', value: '9.104' },
}

export const performanceBadge = 'Point Progress'

export type LeaderboardRow = {
  rank: number
  trend: 'up' | 'down'
  name: string
  avatar: string
  course: number
  hour: number
  point: string
}

export const leaderboard: LeaderboardRow[] = [
  { rank: 1, trend: 'up', name: 'Charlie Rawal', avatar: 'https://i.pravatar.cc/80?img=12', course: 53, hour: 250, point: '13.450' },
  { rank: 2, trend: 'up', name: 'Ariana Agarwal', avatar: 'https://i.pravatar.cc/80?img=32', course: 88, hour: 212, point: '10.333' },
  { rank: 3, trend: 'down', name: 'Maietry Prajapati', avatar: 'https://i.pravatar.cc/80?img=47', course: 41, hour: 198, point: '9.870' },
  { rank: 4, trend: 'up', name: 'Rohan Mehta', avatar: 'https://i.pravatar.cc/80?img=15', course: 37, hour: 175, point: '9.210' },
  { rank: 5, trend: 'down', name: 'Sara Khan', avatar: 'https://i.pravatar.cc/80?img=25', course: 29, hour: 160, point: '8.966' },
]

export type ProfileData = {
  name: string
  role: string
  avatar: string
  verified: boolean
  progress: number
}

export const profile: ProfileData = {
  name: 'Maietry Prajapati',
  role: 'College Student',
  avatar: 'https://i.pravatar.cc/120?img=47',
  verified: true,
  progress: 0.62,
}

export type CalendarData = {
  monthLabel: string
  weekdays: string[]
  days: number
  selectedDay: number
  eventDays: number[]
}

export const calendar: CalendarData = {
  monthLabel: 'December 2021',
  weekdays: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
  days: 31,
  selectedDay: 25,
  eventDays: [10, 18, 25],
}

export type SubTask = {
  id: string
  title: string
  done: boolean
}

export type Task = {
  id: string
  title: string
  category: string
  time: string
  done: boolean
  subtasks: SubTask[]
}

export const todoList: Task[] = [
  {
    id: 't1',
    title: 'Developing Restaurant Apps',
    category: 'Programming',
    time: '08:00 AM',
    done: false,
    subtasks: [
      { id: 't1-1', title: 'Integrate API', done: false },
      { id: 't1-2', title: 'Slicing Home Screen', done: true },
    ],
  },
  {
    id: 't2',
    title: 'Research Objective User',
    category: 'Product Design',
    time: '02:40 PM',
    done: false,
    subtasks: [],
  },
  {
    id: 't3',
    title: 'Report Analysis P2P Business',
    category: 'Business',
    time: '04:50 PM',
    done: true,
    subtasks: [],
  },
]

export const notifications = [
  { id: 'n1', title: 'New assignment posted', body: 'Branding Design module 3 is due Friday.', time: '2h ago', unread: true },
  { id: 'n2', title: 'Report ready', body: 'Your weekly performance report is available.', time: '1d ago', unread: true },
  { id: 'n3', title: 'Inbox', body: 'You have 3 unread messages.', time: '2d ago', unread: false },
]

export const emptyStates = {
  search: 'No courses match your search.',
  chart: 'No hours data available.',
  leaderboard: 'No learners on the leaderboard yet.',
  todo: 'Nothing to do right now.',
}
