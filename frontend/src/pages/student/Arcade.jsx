import React, { useState } from 'react';

const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

const GAMES_3D = [
  { slug: 'phet', title: 'PhET Simulations', desc: 'Play with math and science experiments. Great for kids.', path: '/games/phet/index.html', level: 'Beginner', subject: 'Science' },
  { slug: 'blockly-games', title: 'Blockly Games', desc: 'Drag blocks to solve puzzles. Great for kids.', path: 'https://blockly.games', external: true, level: 'Beginner', subject: 'Coding' },
  { slug: 'sky-isles', title: 'Sky Isles', desc: 'Explore floating islands in 3D. For older kids.', path: '/games/sky-isles/index.html', level: 'Intermediate', subject: 'Games' },
  { slug: 'ex-baron', title: 'Baron Flight', desc: 'Fly a biplane. For older kids.', path: '/games/ex-baron/index.html', level: 'Intermediate', subject: 'Games' },
  { slug: 'abyssal-garden', title: 'Abyssal Garden', desc: 'Explore an underwater world. Advanced.', path: '/games/abyssal-garden/index.html', level: 'Advanced', subject: 'Games' },
  { slug: 'tinyworld', title: 'TinyWorld', desc: 'Explore three islands. Advanced.', path: '/games/tinyworld/index.html', level: 'Advanced', subject: 'Games' },
  { slug: 'cayley', title: 'Cayley Flight', desc: 'Fly a plane in the browser. Advanced.', path: '/games/cayley/index.html', level: 'Advanced', subject: 'Games' },
];

const LOGIC_GAMES = [
  { title: 'Guess the Number', desc: 'Loops, if/else, binary search.', path: '/games/offline-school/guess-the-number.html', level: 'Beginner' },
  { title: 'Rock Paper Scissors', desc: 'Conditions, random, counters.', path: '/games/offline-school/rock-paper-scissors.html', level: 'Beginner' },
  { title: 'Tic Tac Toe', desc: '2D arrays, win checking.', path: '/games/offline-school/tic-tac-toe.html', level: 'Beginner' },
  { title: 'Memory Match', desc: 'Arrays, events, shuffle.', path: '/games/offline-school/memory-match.html', level: 'Beginner' },
  { title: 'Mastermind', desc: 'Logic deduction, feedback loops.', path: '/games/offline-school/mastermind.html', level: 'Intermediate' },
  { title: 'Snake', desc: 'Arrays, timers, collision, state.', path: '/games/offline-school/snake.html', level: 'Intermediate' },
  { title: 'Age of Gaia', desc: 'Entities, game loop, economy, waves.', path: '/games/offline-school/age-of-gaia.html', level: 'Advanced' },
];

const COURSES = [
  { title: 'Learn to Code', desc: '50+ languages, interactive lessons (MIT).', path: '/learn-code/index.html', level: 'Beginner' },
  { title: 'English Reading Course', desc: 'Research-backed English reading, levels 0-7 (CC BY 4.0).', path: '/reading-course/course/level-0/start-here.md', level: 'Beginner' },
  { title: 'Web-Dev-For-Beginners', desc: 'HTML, CSS, JavaScript lessons for JHS/SHS (MIT).', path: 'https://microsoft.github.io/Web-Dev-For-Beginners/', external: true, level: 'Beginner' },
  { title: 'Blockly Games', desc: 'Block-based logic puzzles (Apache 2.0, hosted).', path: 'https://blockly.games', external: true, level: 'Beginner' },
  { title: 'PyQuest', desc: 'Python in 14 days, 215 exercises (MIT).', path: '/courses/pyquest/index.html', level: 'Intermediate' },
  { title: 'Platform Zero', desc: 'Multi-language code school (MIT).', path: '/courses/platform-zero/index.html', level: 'Advanced' },
];

export default function Arcade() {
  const [active, setActive] = useState(null);

  const play = (item) => {
    if (item.external) {
      window.open(item.path, '_blank', 'noopener,noreferrer');
    } else {
      setActive(item.path);
    }
  };

  const renderCards = (items) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {items.map((item) => (
        <div key={item.title} className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl p-4">
          <h3 className="font-semibold text-slate-900 dark:text-white">{item.title}</h3>
          <p className="text-xs text-slate-500 dark:text-white/50 mt-1">{item.desc}</p>
          <div className="mt-3 flex gap-2">
            <button
              onClick={() => play(item)}
              className="px-3 py-1.5 text-xs bg-[#7C3AED] text-white rounded-lg hover:bg-[#8B5CF6]"
            >
              Play
            </button>
            <a
              href={item.path}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 text-xs border border-slate-200 dark:border-white/10 rounded-lg text-slate-700 dark:text-white/70"
            >
              Open
            </a>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Practice & Games</h1>
        <p className="text-sm text-slate-500 dark:text-white/50 mt-1">
          3D games, logic games, and interactive courses for NexusLearn, grouped by level. Progress saves in your browser.
        </p>
      </div>

      <section className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl p-4">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">Interactive Lesson Notes</h2>
        <p className="text-xs text-slate-500 dark:text-white/50 mb-3">
          freeCodeCamp-style lessons with a live code editor and tests. Open in a new tab.
        </p>
        <a
          href="/lesson-notes/index.html"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block px-3 py-1.5 text-xs bg-[#7C3AED] text-white rounded-lg hover:bg-[#8B5CF6]"
        >
          Open Lesson Notes
        </a>
      </section>

      {LEVELS.map((level) => {
        const games = GAMES_3D.filter((g) => g.level === level);
        const logic = LOGIC_GAMES.filter((g) => g.level === level);
        const courses = COURSES.filter((c) => c.level === level);
        if (games.length === 0 && logic.length === 0 && courses.length === 0) return null;
        return (
          <section key={level}>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-3">{level}</h2>
            {games.length > 0 && (
              <div className="mb-4">
                <h3 className="text-sm font-medium text-slate-600 dark:text-white/60 mb-2">3D Games</h3>
                {renderCards(games)}
              </div>
            )}
            {logic.length > 0 && (
              <div className="mb-4">
                <h3 className="text-sm font-medium text-slate-600 dark:text-white/60 mb-2">Logic Games for Kids</h3>
                {renderCards(logic)}
              </div>
            )}
            {courses.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-slate-600 dark:text-white/60 mb-2">Interactive Courses</h3>
                {renderCards(courses)}
              </div>
            )}
          </section>
        );
      })}

      {active && (
        <section className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 dark:border-white/10">
            <span className="text-sm font-medium text-slate-900 dark:text-white">Now playing</span>
            <button onClick={() => setActive(null)} className="text-xs text-slate-500 dark:text-white/50 hover:text-slate-900 dark:hover:text-white">Close</button>
          </div>
          <iframe src={active} className="w-full h-[480px] border-0" title="game" />
        </section>
      )}
    </div>
  );
}