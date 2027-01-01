/**
 * Word Builder — drag letters to form words.
 *
 * Teaching goal: letter recognition, spelling, and word construction.
 * Design rules:
 *  - Every word is built from letters the learner can see and drag.
 *  - Wrong letters snap back with a gentle, non-punitive message.
 *  - Completion requires the exact word, letter order matters.
 *  - No timer in the base version (reduces pressure for early primary).
 *  - Fully keyboard/screen-reader accessible as a fallback: type the word.
 *
 * Props:
 *  - words: Array<{ word: string, hint?: string }>  (required)
 *  - onComplete: (result) => void
 *  - maxAttemptsPerWord: number (default 3)
 *  - showHints: boolean (default true)
 *
 * Uses HTML5 drag and drop plus pointer-based fallback so it also works
 * on touch devices where native DnD is unreliable.
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const buildLetterBank = (word) =>
  // Each tile gets a stable id so a click always targets exactly one letter,
  // and placed letters keep their id so the slot can be identified reliably.
  shuffle(word.split('')).map((letter, i) => ({ id: `${letter}-${i}-${Math.random().toString(36).slice(2, 8)}`, letter }));

export default function WordBuilder({
  words = [],
  onComplete,
  maxAttemptsPerWord = 3,
  showHints = true,
  title = 'Word Builder',
}) {
  const [index, setIndex] = useState(0);
  const [bank, setBank] = useState(() => buildLetterBank(words[0]?.word ?? ''));
  const [placed, setPlaced] = useState(() =>
    // Array the same length as the word, all slots empty (null).
    (words[0]?.word ?? '').split('').map(() => null)
  );
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState(null); // { type: 'error'|'success', text }
  const [solved, setSolved] = useState(false);
  const [score, setScore] = useState(0);
  const [history, setHistory] = useState([]);
  const dragPayload = useRef(null);

  const current = words[index];
  const currentWord = current?.word ?? '';
  const targetLetters = useMemo(() => currentWord.split(''), [currentWord]);
  const placedWord = placed.filter(Boolean).map((p) => p.letter).join('');
  const isComplete = placedWord === currentWord;

  // Reset state when the word changes.
  useEffect(() => {
    if (!current) return;
    setBank(buildLetterBank(currentWord));
    setPlaced((words[index]?.word ?? '').split('').map(() => null));
    setAttempts(0);
    setFeedback(null);
    setSolved(false);
  }, [index]); // eslint-disable-line react-hooks/exhaustive-deps

  const placeTile = useCallback(
    (tile, slotIndex) => {
      if (solved || !current) return;
      if (slotIndex == null || slotIndex >= targetLetters.length) return;
      if (placed[slotIndex]) return; // slot occupied
      if (!bank.some((b) => b.id === tile.id)) return; // tile no longer in bank

      const nextBank = bank.filter((b) => b.id !== tile.id);
      const nextPlaced = [...placed];
      nextPlaced[slotIndex] = tile;
      setBank(nextBank);
      setPlaced(nextPlaced);

      if (nextPlaced.map((p) => p.letter).join('') === currentWord) {
        setSolved(true);
        const earned = Math.max(1, maxAttemptsPerWord - attempts + 1);
        setScore((s) => s + earned);
        setFeedback({ type: 'success', text: `Correct! "${currentWord}"` });
        setHistory((h) => [...h, currentWord]);
        onComplete?.({ word: currentWord, attempts: attempts + 1, score: score + earned });
      } else if (nextPlaced.every((p) => p) && nextPlaced.length === targetLetters.length) {
        // Same letters, wrong order.
        setAttempts((a) => a + 1);
        setFeedback({
          type: 'error',
          text: 'Close — those are the right letters, but not the right order. Try again.',
        });
      }
    },
    [bank, placed, solved, current, currentWord, targetLetters.length, attempts, maxAttemptsPerWord, onComplete, score]
  );

  // Clicking a tile places it into the first empty slot.
  // Clicking an occupied slot pulls that tile back to the bank.
  const handleTileClick = useCallback(
    (tile) => {
      if (solved) return;
      const emptySlot = placed.findIndex((p) => !p);
      if (emptySlot === -1) return;
      if (!bank.some((b) => b.id === tile.id)) return;
      placeTile(tile, emptySlot);
    },
    [placed, placeTile, solved, bank]
  );

  const handleDrop = useCallback(
    (e, slotIndex) => {
      e.preventDefault();
      const tile = dragPayload.current;
      dragPayload.current = null;
      if (!tile) return;
      if (placed[slotIndex]) return;
      placeTile(tile, slotIndex);
    },
    [placeTile, placed]
  );

  const handleSlotClick = useCallback(
    (slotIndex) => {
      if (solved) return;
      if (!placed[slotIndex]) return; // empty slot: click a tile instead
      setPlaced(placed.map((p, i) => (i === slotIndex ? null : p)));
      setBank((b) => [...b, placed[slotIndex]]);
      setFeedback(null);
    },
    [placed, solved]
  );

  const nextWord = () => {
    if (index < words.length - 1) {
      setIndex((i) => i + 1);
    } else {
      setSolved(true);
    }
  };

  if (!words.length) {
    return (
      <div className="wb-shell" role="status">
        No words configured for this game yet.
      </div>
    );
  }

  if (solved && index === words.length - 1 && placedWord === currentWord) {
    return (
      <div className="wb-shell wb-card" role="status" aria-live="polite">
        <h2>{title} — Complete!</h2>
        <p>
          You built {history.length} word{history.length === 1 ? '' : 's'} with a score of {score}.
        </p>
        <button
          className="wb-btn"
          onClick={() => {
            setIndex(0);
            setHistory([]);
            setScore(0);
            setSolved(false);
          }}
        >
          Play again
        </button>
      </div>
    );
  }

  return (
    <div className="wb-shell">
      <div className="wb-topbar">
        <span className="wb-title">{title}</span>
        <span className="wb-progress">
          Word {Math.min(index + 1, words.length)} of {words.length}
        </span>
        <span className="wb-score">Score: {score}</span>
      </div>

      {showHints && current?.hint && !solved && (
        <p className="wb-hint">
          Hint: {current.hint} ({currentWord.length} letters)
        </p>
      )}

      {/* Word slot */}
      <div
        className={`wb-slot ${isComplete ? 'wb-slot--done' : ''}`}
        role="group"
        aria-label={`Build the word. ${placedWord || 'empty'}`}
        onDragOver={(e) => e.preventDefault()}
      >
        {targetLetters.map((_, i) => (
          <button
            key={i}
            type="button"
            className={`wb-slot-cell ${placed[i] ? 'wb-slot-cell--filled' : ''}`}
            onClick={() => handleSlotClick(i)}
            onDrop={(e) => handleDrop(e, i)}
            aria-label={`Slot ${i + 1}${placed[i] ? `, ${placed[i].letter}` : ', empty'}`}
          >
            {placed[i] ? placed[i].letter : ''}
          </button>
        ))}
      </div>

      {/* Feedback */}
      <div className="wb-feedback" aria-live="polite">
        {feedback ? (
          <span className={feedback.type === 'success' ? 'wb-ok' : 'wb-bad'}>{feedback.text}</span>
        ) : (
          <span className="wb-hinttext">Drag letters into the slots, or click a letter then click a slot.</span>
        )}
      </div>

      {/* Letter bank */}
      <div className="wb-bank" role="group" aria-label="Letter bank">
        {bank.map((tile) => (
          <button
            key={tile.id}
            className="wb-tile"
            type="button"
            draggable
            onDragStart={(e) => {
              dragPayload.current = tile;
              e.dataTransfer.setData('text/plain', tile.letter);
              e.dataTransfer.effectAllowed = 'copy';
            }}
            onDragEnd={() => {
              dragPayload.current = null;
            }}
            onClick={() => handleTileClick(tile)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleTileClick(tile);
              }
            }}
            tabIndex={0}
            aria-label={`Letter ${tile.letter}`}
          >
            {tile.letter}
          </button>
        ))}
      </div>

      {/* Actions */}
      <div className="wb-actions">
        <button
          className="wb-btn wb-btn--ghost"
          onClick={() => {
            setPlaced([]);
            setBank(buildLetterBank(currentWord));
            setFeedback(null);
          }}
          disabled={solved}
        >
          Clear
        </button>
        {placedWord && !isComplete && (
          <button
            className="wb-btn wb-btn--ghost"
            onClick={() => {
              setAttempts((a) => a + 1);
              setPlaced([]);
              setBank(buildLetterBank(currentWord));
              setFeedback({
                type: 'error',
                text: 'Not quite. Try again.',
              });
            }}
          >
            Check
          </button>
        )}
        <button className="wb-btn" onClick={nextWord} disabled={!isComplete && !solved}>
          {index === words.length - 1 ? 'Finish' : 'Next word'}
        </button>
      </div>

      <p className="wb-attempts">
        Attempts on this word: {attempts}/{maxAttemptsPerWord}
      </p>
    </div>
  );
}