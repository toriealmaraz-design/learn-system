/**
 * Science + Computer Skills games (2 of 2 batches):
 * States of Matter, Solar System Explorer, Plant Growth Lab, Simple Experiments,
 * Typing Race, File Sorter.
 */
import React, { useState, useEffect } from 'react';
import GameShell from './GameShell';

// ─── States of Matter ─────────────────────────────────────────────────────
const MATTER = [
  { name: 'Ice', state: 'solid' }, { name: 'Water (liquid)', state: 'liquid' },
  { name: 'Oxygen gas', state: 'gas' }, { name: 'Rock', state: 'solid' },
  { name: 'Steam', state: 'gas' }, { name: 'Milk', state: 'liquid' },
  { name: 'Iron nail', state: 'solid' }, { name: 'Air', state: 'gas' },
];

export function StatesOfMatter({ onFinish }) {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [message, setMessage] = useState(null);
  const [done, setDone] = useState(false);

  const answer = (state) => {
    const correct = MATTER[index].state === state;
    setScore((s) => (correct ? s + 1 : s));
    setMessage(correct ? { type: 'ok', text: `${MATTER[index].name} is a ${state}.` } : { type: 'bad', text: `${MATTER[index].name} is ${MATTER[index].state}.` });
    if (index + 1 >= MATTER.length) { setDone(true); onFinish?.({ score }); }
    else setIndex((i) => i + 1);
  };

  if (done) return <GameShell title="States of Matter" subject="Science" footer={<span>Score: {score} / {MATTER.length}</span>}><p className="gs-msg gs-ok">Complete!</p></GameShell>;

  return (
    <GameShell title="States of Matter" subject="Science" footer={<span>Score: {score} · {index + 1}/{MATTER.length}</span>}>
      <p>Is {MATTER[index].name} a solid, liquid, or gas?</p>
      <div className="gs-row" style={{ marginTop: 12 }}>
        <button className="gs-btn" onClick={() => answer('solid')}>Solid</button>
        <button className="gs-btn gs-btn--ghost" onClick={() => answer('liquid')}>Liquid</button>
        <button className="gs-btn gs-btn--ghost" onClick={() => answer('gas')}>Gas</button>
      </div>
      {message && <p className={`gs-msg ${message.type === 'ok' ? 'gs-ok' : 'gs-bad'}`}>{message.text}</p>}
    </GameShell>
  );
}

// ─── Solar System Explorer ────────────────────────────────────────────────
const PLANETS = [
  { name: 'Mercury', facts: 'Smallest planet, closest to the Sun.' },
  { name: 'Venus', facts: 'Hottest planet, thick atmosphere.' },
  { name: 'Earth', facts: 'Our home; has liquid water.' },
  { name: 'Mars', facts: 'The Red Planet.' },
  { name: 'Jupiter', facts: 'Largest planet; Great Red Spot.' },
  { name: 'Saturn', facts: 'Famous for its rings.' },
  { name: 'Uranus', facts: 'Ice giant, tilted on its side.' },
  { name: 'Neptune', facts: 'Farthest planet; strong winds.' },
];

export function SolarSystemExplorer({ onFinish }) {
  const [q, setQ] = useState(null);
  const [score, setScore] = useState(0);
  const [message, setMessage] = useState(null);
  const [done, setDone] = useState(false);

  const newQ = () => {
    const p = PLANETS[Math.floor(Math.random() * PLANETS.length)];
    const questions = [
      { q: `Which planet is ${p.facts}`, answer: p.name },
      { q: `Which planet is known for: ${p.facts}`, answer: p.name },
    ];
    const question = questions[Math.floor(Math.random() * questions.length)];
    const wrong = PLANETS.filter((x) => x.name !== p.name);
    const distractors = wrong.sort(() => 0.5 - Math.random()).slice(0, 3).map((x) => x.name);
    setQ({ text: question.q, options: [p.name, ...distractors].sort(() => 0.5 - Math.random()), answer: p.name });
  };

  useEffect(() => { if (!done) newQ(); /* eslint-disable-next-line */ }, [done]);

  const answer = (choice) => {
    const correct = choice === q.answer;
    setScore((s) => (correct ? s + 1 : s));
    setMessage(correct ? { type: 'ok', text: `Correct! ${q.text}` } : { type: 'bad', text: `The answer was ${q.answer}.` });
    if (score + (correct ? 1 : 0) >= 8) { setDone(true); onFinish?.({ score }); }
    else setTimeout(newQ, 700);
  };

  if (done) return <GameShell title="Solar System Explorer" subject="Science" footer={<span>Score: {score} / 8</span>}><p className="gs-msg gs-ok">Complete!</p></GameShell>;

  return (
    <GameShell title="Solar System Explorer" subject="Science" footer={<span>Score: {score}</span>}>
      <p>{q?.text}</p>
      <div className="gs-row" style={{ marginTop: 12, flexDirection: 'column', alignItems: 'stretch' }}>
        {q?.options.map((opt) => (
          <button key={opt} className="gs-btn gs-btn--ghost" style={{ justifyContent: 'flex-start' }} onClick={() => answer(opt)}>
            {opt}
          </button>
        ))}
      </div>
      {message && <p className={`gs-msg ${message.type === 'ok' ? 'gs-ok' : 'gs-bad'}`}>{message.text}</p>}
    </GameShell>
  );
}

// ─── Plant Growth Lab: variable experiments ───────────────────────────────
export function PlantGrowthLab({ onFinish }) {
  const [water, setWater] = useState(3);
  const [light, setLight] = useState(3);
  const [growth, setGrowth] = useState(null);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [message, setMessage] = useState(null);
  const [done, setDone] = useState(false);

  // Growth peaks around water=5, light=6 (idealised model)
  const run = () => {
    const ideal = (Math.abs(water - 5) + Math.abs(light - 6));
    const g = Math.max(0, 10 - ideal * 2);
    setGrowth(g);
  };

  useEffect(() => { if (!done) setGrowth(null); /* eslint-disable-next-line */ }, [done]);

  const check = () => {
    const ideal = (Math.abs(water - 5) + Math.abs(light - 6)) === 0;
    setMessage(ideal ? { type: 'ok', text: 'Perfect conditions! The plant grew tall.' } : { type: 'bad', text: 'The plant did not grow well. Adjust the variables.' });
    if (ideal) {
      setScore((s) => s + 1);
      if (round >= 6) { setDone(true); onFinish?.({ score }); }
      else setRound((r) => r + 1);
    }
  };

  if (done) return <GameShell title="Plant Growth Lab" subject="Science" footer={<span>Score: {score} / 6</span>}><p className="gs-msg gs-ok">Lab complete!</p></GameShell>;

  return (
    <GameShell title="Plant Growth Lab" subject="Science" footer={<span>Round {Math.min(round, 6)}/6 · Score: {score}</span>}>
      <p>Set the water and light to help the plant grow the most.</p>
      <div style={{ margin: '14px 0' }}>
        <label className="gs-chip" style={{ display: 'block', marginBottom: 8 }}>Water: {water} cups
          <input type="range" min="0" max="10" value={water} onChange={(e) => setWater(Number(e.target.value))} style={{ display: 'block', width: '100%' }} />
        </label>
        <label className="gs-chip" style={{ display: 'block' }}>Light: {light}
          <input type="range" min="0" max="10" value={light} onChange={(e) => setLight(Number(e.target.value))} style={{ display: 'block', width: '100%' }} />
        </label>
      </div>
      {growth !== null && <p className="gs-chip">Estimated growth: {growth}/10</p>}
      <div className="gs-row">
        <button className="gs-btn" onClick={run}>Run experiment</button>
        <button className="gs-btn gs-btn--ghost" onClick={check}>Check result</button>
      </div>
      {message && <p className={`gs-msg ${message.type === 'ok' ? 'gs-ok' : 'gs-bad'}`}>{message.text}</p>}
    </GameShell>
  );
}

// ─── Simple Experiments: order the steps ──────────────────────────────────
const EXPERIMENTS = {
  dissolving: ['Add water to the cup.', 'Add the sugar to the water.', 'Stir the mixture.', 'The sugar dissolves.'],
  plant: ['Plant a seed in soil.', 'Water the soil.', 'Place near sunlight.', 'The seed sprouts.'],
  freezing: ['Heat water until it boils.', 'Pour hot water into a container.', 'Put it in the freezer.', 'The water freezes.'],
};

export function SimpleExperiments({ onFinish }) {
  const [key, setKey] = useState('dissolving');
  const [steps, setSteps] = useState([]);
  const [selected, setSelected] = useState([]);
  const [score, setScore] = useState(0);
  const [rounds, setRounds] = useState(0);
  const [message, setMessage] = useState(null);
  const [done, setDone] = useState(false);

  const newExperiment = () => {
    const ks = Object.keys(EXPERIMENTS);
    const k = ks[Math.floor(Math.random() * ks.length)];
    setKey(k);
    setSteps([...EXPERIMENTS[k]].sort(() => 0.5 - Math.random()));
    setSelected([]);
    setMessage(null);
  };

  useEffect(() => { if (!done) newExperiment(); /* eslint-disable-next-line */ }, [done]);

  const addStep = (step) => {
    if (selected.includes(step)) return;
    setSelected([...selected, step]);
  };
  const removeStep = (step) => setSelected(selected.filter((s) => s !== step));

  const check = () => {
    const correct = JSON.stringify(selected) === JSON.stringify(EXPERIMENTS[key]);
    setMessage(correct ? { type: 'ok', text: 'Correct order!' } : { type: 'bad', text: 'Not quite. Reorder the steps.' });
    if (correct) {
      const nextScore = score + 1;
      setScore(nextScore);
      const nextRounds = rounds + 1;
      setRounds(nextRounds);
      if (nextRounds >= 6) { setDone(true); onFinish?.({ score: nextScore }); }
      else setTimeout(newExperiment, 800);
    }
  };
  const roundTotal = () => score + (score >= 0 ? 0 : 0); // track via separate counter below

  if (done) return <GameShell title="Simple Experiments" subject="Science" footer={<span>Score: {score}</span>}><p className="gs-msg gs-ok">Complete!</p></GameShell>;

  return (
    <GameShell title="Simple Experiments" subject="Science" footer={<span>Score: {score}</span>}>
      <p>Put the experiment steps in the correct order (click to add, click again to remove).</p>
      <div style={{ margin: '12px 0' }}>
        {selected.map((s, i) => (
          <div key={s} className="gs-chip" style={{ display: 'flex', justifyContent: 'space-between', width: '100%', marginBottom: 6 }}>
            <span>{i + 1}. {s}</span>
            <button className="gs-btn gs-btn--ghost" style={{ padding: '2px 8px' }} onClick={() => removeStep(s)}>✕</button>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {steps.filter((s) => !selected.includes(s)).map((s) => (
          <button key={s} className="gs-btn gs-btn--ghost" style={{ justifyContent: 'flex-start' }} onClick={() => addStep(s)}>+ {s}</button>
        ))}
      </div>
      <div className="gs-row" style={{ marginTop: 12 }}>
        <button className="gs-btn" onClick={check}>Check order</button>
      </div>
      {message && <p className={`gs-msg ${message.type === 'ok' ? 'gs-ok' : 'gs-bad'}`}>{message.text}</p>}
    </GameShell>
  );
}

// ─── Typing Race ──────────────────────────────────────────────────────────
export function TypingRace({ onFinish }) {
  const TEXT = 'The quick brown fox jumps over the lazy dog while the sun sets slowly over the quiet hills.';
  const [index, setIndex] = useState(0);
  const [value, setValue] = useState('');
  const [score, setScore] = useState(0);
  const [start, setStart] = useState(null);
  const [message, setMessage] = useState(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!done && !start) setStart(Date.now());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  const change = (e) => {
    const v = e.target.value;
    setValue(v);
    if (!v.includes(' ') && v.length > 0 && start) {
      // check each completed word
      const typed = v.split(' ');
      const target = TEXT.split(' ').slice(0, typed.length);
      if (typed[typed.length - 1] === target[typed.length - 1]) {
        // correct word so far
      }
    }
  };

  const submit = (e) => {
    e.preventDefault();
    const typedWords = value.split(' ');
    const targetWords = TEXT.split(' ');
    let correct = 0;
    typedWords.forEach((w, i) => { if (w === targetWords[i]) correct += 1; });
    const accuracy = Math.round((correct / (typedWords.length || 1)) * 100);
    setScore(accuracy);
    setMessage({ type: 'ok', text: `You typed ${correct}/${typedWords.length} words correctly.` });
    setDone(true);
    onFinish?.({ score: accuracy, accuracy });
  };

  if (done) {
    return (
      <GameShell title="Typing Race" subject="Computer Skills" footer={<span>Accuracy: {score}%</span>}>
        <p className="gs-msg gs-ok">Typing test complete!</p>
      </GameShell>
    );
  }

  return (
    <GameShell title="Typing Race" subject="Computer Skills" footer={<span>Type the passage below, then submit.</span>}>
      <p style={{ lineHeight: 1.6 }}>{TEXT}</p>
      <form onSubmit={submit} style={{ marginTop: 12 }}>
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          rows={4}
          placeholder="Start typing here..."
          className="gs-chip"
          style={{ width: '100%', background: '#0f172a', color: '#fff', border: '1px solid rgba(255,255,255,.15)', padding: 12, fontFamily: 'monospace', fontSize: '1rem' }}
        />
        <div className="gs-row" style={{ marginTop: 10 }}>
          <button className="gs-btn" type="submit">Submit</button>
        </div>
      </form>
      {message && <p className={`gs-msg ${message.type === 'ok' ? 'gs-ok' : 'gs-bad'}`}>{message.text}</p>}
    </GameShell>
  );
}

// ─── File Sorter: drag-ish file to folder (click-based) ───────────────────
const FILES = [
  { name: 'report.pdf', folder: 'Documents' },
  { name: 'photo.jpg', folder: 'Pictures' },
  { name: 'song.mp3', folder: 'Music' },
  { name: 'budget.xlsx', folder: 'Spreadsheets' },
  { name: 'video.mp4', folder: 'Videos' },
  { name: 'notes.txt', folder: 'Documents' },
  { name: 'icon.png', folder: 'Pictures' },
  { name: 'track.wav', folder: 'Music' },
];

export function FileSorter({ onFinish }) {
  const [queue, setQueue] = useState(FILES);
  const [score, setScore] = useState(0);
  const [message, setMessage] = useState(null);
  const [done, setDone] = useState(false);

  const sort = (folder) => {
    if (!queue.length) return;
    const file = queue[0];
    const correct = file.folder === folder;
    setScore((s) => (correct ? s + 1 : s));
    setMessage(correct ? { type: 'ok', text: `${file.name} → ${folder}` } : { type: 'bad', text: `${file.name} belongs in ${file.folder}.` });
    const next = queue.slice(1);
    setQueue(next);
    if (next.length === 0) { setDone(true); onFinish?.({ score }); }
  };

  if (done) return <GameShell title="File Sorter" subject="Computer Skills" footer={<span>Score: {score} / {FILES.length}</span>}><p className="gs-msg gs-ok">All files sorted!</p></GameShell>;

  const current = queue[0];

  return (
    <GameShell title="File Sorter" subject="Computer Skills" footer={<span>Score: {score} · Left: {queue.length}</span>}>
      <p>Which folder does this file belong in?</p>
      <p className="gs-chip" style={{ fontSize: '1.2rem', fontWeight: 700, margin: '12px 0' }}>📄 {current?.name}</p>
      <div className="gs-row" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
        {['Documents', 'Pictures', 'Music', 'Videos', 'Spreadsheets'].map((f) => (
          <button key={f} className="gs-btn gs-btn--ghost" style={{ justifyContent: 'flex-start' }} onClick={() => sort(f)}>
            📁 {f}
          </button>
        ))}
      </div>
      {message && <p className={`gs-msg ${message.type === 'ok' ? 'gs-ok' : 'gs-bad'}`}>{message.text}</p>}
    </GameShell>
  );
}

export default { StatesOfMatter, SolarSystemExplorer, PlantGrowthLab, SimpleExperiments, TypingRace, FileSorter };