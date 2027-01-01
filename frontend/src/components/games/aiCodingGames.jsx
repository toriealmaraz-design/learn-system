/**
 * Digital Literacy + AI + Coding games (final batch):
 * Safe Internet Adventure, Search Challenge, AI or Not?, Train a Pet,
 * Prompt Builder, Block Code, Sequence the Robot, Bug Hunt.
 */
import React, { useState, useEffect } from 'react';
import GameShell from './GameShell';

// ─── Safe Internet Adventure: choose the safe option ─────────────────────
const SCENARIOS = [
  { q: 'An email asks you to click a link to "verify your account now". What is safest?', options: ['Click the link and log in', 'Check the sender and go to the site directly', 'Reply with your password'], answer: 1 },
  { name: 'A strong password is…', options: ['123456', 'yourname2024', 'X7#kq!9LmZ2p'], answer: 2 },
  { q: 'Someone asks for your OTP (code). What do you do?', options: ['Share it', 'Ignore and tell a trusted adult', 'Post it on social media'], answer: 1 },
  { q: 'You got a free gift but must "pay a small fee". Best choice?', options: ['Pay the fee', 'Be suspicious — it may be a scam', 'Give your bank details'], answer: 1 },
  { q: 'It is safe to share your home address with…', options: ['Anyone online', 'Only people you trust and know in real life', 'A stranger in a chat'], answer: 1 },
];

export function SafeInternetAdventure({ onFinish }) {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [message, setMessage] = useState(null);
  const [done, setDone] = useState(false);

  const answer = (choice) => {
    const correct = choice === SCENARIOS[index].answer;
    setScore((s) => (correct ? s + 1 : s));
    setMessage(correct ? { type: 'ok', text: 'Safe choice!' } : { type: 'bad', text: 'That one is risky. Choose the safe option next time.' });
    if (index + 1 >= SCENARIOS.length) { setDone(true); onFinish?.({ score }); }
    else setIndex((i) => i + 1);
  };

  if (done) return <GameShell title="Safe Internet Adventure" subject="Digital Literacy" footer={<span>Score: {score} / {SCENARIOS.length}</span>}><p className="gs-msg gs-ok">Complete!</p></GameShell>;

  const s = SCENARIOS[index];
  return (
    <GameShell title="Safe Internet Adventure" subject="Digital Literacy" footer={<span>Score: {score} · {index + 1}/{SCENARIOS.length}</span>}>
      <p>{s.q}</p>
      <div className="gs-row" style={{ flexDirection: 'column', alignItems: 'stretch', marginTop: 12 }}>
        {s.options.map((opt, i) => (
          <button key={i} className="gs-btn gs-btn--ghost" style={{ justifyContent: 'flex-start' }} onClick={() => answer(i)}>{opt}</button>
        ))}
      </div>
      {message && <p className={`gs-msg ${message.type === 'ok' ? 'gs-ok' : 'gs-bad'}`}>{message.text}</p>}
    </GameShell>
  );
}

// ─── Search Challenge: choose the best search terms ───────────────────────
export function SearchChallenge({ onFinish }) {
  const QUESTIONS = [
    { q: 'Find the first planet from the Sun.', good: 'first planet from the sun', bad: ['planet pizza', 'best planets 2024 party'] },
    { q: 'Find how to tie a shoelace.', good: 'how tie shoelace step by step', bad: ['shoelaces funny', 'shoe store'] },
    { q: 'Find the capital of Ghana.', good: 'capital of Ghana', bad: ['ghana music', 'ghana flags'] },
  ];
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [message, setMessage] = useState(null);
  const [done, setDone] = useState(false);

  const answer = (choice) => {
    const correct = choice === 0;
    setScore((s) => (correct ? s + 1 : s));
    setMessage(correct ? { type: 'ok', text: 'Good search terms!' } : { type: 'bad', text: 'Those terms are too vague/off-topic.' });
    if (index + 1 >= QUESTIONS.length) { setDone(true); onFinish?.({ score }); }
    else setIndex((i) => i + 1);
  };

  if (done) return <GameShell title="Search Challenge" subject="Digital Literacy" footer={<span>Score: {score} / {QUESTIONS.length}</span>}><p className="gs-msg gs-ok">Complete!</p></GameShell>;

  const q = QUESTIONS[index];
  return (
    <GameShell title="Search Challenge" subject="Digital Literacy" footer={<span>Score: {score} · {index + 1}/{QUESTIONS.length}</span>}>
      <p>{q.q}</p>
      <p style={{ fontSize: '.8rem', color: 'rgba(255,255,255,.5)' }}>Pick the search terms most likely to find the answer:</p>
      <div className="gs-row" style={{ flexDirection: 'column', alignItems: 'stretch', marginTop: 12 }}>
        <button className="gs-btn" onClick={() => answer(0)}>{q.good}</button>
        <button className="gs-btn gs-btn--ghost" onClick={() => answer(1)}>{q.bad[0]}</button>
        <button className="gs-btn gs-btn--ghost" onClick={() => answer(2)}>{q.bad[1]}</button>
      </div>
      {message && <p className={`gs-msg ${message.type === 'ok' ? 'gs-ok' : 'gs-bad'}`}>{message.text}</p>}
    </GameShell>
  );
}

// ─── AI or Not? ───────────────────────────────────────────────────────────
const ITEMS = [
  { name: 'A chatbot answering a question', isAI: true },
  { name: 'A calculator adding 2 + 2', isAI: false },
  { name: 'A phone unlocking by recognizing your face', isAI: true },
  { name: 'A light switch turning a bulb on', isAI: false },
  { name: 'Spam filtering in an email inbox', isAI: true },
  { name: 'A manual door handle', isAI: false },
];

export function AiOrNot({ onFinish }) {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [message, setMessage] = useState(null);
  const [done, setDone] = useState(false);

  const answer = (isAI) => {
    const correct = isAI === ITEMS[index].isAI;
    setScore((s) => (correct ? s + 1 : s));
    setMessage(correct ? { type: 'ok', text: 'Correct!' } : { type: 'bad', text: `Not quite — that is ${ITEMS[index].isAI ? 'AI' : 'not AI'}.` });
    if (index + 1 >= ITEMS.length) { setDone(true); onFinish?.({ score }); }
    else setIndex((i) => i + 1);
  };

  if (done) return <GameShell title="AI or Not?" subject="Artificial Intelligence" footer={<span>Score: {score} / {ITEMS.length}</span>}><p className="gs-msg gs-ok">Complete!</p></GameShell>;

  return (
    <GameShell title="AI or Not?" subject="Artificial Intelligence" footer={<span>Score: {score} · {index + 1}/{ITEMS.length}</span>}>
      <p>Is this an example of AI?</p>
      <p style={{ fontSize: '1.15rem', fontWeight: 700, margin: '10px 0' }}>{ITEMS[index].name}</p>
      <div className="gs-row">
        <button className="gs-btn" onClick={() => answer(true)}>Yes, it is AI</button>
        <button className="gs-btn gs-btn--ghost" onClick={() => answer(false)}>No, not AI</button>
      </div>
      {message && <p className={`gs-msg ${message.type === 'ok' ? 'gs-ok' : 'gs-bad'}`}>{message.text}</p>}
    </GameShell>
  );
}

// ─── Train a Pet: simple feedback/training idea ───────────────────────────
export function TrainAPet({ onFinish }) {
  const [tries, setTries] = useState(0);
  const [score, setScore] = useState(0);
  const [feed, setFeed] = useState(null);
  const [done, setDone] = useState(false);
  const TARGET = 5; // "good" clicks needed to train successfully

  useEffect(() => { if (!done) setFeed(null); /* eslint-disable-next-line */ }, [done]);

  const click = () => {
    const next = tries + 1;
    setTries(next);
    if (next % 2 === 0) {
      setFeed('The pet responds well — that was the right cue.');
      setScore((s) => s + 1);
    } else {
      setFeed('The pet is confused — try a clearer cue.');
    }
    if (next >= 10) { setDone(true); onFinish?.({ score }); }
  };

  if (done) return <GameShell title="Train a Pet" subject="Artificial Intelligence" footer={<span>Score: {score}</span>}><p className="gs-msg gs-ok">Training complete!</p></GameShell>;

  return (
    <GameShell title="Train a Pet" subject="Artificial Intelligence" footer={<span>Score: {score} · tries: {tries}/10</span>}>
      <p>You train a "pet" (like a simple model) by repeating cues and getting feedback. Click to interact.</p>
      <div style={{ textAlign: 'center', margin: '18px 0' }}>
        <button className="gs-btn" onClick={click} style={{ fontSize: '1.2rem', padding: '16px 28px' }}>🐾 Give cue</button>
      </div>
      {feed && <p className={`gs-msg ${feed.includes('well') ? 'gs-ok' : 'gs-bad'}`}>{feed}</p>}
    </GameShell>
  );
}

// ─── Prompt Builder: choose the best prompt ───────────────────────────────
export function PromptBuilder({ onFinish }) {
  const QUESTIONS = [
    { q: 'Best prompt to explain photosynthesis to a 10-year-old?', options: ['Explain photosynthesis.', 'Explain photosynthesis like I am 10, with a simple example, in 3 sentences.'], answer: 1 },
    { q: 'Best prompt to translate a sentence to French?', options: ['Translate.', 'Translate this sentence into French, keeping the formal tone.'], answer: 1 },
    { q: 'Best prompt for a summary?', options: ['Summarize.', 'Summarize in 5 bullet points, keeping the key numbers.'], answer: 1 },
  ];
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [message, setMessage] = useState(null);
  const [done, setDone] = useState(false);

  const answer = (choice) => {
    const correct = choice === 0;
    setScore((s) => (correct ? s + 1 : s));
    setMessage(correct ? { type: 'ok', text: 'That prompt gives a clearer answer.' } : { type: 'bad', text: 'Be specific: add audience, format, and length.' });
    if (index + 1 >= QUESTIONS.length) { setDone(true); onFinish?.({ score }); }
    else setIndex((i) => i + 1);
  };

  if (done) return <GameShell title="Prompt Builder" subject="Artificial Intelligence" footer={<span>Score: {score} / {QUESTIONS.length}</span>}><p className="gs-msg gs-ok">Complete!</p></GameShell>;

  const q = QUESTIONS[index];
  return (
    <GameShell title="Prompt Builder" subject="Artificial Intelligence" footer={<span>Score: {score} · {index + 1}/{QUESTIONS.length}</span>}>
      <p>{q.q}</p>
      <div className="gs-row" style={{ flexDirection: 'column', alignItems: 'stretch', marginTop: 12 }}>
        {q.options.map((opt, i) => (
          <button key={i} className={i === 0 ? 'gs-btn gs-btn--ghost' : 'gs-btn'} style={{ justifyContent: 'flex-start' }} onClick={() => answer(i)}>{opt}</button>
        ))}
      </div>
      {message && <p className={`gs-msg ${message.type === 'ok' ? 'gs-ok' : 'gs-bad'}`}>{message.text}</p>}
    </GameShell>
  );
}

// ─── Block Code: build a sequence to reach the goal ───────────────────────
export function BlockCode({ onFinish }) {
  // Goal: move right twice then up once. Blocks available: right, right, up, left
  const GOAL = ['right', 'right', 'up'];
  const OPTIONS = ['right', 'right', 'up', 'left'];
  const [sequence, setSequence] = useState([]);
  const [score, setScore] = useState(0);
  const [message, setMessage] = useState(null);
  const [done, setDone] = useState(false);

  const add = (block) => setSequence([...sequence, block]);
  const remove = (i) => setSequence(sequence.filter((_, idx) => idx !== i));

  const check = () => {
    const ok = JSON.stringify(sequence) === JSON.stringify(GOAL);
    setMessage(ok ? { type: 'ok', text: 'Correct program!' } : { type: 'bad', text: 'Not the right order yet.' });
    if (ok) {
      const nextScore = score + 1;
      setScore(nextScore);
      if (nextScore >= 5) { setDone(true); onFinish?.({ score: nextScore }); }
      else setTimeout(() => { setSequence([]); setMessage(null); }, 900);
    }
  };

  if (done) return <GameShell title="Block Code" subject="Coding" footer={<span>Score: {score} / 5</span>}><p className="gs-msg gs-ok">Complete!</p></GameShell>;

  return (
    <GameShell title="Block Code" subject="Coding" footer={<span>Score: {score} / 5</span>}>
      <p>Build the program: move to the goal. Available blocks: {OPTIONS.join(' · ')}</p>
      <div style={{ margin: '12px 0', minHeight: 40 }}>
        {sequence.length === 0 && <span style={{ color: 'rgba(255,255,255,.4)' }}>Your blocks appear here…</span>}
        {sequence.map((b, i) => (
          <span key={i} className="gs-chip" style={{ marginRight: 6 }}>
            {b} <button onClick={() => remove(i)} style={{ border: 'none', background: 'none', color: 'inherit', cursor: 'pointer' }}>✕</button>
          </span>
        ))}
      </div>
      <div className="gs-row">
        {OPTIONS.map((b) => <button key={b} className="gs-btn gs-btn--ghost" onClick={() => add(b)}>+{b}</button>)}
      </div>
      <div className="gs-row" style={{ marginTop: 12 }}>
        <button className="gs-btn" onClick={check}>Run program</button>
      </div>
      {message && <p className={`gs-msg ${message.type === 'ok' ? 'gs-ok' : 'gs-bad'}`}>{message.text}</p>}
    </GameShell>
  );
}

// ─── Sequence the Robot: order commands ───────────────────────────────────
const ROBOT_TASKS = [
  ['Move forward', 'Turn right', 'Pick up object', 'Move forward'],
  ['Start motor', 'Set speed high', 'Move 10 metres', 'Stop motor'],
  ['Open door', 'Walk through', 'Close door'],
];

export function SequenceTheRobot({ onFinish }) {
  const [steps, setSteps] = useState([]);
  const [selected, setSelected] = useState([]);
  const [score, setScore] = useState(0);
  const [rounds, setRounds] = useState(0);
  const [message, setMessage] = useState(null);
  const [done, setDone] = useState(false);

  const newTask = () => {
    const t = ROBOT_TASKS[Math.floor(Math.random() * ROBOT_TASKS.length)];
    setSteps([...t].sort(() => 0.5 - Math.random()));
    setSelected([]);
    setMessage(null);
  };

  useEffect(() => { if (!done) newTask(); /* eslint-disable-next-line */ }, [done]);

  const toggle = (s) => {
    if (selected.includes(s)) setSelected(selected.filter((x) => x !== s));
    else setSelected([...selected, s]);
  };

  const check = () => {
    // Find the task whose steps match the shuffled pool, then compare order.
    const original = ROBOT_TASKS.find((t) => t.length === steps.length && t.every((x) => steps.includes(x)));
    const ok = original ? JSON.stringify(selected) === JSON.stringify(original) : false;
    setMessage(ok ? { type: 'ok', text: 'Correct sequence!' } : { type: 'bad', text: 'Wrong order. Try again.' });
    if (ok) {
      const ns = score + 1;
      setScore(ns);
      const nr = rounds + 1;
      setRounds(nr);
      if (nr >= 5) { setDone(true); onFinish?.({ score: ns }); }
      else setTimeout(newTask, 800);
    }
  };

  if (done) return <GameShell title="Sequence the Robot" subject="Coding" footer={<span>Score: {score} / 5</span>}><p className="gs-msg gs-ok">Complete!</p></GameShell>;

  return (
    <GameShell title="Sequence the Robot" subject="Coding" footer={<span>Score: {score} / 5</span>}>
      <p>Order the commands so the robot does the task correctly.</p>
      <div style={{ margin: '12px 0' }}>
        {selected.map((s, i) => (
          <div key={s} className="gs-chip" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <span>{i + 1}. {s}</span>
            <button className="gs-btn gs-btn--ghost" style={{ padding: '2px 8px' }} onClick={() => toggle(s)}>✕</button>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {steps.filter((s) => !selected.includes(s)).map((s) => (
          <button key={s} className="gs-btn gs-btn--ghost" style={{ justifyContent: 'flex-start' }} onClick={() => toggle(s)}>+ {s}</button>
        ))}
      </div>
      <div className="gs-row" style={{ marginTop: 12 }}>
        <button className="gs-btn" onClick={check}>Check order</button>
      </div>
      {message && <p className={`gs-msg ${message.type === 'ok' ? 'gs-ok' : 'gs-bad'}`}>{message.text}</p>}
    </GameShell>
  );
}

// ─── Bug Hunt: find the error ─────────────────────────────────────────────
const BUGS = [
  { code: `if (age > 18) {\n  print("Adult")\n}`, bug: 'Missing colon / syntax error',
  fix: 'Add a colon after the condition and correct indentation',
  explanation: 'In Python, an if statement needs a colon at the end.' },
  { code: `print("Hello world'`, bug: 'Unmatched quote',
  fix: 'Use matching quotes: "Hello world"',
  explanation: 'Every opening quote needs a closing quote.' },
  { code: `x = 5\ny = x +\nprint(y)`, bug: 'Operator missing a value',
  fix: 'Add the number after +',
  explanation: 'An operator needs a value on both sides.' },
];

export function BugHunt({ onFinish }) {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [showFix, setShowFix] = useState(false);
  const [message, setMessage] = useState(null);
  const [done, setDone] = useState(false);

  const bug = BUGS[index];

  const next = () => {
    if (index + 1 >= BUGS.length) { setDone(true); onFinish?.({ score }); }
    else setIndex((i) => i + 1);
  };

  if (done) return <GameShell title="Bug Hunt" subject="Coding" footer={<span>Score: {score} / {BUGS.length}</span>}><p className="gs-msg gs-ok">Complete!</p></GameShell>;

  return (
    <GameShell title="Bug Hunt" subject="Coding" footer={<span>Score: {score} · {index + 1}/{BUGS.length}</span>}>
      <p>Here is a program with a bug. Read it and decide what is wrong.</p>
      <pre style={{ background: '#0b1120', padding: 14, borderRadius: 10, overflowX: 'auto', fontSize: '.9rem', lineHeight: 1.5 }}>{bug.code}</pre>
      <div className="gs-row" style={{ marginTop: 12 }}>
        <button className="gs-btn" onClick={() => setShowFix(true)}>Show the bug</button>
      </div>
      {showFix && (
        <div style={{ marginTop: 12 }}>
          <p className="gs-bad" style={{ margin: '4px 0' }}><strong>Bug:</strong> {bug.bug}</p>
          <p style={{ margin: '4px 0' }}><strong>Fix:</strong> {bug.fix}</p>
          <p style={{ margin: '4px 0', fontSize: '.85rem', color: 'rgba(255,255,255,.6)' }}>{bug.explanation}</p>
        </div>
      )}
      <div className="gs-row" style={{ marginTop: 12 }}>
        <button className="gs-btn gs-btn--ghost" onClick={next}>Next bug →</button>
      </div>
    </GameShell>
  );
}

export default { SafeInternetAdventure, SearchChallenge, AiOrNot, TrainAPet, PromptBuilder, BlockCode, SequenceTheRobot, BugHunt };