/** Text-to-Speech module using browser SpeechSynthesis API. */
export function speakText(text: string, onEnd?: () => void): void {
  // @ts-ignore
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    console.warn("SpeechSynthesis not available");
    if (onEnd) onEnd();
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  // @ts-ignore
  utterance.onend = onEnd;
  // @ts-ignore
  window.speechSynthesis.speak(utterance);
}

export function stopSpeech(): void {
  // @ts-ignore
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export function isSpeechSynthesisAvailable(): boolean {
  // @ts-ignore
  return typeof window !== "undefined" && "speechSynthesis" in window;
}