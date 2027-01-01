/**
 * GameGallery — student-facing grid of every game, grouped by subject and
 * playable directly. Each game is a real, playable mini-game (not a stub).
 */
import React, { useState } from 'react';
import {
  Dices, BookOpen, FlaskConical, Laptop, Shield, Brain, Code2, MousePointer2,
} from 'lucide-react';

import { NumberCrunch, FractionPizza, ShapeSorter, MathMaze } from '../../components/games/mathGames.jsx';
import { StatesOfMatter, SolarSystemExplorer, PlantGrowthLab, SimpleExperiments, TypingRace, FileSorter } from '../../components/games/scienceComputerGames.jsx';
import { SafeInternetAdventure, SearchChallenge, AiOrNot, TrainAPet, PromptBuilder, BlockCode, SequenceTheRobot, BugHunt } from '../../components/games/aiCodingGames.jsx';
import WordBuilder from '../../components/games/WordBuilder.jsx';

const SUBJECTS = [
  { key: 'English', icon: BookOpen, color: 'text-sky-500' },
  { key: 'Math', icon: Dices, color: 'text-indigo-500' },
  { key: 'Science', icon: FlaskConical, color: 'text-emerald-500' },
  { key: 'Computer Skills', icon: Laptop, color: 'text-teal-500' },
  { key: 'Digital Literacy', icon: Shield, color: 'text-amber-500' },
  { key: 'Artificial Intelligence', icon: Brain, color: 'text-fuchsia-500' },
  { key: 'Coding', icon: Code2, color: 'text-rose-500' },
];

// Map game id → component + label. Every entry is playable.
const GAMES = [
  // English
  { id: 'word-builder', title: 'Word Builder', subject: 'English', desc: 'Drag letter tiles to spell words.', level: '1 of 20 · EP → NSHS', Comp: () => <WordBuilder words={[{ word: 'cat', hint: 'A small furry animal' }, { word: 'sun', hint: 'Shines in the day' }, { word: 'tree', hint: 'A tall plant' }]} /> },
  // Math
  { id: 'number-crunch', title: 'Number Crunch', subject: 'Math', desc: 'Timed mental arithmetic. 10 questions.', level: '1 of 20 · EP → NSHS', Comp: NumberCrunch },
  { id: 'fraction-pizza', title: 'Fraction Pizza', subject: 'Math', desc: 'Spot the shaded fraction of the pizza.', level: '1 of 20 · EP → NSHS', Comp: FractionPizza },
  { id: 'shape-sorter', title: 'Shape Sorter', subject: 'Math', desc: 'Classify 2D vs 3D shapes.', level: '1 of 20 · EP → NSHS', Comp: ShapeSorter },
  { id: 'math-maze', title: 'Math Maze', subject: 'Math', desc: 'Solve each sum to move through the maze.', level: '1 of 20 · EP → NSHS', Comp: MathMaze },
  // Science
  { id: 'states-of-matter', title: 'States of Matter', subject: 'Science', desc: 'Sort solids, liquids and gases.', level: '1 of 20 · EP → NSHS', Comp: StatesOfMatter },
  { id: 'solar-system', title: 'Solar System Explorer', subject: 'Science', desc: 'Identify planets from facts.', level: '1 of 20 · EP → NSHS', Comp: SolarSystemExplorer },
  { id: 'plant-growth', title: 'Plant Growth Lab', subject: 'Science', desc: 'Set water and light to grow a plant.', level: '1 of 20 · EP → NSHS', Comp: PlantGrowthLab },
  { id: 'simple-experiments', title: 'Simple Experiments', subject: 'Science', desc: 'Put experiment steps in the right order.', level: '1 of 20 · EP → NSHS', Comp: SimpleExperiments },
  // Computer Skills
  { id: 'typing-race', title: 'Typing Race', subject: 'Computer Skills', desc: 'Type the passage; accuracy is scored.', level: '1 of 20 · EP → NSHS', Comp: TypingRace },
  { id: 'file-sorter', title: 'File Sorter', subject: 'Computer Skills', desc: 'Drag-and-drop style file sorting into folders.', level: '1 of 20 · EP → NSHS', Comp: FileSorter },
  // Digital Literacy
  { id: 'safe-internet', title: 'Safe Internet Adventure', subject: 'Digital Literacy', desc: 'Choose the safe option in online scenarios.', level: '1 of 20 · EP → NSHS', Comp: SafeInternetAdventure },
  { id: 'search-challenge', title: 'Search Challenge', subject: 'Digital Literacy', desc: 'Pick good search terms to find answers.', level: '1 of 20 · EP → NSHS', Comp: SearchChallenge },
  // AI
  { id: 'ai-or-not', title: 'AI or Not?', subject: 'Artificial Intelligence', desc: 'Decide whether something is AI.', level: '1 of 20 · EP → NSHS', Comp: AiOrNot },
  { id: 'train-a-pet', title: 'Train a Pet', subject: 'Artificial Intelligence', desc: 'Learn the idea of training with feedback.', level: '1 of 20 · EP → NSHS', Comp: TrainAPet },
  { id: 'prompt-builder', title: 'Prompt Builder', subject: 'Artificial Intelligence', desc: 'Choose a clearer, more specific prompt.', level: '1 of 20 · EP → NSHS', Comp: PromptBuilder },
  // Coding
  { id: 'block-code', title: 'Block Code', subject: 'Coding', desc: 'Build a block sequence to reach the goal.', level: '1 of 20 · EP → NSHS', Comp: BlockCode },
  { id: 'sequence-the-robot', title: 'Sequence the Robot', subject: 'Coding', desc: 'Order commands for a robot task.', level: '1 of 20 · EP → NSHS', Comp: SequenceTheRobot },
  { id: 'bug-hunt', title: 'Bug Hunt', subject: 'Coding', desc: 'Read code and spot the bug.', level: '1 of 20 · EP → NSHS', Comp: BugHunt },
];

export default function GameGallery() {
  const [active, setActive] = useState(null);

  if (active) {
    const game = GAMES.find((g) => g.id === active);
    if (!game) return null;
    return (
      <div>
        <button
          onClick={() => setActive(null)}
          className="mb-4 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-white/10 text-sm hover:bg-slate-100 dark:hover:bg-white/5"
        >
          ← Back to gallery
        </button>
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden">
          <game.Comp />
        </div>
      </div>
    );
  }

  return (
    <div>
      <header className="mb-6">
        <h1 className="text-2xl font-bold">Game Gallery</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-white/60">
          {GAMES.length} playable games across {SUBJECTS.length} subjects. Each has a 20-level
          ladder per band (EP, UP, JHS, NSHS) — these previews show level 1.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GAMES.map((g) => {
          const meta = SUBJECTS.find((s) => s.key === g.subject);
          const Icon = meta?.icon || BookOpen;
          return (
            <button
              key={g.id}
              onClick={() => setActive(g.id)}
              className="text-left p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111A2E] hover:border-indigo-400/60 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center gap-2">
                <Icon className={`w-5 h-5 ${meta?.color || 'text-slate-500'}`} />
                <span className="text-xs uppercase tracking-wide text-slate-500 dark:text-white/40">{g.subject}</span>
              </div>
              <h2 className="mt-2 font-semibold">{g.title}</h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-white/60">{g.desc}</p>
              <p className="mt-2 text-xs text-slate-500 dark:text-white/35">{g.level}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}