// @ts-nocheck
/** Performance Optimization module for Study Portal.
 *  Code splitting, lazy loading, memoization, and rendering performance.
 */

import React from "react";

/** Lazy load a component using dynamic import */
export function lazyLoadComponent(
  importFn: () => Promise<{ default: React.ComponentType }>
): {
  lazyComponent: React.ComponentType;
  loading: React.ComponentType | null;
} {
  const lazyComponent = React.lazy(importFn);

  return {
    lazyComponent,
    loading: null,
  };
}

/** Memoize a pure function result */
export function memoizeFunction<T extends (...args: any[]) => any>(
  fn: T,
  equalityFn?: (oldArgs: Parameters<T>, newArgs: Parameters<T>) => boolean
): T {
  let lastArgs: Parameters<T> | null = null;
  let lastResult: ReturnType<T> | null = null;

  return ((...args: Parameters<T>): ReturnType<T> => {
    if (
      lastArgs !== null &&
      equalityFn !== undefined &&
      equalityFn(lastArgs, args)
    ) {
      return lastResult!;
    }

    const result = fn(...args);
    lastArgs = args;
    lastResult = result;
    return result;
  }) as T;
}

/** Debounce a function call - limits rate of execution */
export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeoutId: number | undefined = undefined;

  return (...args: Parameters<T>): void => {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }

    timeoutId = window.setTimeout(() => {
      fn(...args);
      timeoutId = undefined;
    }, wait);
  };
}

/** Throttle a function call - ensures it doesn't run more than once per period */
export function throttle<T extends (...args: any[]) => any>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;

  return (...args: Parameters<T>): void => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
}

/** Observe when element enters/leaves viewport */
export function useIntersectionObserver(
  ref: React.RefObject<HTMLElement>,
  options?: IntersectionObserverInit
): boolean {
  const [isVisible, setIsVisible] = React.useState(false);

  React.useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
          }
        });
      },
      options || {
        root: null,
        rootMargin: "0px",
        threshold: 0.1,
      }
    );

    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, [ref]);

  return isVisible;
}

/** Preload critical lesson resources */
export function preloadLessonResources(lessonKey: string, sectionIds: string[]): void {
  sectionIds.forEach((sectionId) => {
    const link = document.createElement("link");
    link.rel = "preload";
    link.as = "fetch";
    link.href = `/lesson/${lessonKey}/section/${sectionId}`;
    document.head.appendChild(link);
  });
}

/** Preload exercise data for upcoming sections */
export function preloadExerciseData(
  currentSectionId: string,
  allSections: { id: string; type: string }[]
): void {
  const nextSections = allSections.filter(
    (s) => s.id !== currentSectionId
  ).slice(0, 2);

  nextSections.forEach((section) => {
    const link = document.createElement("link");
    link.rel = "preload";
    link.as = "script";
    link.href = `/exercise/${section.id}.json`;
    document.head.appendChild(link);
  });
}

/** Reduce React re-renders by shallow comparing props */
export function shallowCompareObjects(
  obj1: Record<string, any>,
  obj2: Record<string, any>
): boolean {
  const keys1 = Object.keys(obj1).sort();
  const keys2 = Object.keys(obj2).sort();

  if (keys1.length !== keys2.length) {
    return false;
  }

  return keys1.every((key, i) => {
    const k1 = keys1[i];
    const k2 = keys2[i];
    return (
      String(obj1[k1]) === String(obj2[k2]) &&
      (typeof obj1[k1] !== "object" ||
        shallowCompareObjects(
          obj1[k1] as Record<string, any>,
          obj2[k2] as Record<string, any>
        ))
    );
  });
}

/** Simple marking cache for exercise attempts */
export class MarkingCache {
  private data: Map<
    string,
    { correct: boolean; feedback: string }
  > = new Map();
  private maxSize: number;

  constructor(maxSize = 100) {
    this.maxSize = maxSize;
  }

  get(sectionId: string, exerciseType: string): {
    correct: boolean;
    feedback: string;
  } | undefined {
    return this.data.get(`${sectionId}-${exerciseType}`);
  }

  set(sectionId: string, exerciseType: string, correct: boolean, feedback: string): void {
    const key = `${sectionId}-${exerciseType}`;

    if (this.data.size >= this.maxSize && !this.data.has(key)) {
      const firstKey = this.data.keys().next().value;
      this.data.delete(firstKey);
    }

    this.data.set(key, { correct, feedback });
  }

  has(sectionId: string, exerciseType: string): boolean {
    return this.data.has(`${sectionId}-${exerciseType}`);
  }

  clear(): void {
    this.data.clear();
  }

  getAll(): Map<
    string,
    { correct: boolean; feedback: string }
  > {
    return this.data;
  }
}

/** Initialize marking cache from localStorage */
export function initMarkingCache(profileKey: string): MarkingCache {
  const cache = new MarkingCache(50);

  try {
    const stored = localStorage.getItem(`sp_marking_cache_${profileKey}`);
    if (stored) {
      const parsed = JSON.parse(stored as string);
      Object.entries(parsed).forEach(([key, value]: any[]) => {
        const parts = (key as string).split("-");
        if (parts.length === 2) {
          cache.set(parts[0], parts[1], value.correct, value.feedback);
        }
      });
    }
  } catch {
    // Ignore corrupt cache
  }

  return cache;
}

/** Save marking cache to localStorage */
export function saveMarkingCache(cache: MarkingCache, profileKey: string): void {
  const toStore: Record<string, { correct: boolean; feedback: string }> = {};

  cache.data.forEach((value, key) => {
    toStore[key as string] = value;
  });

  localStorage.setItem(`sp_marking_cache_${profileKey}`, JSON.stringify(toStore));
}