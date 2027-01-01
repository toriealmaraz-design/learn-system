/**
 * Math games (1 of 2): Number Crunch, Fraction Pizza, Shape Sorter, Math Maze.
 * Each is a self-contained playable mini-game with a score and feedback.
 * They are simplified, self-contained versions of the 20 seeded game concepts.
 */
import React, { useState, useEffect } from 'react';
import GameShell from './GameShell';

// ─── Number Crunch: timed mental arithmetic ───────────────────────────────
export function NumberCrunch({ onFinish }) {
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [current, setCurrent] = useState(null);
  const [input, setInput] = useState('');
  const [message, setMessage] = useState(null);
  const [done, setDone] = useState(false);

  const newProblem = () => {
    const a = 5 + Math.floor(Math.random() * 40);
    const b = 2 + Math.floor(Math.random() * 20);
    const op = Math.random() < 0.5 ? '+' : '×';
    const answer = op === '+' ? a + b : a * b;
    setCurrent({ text: `${a} ${op} ${b}`, answer });
    setInput('');
  };

  useEffect(() => {
    if (!done) newProblem();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  const submit = (e) => {
    e.preventDefault();
    if (!current) return;
    const val = parseInt(input, 10);
    if (Number.isNaN(val)) return;
    const correct = val === current.answer;
    setScore((s) => (correct ? s + 1 : s));
    setAnswered((n) => n + 1);
    setMessage(correct ? { type: 'ok', text: 'Correct!' } : { type: 'bad', text: `Not quite — answer was ${current.answer}` });
    if (answered + 1 >= 10) {
      setDone(true);
      onFinish?.({ score, accuracy: Math.round(((correct ? score + 1 : score) / (answered + 1)) * 100) });
    } else {
      setTimeout(newProblem, 600);
    }
  };

  if (done) {
    return (
      <GameShell title="Number Crunch" subject="Math" footer={<span>Final score: {score} / 10</span>}>
        <p className="gs-msg gs-ok">Round complete!</p>
      </GameShell>
    );
  }

  return (
    <GameShell title="Number Crunch" subject="Math" footer={<span>Score: {score} · Answered: {answered}/10</span>}>
      <p className="gs-chip" style={{ fontSize: '1.6rem', fontWeight: 700 }}>{current?.text}</p>
      <form onSubmit={submit} className="gs-row" style={{ marginTop: 14 }}>
        <input
          autoFocus
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="?"
          className="gs-chip"
          style={{ fontSize: '1.3rem', padding: '10px 16px', background: '#0f172a', color: '#fff', border: '1px solid rgba(255,255,255,.15)' }}
        />
        <button className="gs-btn" type="submit">Check</button>
      </form>
      {message && <p className={`gs-msg ${message.type === 'ok' ? 'gs-ok' : 'gs-bad'}`}>{message.text}</p>}
    </GameShell>
  );
}

// ─── Fraction Pizza: visual fractions ─────────────────────────────────────
export function FractionPizza({ onFinish }) {
  const [denominator, setDenominator] = useState(4);
  const [shaded, setShaded] = useState(1);
  const [answer, setAnswer] = useState('');
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [message, setMessage] = useState(null);
  const [done, setDone] = useState(false);

  const newRound = () => {
    const den = 2 + Math.floor(Math.random() * 6); // 2..7
    const num = 1 + Math.floor(Math.random() * (den - 1)); // not whole
    setDenominator(den);
    setShaded(num);
    setAnswer('');
    setMessage(null);
  };

  useEffect(() => { if (!done) newRound(); /* eslint-disable-next-line */ }, [done]);

  const submit = (e) => {
    e.preventDefault();
    const val = parseInt(answer, 10);
    if (Number.isNaN(val)) return;
    const correct = val === shaded;
    setScore((s) => (correct ? s + 1 : s));
    setMessage(correct ? { type: 'ok', text: 'Correct fraction!' } : { type: 'bad', text: `It's ${shaded}/${denominator}` });
    if (round >= 8) { setDone(true); onFinish?.({ score }); }
    else setRound((r) => r + 1);
  };

  const cells = [];
  for (let i = 0; i < denominator; i += 1) cells.push(i < shaded);

  if (done) {
    return (
      <GameShell title="Fraction Pizza" subject="Math" footer={<span>Score: {score} / 8</span>}>
        <p className="gs-msg gs-ok">Round complete!</p>
      </GameShell>
    );
  }

  return (
    <GameShell title="Fraction Pizza" subject="Math" footer={<span>Round {Math.min(round, 8)}/8 · Score: {score}</span>}>
      <p>What fraction of the pizza is shaded?</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, maxWidth: 320, margin: '12px 0' }}>
        {cells.map((filled, i) => (
          <div key={i} style={{
            width: 44, height: 44, borderRadius: 8, display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontWeight: 700,
            background: filled ? '#f59e0b' : '#334155',
            color: filled ? '#1f2937' : '#94a3b8',
            border: '1px solid rgba(255,255,255,.15)',
          }}>{filled ? '🍕' : ''}</div>
        ))}
      </div>
      <form onSubmit={submit} className="gs-row">
        <input value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="numerator" className="gs-chip" style={{ background: '#0f172a', color: '#fff', border: '1px solid rgba(255,255,255,.15)', padding: '8px 12px' }} />
        <span style={{ color: 'var(--gs-muted, #94a3b8)' }}>/</span>
        <input value={denominator} readOnly className="gs-chip" style={{ background: '#0f172a', color: '#fff', border: '1px solid rgba(255,255,255,.15)', padding: '8px 12px', width: 70, textAlign: 'center' }} />
        <button className="gs-btn" type="submit">Check</button>
      </form>
      {message && <p className={`gs-msg ${message.type === 'ok' ? 'gs-ok' : 'gs-bad'}`}>{message.text}</p>}
    </GameShell>
  );
}

// ─── Shape Sorter: classify shapes by properties ──────────────────────────
const SHAPES = [
  { name: 'Circle', sides: 0, corners: 0, kind: '2D' },
  { name: 'Triangle', sides: 3, corners: 3, kind: '2D' },
  { name: 'Square', sides: 4, corners: 4, kind: '2D' },
  { name: 'Rectangle', sides: 4, corners: 4, kind: '2D' },
  { name: 'Pentagon', sides: 5, corners: 5, kind: '2D' },
  { name: 'Hexagon', sides: 6, corners: 6, kind: '2D' },
  { name: 'Cube', sides: 6, corners: 8, kind: '3D' },
  { name: 'Sphere', sides: 0, corners: 0, kind: '3D' },
];

export function ShapeSorter({ onFinish }) {
  const [deck, setDeck] = useState([]);
  const [current, setCurrent] = useState(null);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [message, setMessage] = useState(null);
  const [done, setDone] = useState(false);

  const setup = () => {
    const pool = [...SHAPES];
    for (let i = pool.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const picks = pool.slice(0, 10);
    setDeck(picks);
    setCurrent(picks[0]);
  };

  useEffect(() => { if (!done) setup(); /* eslint-disable-next-line */ }, [done]);

  const answer = (kind) => {
    if (!current) return;
    const correct = kind === current.kind;
    setScore((s) => (correct ? s + 1 : s));
    setAnswered((n) => n + 1);
    setMessage(correct ? { type: 'ok', text: `${current.name} is ${current.kind}.` } : { type: 'bad', text: `${current.name} is ${current.kind}, not ${kind}.` });
    const next = deck[answered + 1];
    if (answered + 1 >= 10 || !next) { setDone(true); onFinish?.({ score }); }
    else { setCurrent(next); setAnswerEmpty(); }
  };
  const setAnswerEmpty = () => setMessage(null);

  if (done) {
    return (
      <GameShell title="Shape Sorter" subject="Math" footer={<span>Score: {score} / 10</span>}>
        <p className="gs-msg gs-ok">Round complete!</p>
      </GameShell>
    );
  }

  return (
    <GameShell title="Shape Sorter" subject="Math" footer={<span>Score: {score} · {answered}/10</span>}>
      <p>Is this shape 2D (flat) or 3D (solid)?</p>
      {current && (
        <div style={{ fontSize: '3rem', textAlign: 'center', margin: '14px 0' }}>
          {current.name === 'Circle' && '○'}
          {current.name === 'Sphere' && '●'}
          {['Triangle', 'Square', 'Rectangle', 'Pentagon', 'Hexagon'].includes(current.name) && '⬢'}
          {current.name === 'Cube' && '▣'}
        </div>
      )}
      <p style={{ margin: 0, fontWeight: 700 }}>{current?.name}</p>
      <div className="gs-row" style={{ marginTop: 12 }}>
        <button className="gs-btn" onClick={() => answer('2D')}>2D (flat)</button>
        <button className="gs-btn gs-btn--ghost" onClick={() => answer('3D')}>3D (solid)</button>
      </div>
      {message && <p className={`gs-msg ${message.type === 'ok' ? 'gs-ok' : 'gs-bad'}`}>{message.text}</p>}
    </GameShell>
  );
}

// ─── Math Maze: solve to move through the maze ────────────────────────────
export function MathMaze({ onFinish }) {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  const [op, setOp] = useState('+');
  const [answer, setAnswer] = useState('');
  const [score, setScore] = useState(0);
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState(null);
  const [done, setDone] = useState(false);

  const newStep = () => {
    const x = 2 + Math.floor(Math.random() * 30);
    const y = 2 + Math.floor(Math.random() * 20);
    const ops = ['+', '-'];
    const chosen = op === '-' ? '-' : '+';
    setOp(chosen);
    setA(x); setB(y);
    setAnswer('');
    setMessage(null);
  };

  useEffect(() => { if (!done) newStep(); /* eslint-disable-next-line */ }, [done]);

  const submit = (e) => {
    e.preventDefault();
    const val = parseInt(answer, 10);
    if (Number.isNaN(val)) return;
    const correct = op === '+' ? a + b : a - b;
    const ok = val === correct;
    setScore((s) => (ok ? s + 1 : s));
    setMessage(ok ? { type: 'ok', text: 'Right — move forward!' } : { type: 'bad', text: `Answer was ${correct}.` });
    if (step >= 8) { setDone(true); onFinish?.({ score }); }
    else setStep((s) => s + 1);
  };

  if (done) {
    return (
      <GameShell title="Math Maze" subject="Math" footer={<span>Score: {score} / 8</span>}>
        <p className="gs-msg gs-ok">Maze complete!</p>
      </GameShell>
    );
  }

  return (
    <GameShell title="Math Maze" subject="Math" footer={<span>Step {Math.min(step, 8)}/8 · Score: {score}</span>}>
      <p>Solve to move to the next cell of the maze.</p>
      <p className="gs-chip" style={{ fontSize: '1.4rem', fontWeight: 700 }}>{a} {op} {b} = ?</p>
      <form onSubmit={submit} className="gs-row" style={{ marginTop: 12 }}>
        <input value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="?" className="gs-chip" style={{ background: '#0f172a', color: '#fff', border: '1px solid rgba(255,255,255,.15)', padding: '10px 16px', fontSize: '1.2rem' }} />
        <button className="gs-btn" type="submit">Go</button>
      </form>
      {message && <p className={`gs-msg ${message.type === 'ok' ? 'gs-ok' : 'gs-bad'}`}>{message.text}</p>}
    </GameShell>
  );
}

export default { NumberCrunch, FractionPizza, ShapeSorter, MathMaze };