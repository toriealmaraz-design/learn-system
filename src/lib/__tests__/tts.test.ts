/** Vitest tests for TTS (Text-to-Speech) module. */

import { describe, it, expect } from "vitest";
import {
  isSpeechSynthesisAvailable,
  loadTtsSettings,
  saveTtsSettings,
  DEFAULT_TTS_SETTINGS,
} from "../../lib/tts";

// Mock the SpeechSynthesis API
beforeEach(() => {
  // @ts-ignore
  window.speechSynthesis = {
    getVoices: () => [],
    onvoiceschanged: null,
    speak: () => {},
    cancel: () => {},
    pause: () => {},
    resume: () => {},
  } as any);
});

describe("TTS - isSpeechSynthesisAvailable", () => {
  it("returns true when speechSynthesis exists", () => {
    expect(isSpeechSynthesisAvailable()).toBe(true);
  });
});

describe("TTS - loadTtsSettings", () => {
  it("returns default settings when no stored data", () => {
    // @ts-ignore
    localStorage.clear();
    const settings = loadTtsSettings("malvin");
    expect(settings.rate).toBe(1.0);
    expect(settings.pitch).toBe(1.0);
    expect(settings.volume).toBe(1.0);
    expect(settings.voiceName).toBe("");
  });

  it("returns stored settings when data exists", () => {
    // @ts-ignore
    localStorage.setItem("tts_settings_malvin", JSON.stringify({ rate: 0.5, voiceName: "test" }));
    const settings = loadTtsSettings("malvin");
    expect(settings.rate).toBe(0.5);
    expect(settings.voiceName).toBe("test");
  });
});

describe("TTS - saveTtsSettings", () => {
  it("saves settings to localStorage", () => {
    // @ts-ignore
    localStorage.clear();
    const settings = { rate: 0.8, pitch: 1.2, volume: 0.9, voiceName: "en-US" };
    saveTtsSettings("malvin", settings);
    
    // @ts-ignore
    const retrieved = JSON.parse(localStorage.getItem("tts_settings_malvin") || "{}");
    expect(retrieved.rate).toBe(0.8);
    expect(retrieved.voiceName).toBe("en-US");
  });
});