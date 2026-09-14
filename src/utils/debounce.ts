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
 * Throttle a function to be called at most once every limit ms.
 */
export function throttle<T extends (...args: unknown[]) => unknown>(
  fn: T,
  limit = 100
): (...args: Parameters<T>) => void {
  let inThrottle = false;

  return function (...args: Parameters<T>) {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
}
