/**
 * Debounce a function call by waiting for wait ms of silence.
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  wait = 150
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return function (...args: Parameters<T>) {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      fn(...args);
      timeoutId = null;
    }, wait);
  };
}

/**
 * Throttle a function to be called at most once every limit ms,
 * with guaranteed trailing edge execution so final state is never dropped.
 */
export function throttle<T extends (...args: unknown[]) => unknown>(
  fn: T,
  limit = 100
): (...args: Parameters<T>) => void {
  let timerId: ReturnType<typeof setTimeout> | null = null;
  let lastRan = 0;
  let lastArgs: Parameters<T> | null = null;

  return function (...args: Parameters<T>) {
    const now = Date.now();
    lastArgs = args;

    if (!timerId) {
      if (now - lastRan >= limit) {
        fn(...args);
        lastRan = now;
        lastArgs = null;
      } else {
        timerId = setTimeout(() => {
          if (lastArgs) {
            fn(...lastArgs);
            lastRan = Date.now();
            lastArgs = null;
          }
          timerId = null;
        }, limit - (now - lastRan));
      }
    }
  };
}
