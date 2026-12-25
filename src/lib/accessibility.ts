// @ts-nocheck
/** Accessibility utilities and enhancements for Study Portal.
 *  WCAG 2.1 AA compliance for children's educational software.
 *  Supports keyboard navigation, screen readers, high contrast, reduced motion.
 */

/** Set high contrast mode */
export function setHighContrast(enabled: boolean): void {
  if (enabled) {
    document.documentElement.style.setProperty("--contrast", "high");
  } else {
    document.documentElement.style.setProperty("--contrast", "normal");
  }
  // Persist preference
  localStorage.setItem("high_contrast", enabled ? "true" : "false");
}

/** Get high contrast preference */
export function getHighContrastPreference(): boolean {
  const stored = localStorage.getItem("high_contrast");
  if (stored === "true") {
    setHighContrast(true);
    return true;
  }
  setHighContrast(false);
  return false;
}

/** Reduced motion preference */
export const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/** Set reduced motion */
export function setReducedMotion(enabled: boolean): void {
  if (enabled) {
    document.documentElement.style.setProperty(
      "--red-motion",
      "reduce"
    );
  } else {
    document.documentElement.style.setProperty(
      "--red-motion",
      "auto"
    );
  }
  localStorage.setItem("reduced_motion", enabled ? "true" : "false");
}

/** Get reduced motion preference */
export function getReducedMotionPreference(): boolean {
  const stored = localStorage.getItem("reduced_motion");
  if (stored === "true") {
    setReducedMotion(true);
    return true;
  }
  setReducedMotion(false);
  return false;
}

/** Focus trap for modals */
export function focusTrap(
  element: HTMLElement,
  onTrap: (focusedElement: HTMLElement) => void
): () => void {
  const handleKeydown = (event: KeyboardEvent) => {
    if (event.key !== "Tab") return;

    const focusable = element.querySelectorAll(
      "button, [href], input, select, textarea, [tabindex]:not([tabindex=\"-1\"])")
    ;

    const first = focusable[0] as HTMLElement | undefined;
    const last = focusable[focusable.length - 1] as HTMLElement | undefined;

    if (event.shiftKey) {
      // Shift + Tab
      if (document.activeElement === first) {
        event.preventDefault();
        last?.focus();
        onTrap(focusedElement);
      }
    } else {
      // Tab
      if (document.activeElement === last) {
        event.preventDefault();
        first?.focus();
        onTrap(focusedElement);
      }
    }
  };

  element.addEventListener("keydown", handleKeydown);

  // Set initial focus
  const initiallyFocusable = element.querySelector(
    "button, [href], input"
  ) as HTMLElement | null;
  if (initiallyFocusable) {
    initiallyFocusable.focus();
  }

  // Return cleanup function
  return () => {
    element.removeEventListener("keydown", handleKeydown);
  };
}

/** Announce text for screen readers */
export function announceForScreenReaders(message: string, timeout = 1000): void {
  // Remove existing announcement if present
  const existing = document.getElementById("sr-announce");
  if (existing) {
    existing.remove();
  }

  const announcement = document.createElement("div");
  announcement.setAttribute("role", "alert");
  announcement.setAttribute("aria-live", "polite");
  announcement.setAttribute("aria-atomic", "true");
  announcement.setAttribute("id", "sr-announce");
  announcement.className = "sr-only";
  announcement.textContent = message;

  document.body.appendChild(announcement);

  // Remove after timeout
  setTimeout(() => {
    if (announcement.parentNode) {
      announcement.parentNode.removeChild(announcement);
    }
  }, timeout);
}

/** Skip link for keyboard navigation */
export function createSkipLink(
  text: string = "Skip to main content",
  href: string = "#main-content"
): HTMLAnchorElement {
  const skipLink = document.createElement("a");
  skipLink.setAttribute("href", href);
  skipLink.setAttribute("class", "skip-link");
  skipLink.textContent = text;
  skipLink.addEventListener("focus", () => {
    skipLink.blur();
  });

  // Insert at the top of body
  const existing = document.querySelector(".skip-link");
  if (existing && existing.parentNode) {
    existing.parentNode.removeChild(existing);
  }
  document.body.insertBefore(skipLink, document.body.firstChild);

  return skipLink;
}

/** Add skip link styles */
export function addSkipLinkStyles(): void {
  const style = document.createElement("style");
  style.textContent = `
    .skip-link {
      position: absolute;
      top: -100px;
      left: 0;
      background: #1a1a2e;
      color: #fff;
      padding: 8px;
      z-index: 100;
      transition: top 0.2s;
    }
    .skip-link:focus {
      top: 0;
    }
  `;
  document.head.appendChild(style);
}

/** Set language attribute for screen readers */
export function setPageLanguage(language: string): void {
  document.documentElement.setAttribute("lang", language);
  localStorage.setItem("page_language", language);
}

/** Get page language */
export function getPageLanguage(): string {
  const stored = localStorage.getItem("page_language") as string | null;
  if (stored && ["en", "ee", "tw", "ga"].includes(stored)) {
    setPageLanguage(stored);
    return stored;
  }
  setPageLanguage("en");
  return "en";
}

/** Add ARIA labels to exercise buttons */
export function addExerciseAriaLabels(): void {
  const buttons = document.querySelectorAll(
    "button[type=\"submit\"], button[type=\"button\"], .btn-small, .nav-btn, .next-btn"
  );

  buttons.forEach((button) => {
    const originalText = button.textContent?.trim();

    if (!button.getAttribute("aria-label") && originalText) {
      const lowerText = originalText.toLowerCase();

      if (lowerText.includes("submit") || lowerText === "submit") {
        button.setAttribute("aria-label", "Submit answer");
      } else if (lowerText.includes("retry")) {
        button.setAttribute("aria-label", "Retry question");
      } else if (lowerText.includes("next")) {
        button.setAttribute("aria-label", "Next section");
      } else if (lowerText.includes("back")) {
        button.setAttribute("aria-label", "Previous section");
      } else if (lowerText.includes("read")) {
        button.setAttribute("aria-label", "Read section aloud");
      } else if (lowerText.includes("continue")) {
        button.setAttribute("aria-label", "Continue");
      } else if (lowerText.includes("skip")) {
        button.setAttribute("aria-label", "Skip question");
      } else if (lowerText.includes("home")) {
        button.setAttribute("aria-label", "Go home");
      } else if (lowerText.includes("profile")) {
        button.setAttribute("aria-label", "Switch profile");
      } else if (lowerText.includes("menu")) {
        button.setAttribute("aria-label", "Open menu");
      } else if (lowerText.includes("close")) {
        button.setAttribute("aria-label", "Close");
      } else if (lowerText.includes("search")) {
        button.setAttribute("aria-label", "Search");
      } else if (lowerText.includes("filter")) {
        button.setAttribute("aria-label", "Filter");
      } else if (lowerText.includes("sort")) {
        button.setAttribute("aria-label", "Sort");
      } else if (lowerText.includes("play")) {
        button.setAttribute("aria-label", "Play audio");
      } else if (lowerText.includes("pause")) {
        button.setAttribute("aria-label", "Pause");
      } else if (lowerText.includes("stop")) {
        button.setAttribute("aria-label", "Stop");
      } else if (lowerText.includes("volume")) {
        button.setAttribute("aria-label", "Volume control");
      } else if (lowerText.includes("mute")) {
        button.setAttribute("aria-label", "Mute");
      } else if (lowerText.includes("unmute")) {
        button.setAttribute("aria-label", "Unmute");
      } else {
        button.setAttribute("aria-label", originalText);
      }
    }
  });
}

/** Check color contrast (simplified) */
function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const cleaned = hex.replace("#", "");
  if (cleaned.length === 3) {
    return {
      r: parseInt(cleaned[0] + cleaned[0], 16),
      g: parseInt(cleaned[1] + cleaned[1], 16),
      b: parseInt(cleaned[2] + cleaned[2], 16),
    };
  }
  if (cleaned.length === 6) {
    return {
      r: parseInt(cleaned.substring(0, 2), 16),
      g: parseInt(cleaned.substring(2, 4), 16),
      b: parseInt(cleaned.substring(4, 6), 16),
    };
  }
  return { r: 0, g: 0, b: 0 };
}

function luminance(r: number, g: number, b: number): number {
  const sRGB = [r, g, b].map((v) => {
    const channel = v / 255;
    return channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * sRGB[0] + 0.7152 * sRGB[1] + 0.0722 * sRGB[2];
}

export function checkContrast(foreground: string, background: string): {
  aaNormal: boolean;
  aaLarge: boolean;
} {
  const [foregroundR, foregroundG, foregroundB] = hexToRgb(foreground);
  const [backgroundR, backgroundG, backgroundB] = hexToRgb(background);

  const L1 = luminance(foregroundR, foregroundG, foregroundB);
  const L2 = luminance(backgroundR, backgroundG, backgroundB);
  const ratio = (L1 + 0.05) / (L2 + 0.05);

  const aaNormal = ratio >= 4.5;
  const aaLarge = ratio >= 3;

  return { aaNormal, aaLarge };
}

/** Apply accessible colors based on theme */
export function applyAccessibleColors(
  theme: "light" | "dark"
) {
  if (theme === "dark") {
    ;(document.documentElement.style as any).setProperty(
      "--text-primary",
      "#f8f8f2"
    );
    ;(document.documentElement.style as any).setProperty(
      "--text-secondary",
      "#6e6e80"
    );
    ;(document.documentElement.style as any).setProperty(
      "--bg-primary",
      "#1a1a2e"
    );
    ;(document.documentElement.style as any).setProperty(
      "--bg-secondary",
      "#16213e"
    );
    return;
  }

  const hasHighContrast = localStorage.getItem("high_contrast") === "true";

  if (hasHighContrast) {
    ;(document.documentElement.style as any).setProperty(
      "--text-primary",
      "#000000"
    );
    ;(document.documentElement.style as any).setProperty(
      "--text-secondary",
      "#333333"
    );
    ;(document.documentElement.style as any).setProperty(
      "--bg-primary",
      "#ffffff"
    );
    ;(document.documentElement.style as any).setProperty(
      "--bg-secondary",
      "#f0f0f0"
    );
    return;
  }

  ;(document.documentElement.style as any).setProperty(
    "--text-primary",
    "#1a1a2e"
  );
  ;(document.documentElement.style as any).setProperty(
    "--text-secondary",
    "#3a3a5a"
  );
  ;(document.documentElement.style as any).setProperty(
    "--bg-primary",
    "#f0f0f8"
  );
  ;(document.documentElement.style as any).setProperty(
    "--bg-secondary",
    "#e0e0f0"
  );
}

/** Ensure minimum tap target size (44px) */
export function ensureTapTargets(): void {
  const elements = document.querySelectorAll(
    "button, [role=\"button\"], a, input, select, textarea"
  );

  elements.forEach((el) => {
    const rect = el.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;

    if (width < 44 || height < 44) {
      el.style.minWidth = "44px";
      el.style.minHeight = "44px";
    }
  });
}

/** Add ARIA live region for dynamic content updates */
export function addLiveRegion(parent: HTMLElement): HTMLElement {
  const liveRegion = document.createElement("div");
  liveRegion.setAttribute("role", "polite");
  liveRegion.setAttribute("aria-live", "polite");
  liveRegion.setAttribute("aria-atomic", "true");
  liveRegion.className = "sr-only";
  parent.appendChild(liveRegion);
  return liveRegion;
}

/** Check if element is focusable */
function isFocusable(element: HTMLElement): boolean {
  const focusableElements = ["A", "BUTTON", "INPUT", "SELECT", "TEXTAREA"];

  return (
    focusableElements.includes(element.tagName) ||
    element.getAttribute("tabindex") !== null
  );
}

/** Move focus to next focusable element */
export function focusNext(element: HTMLElement): boolean {
  const next = element.nextElementSibling;
  if (next && isFocusable(next)) {
    next.focus();
    return true;
  }
  return false;
}

/** Move focus to previous focusable element */
export function focusPrevious(element: HTMLElement): boolean {
  const prev = element.previousElementSibling;
  if (prev && isFocusable(prev)) {
    prev.focus();
    return true;
  }
  return false;
}