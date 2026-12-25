/** Typing metrics. Accuracy comes first; speed is shown second. */

export interface TypingSample {
  /** Every character the learner typed, including mistakes. */
  totalKeystrokes: number
  /** Characters that matched the target at the position they were typed. */
  correctKeystrokes: number
  /** Characters that matched and contribute to words per minute. */
  correctChars: number
  elapsedMs: number
}

export function computeAccuracy(totalKeystrokes: number, correctKeystrokes: number): number {
  if (totalKeystrokes <= 0) return 0
  return Math.round((correctKeystrokes / totalKeystrokes) * 100)
}

export function computeWpm(correctChars: number, elapsedMs: number): number {
  if (elapsedMs <= 0 || correctChars <= 0) return 0
  const minutes = elapsedMs / 60_000
  return Math.round(correctChars / 5 / minutes)
}

export function evaluateStage(accuracy: number, targetAccuracy = 90): boolean {
  return accuracy >= targetAccuracy
}

/** A stage is unlocked when it is the first one or the stage before it has been passed. */
export function stageUnlocked(
  stages: { id: string }[],
  passedIds: Iterable<string>,
  index: number,
): boolean {
  if (index <= 0) return true
  const passed = passedIds instanceof Set ? (passedIds as Set<string>) : new Set(passedIds)
  const previous = stages[index - 1]
  return previous ? passed.has(previous.id) : false
}

export function charStates(target: string, typed: string): ('correct' | 'wrong' | 'pending')[] {
  return [...target].map((char, index) => {
    if (index >= typed.length) return 'pending'
    return typed[index] === char ? 'correct' : 'wrong'
  })
}

/** Picks sentences from finished lessons for extra practise. */
export function practiceSentences(texts: string[], limit = 4): string[] {
  return texts
    .map((text) => text.replace(/\s+/g, ' ').trim())
    .filter((text) => text.length >= 24 && text.length <= 90)
    .slice(0, limit)
}
