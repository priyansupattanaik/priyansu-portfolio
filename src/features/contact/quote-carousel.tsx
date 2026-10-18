'use client';

import { Quote } from 'lucide-react';
import { useEffect, useState } from 'react';

import { useMediaQuery } from '@/hooks/use-media-query';

const QUOTE_ROTATION_MS = 8000;
const SEEN_QUOTES_KEY = 'portfolio_seen_quotes';
const MAX_SEEN_HISTORY = 25;

type QuoteItem = {
  id?: string;
  quote: string;
  author: string;
};

type QuoteResponse = {
  quotes?: QuoteItem[];
};

function getSeenQuoteKeys(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.sessionStorage.getItem(SEEN_QUOTES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

function saveSeenQuoteKeys(keys: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = getSeenQuoteKeys();
    const merged = Array.from(new Set([...existing, ...keys])).slice(-MAX_SEEN_HISTORY);
    window.sessionStorage.setItem(SEEN_QUOTES_KEY, JSON.stringify(merged));
  } catch {
    // Session storage may be restricted in private browsing
  }
}

export function QuoteCarousel() {
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [quotes, setQuotes] = useState<QuoteItem[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadQuotes(): Promise<void> {
      try {
        const seen = getSeenQuoteKeys();
        const excludeQuery = seen.length > 0 ? `?exclude=${encodeURIComponent(seen.join(','))}` : '';
        const response = await fetch(`/api/quote${excludeQuery}`, {
          cache: 'no-store',
          signal: controller.signal,
        });

        if (!response.ok) throw new Error('Quote request failed');
        const payload = (await response.json()) as QuoteResponse;
        if (!payload.quotes?.length) throw new Error('Quote response was empty');

        setQuotes(payload.quotes);
        const receivedKeys = payload.quotes.map((q) => q.id || q.author);
        saveSeenQuoteKeys(receivedKeys);
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setHasError(true);
      }
    }

    void loadQuotes();
    return () => controller.abort();
  }, []);

  const shouldAutoRotate = !prefersReducedMotion && !isHovered && !isFocused && quotes.length > 1;

  useEffect(() => {
    if (!shouldAutoRotate) return;

    const interval = window.setInterval(() => {
      setActiveIndex((currentIndex) => (currentIndex + 1) % quotes.length);
    }, QUOTE_ROTATION_MS);

    return () => window.clearInterval(interval);
  }, [shouldAutoRotate, quotes.length]);

  const activeQuote = quotes[activeIndex];

  return (
    <div
      className="quote-carousel"
      aria-live="polite"
      aria-atomic="true"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={() => setIsFocused(false)}
    >
      <div className="quote-card relative overflow-hidden border border-line bg-surface-2 px-4 py-6 sm:px-8">
        <div className="quote-card-line quote-card-line-top" aria-hidden />
        <div className="quote-card-line quote-card-line-bottom" aria-hidden />
        <Quote aria-hidden className="quote-mark mx-auto size-10 fill-muted-foreground/15 text-muted-foreground" />
        <div className="mx-auto mt-4 min-h-24 max-w-(--measure) text-center">
          {activeQuote ? (
            <p key={`${activeQuote.quote}-${activeIndex}`} className="quote-card-copy text-body-lg italic text-foreground">
              “{activeQuote.quote}”
            </p>
          ) : (
            <p className="text-body text-muted-foreground">
              {hasError ? 'Quotes are unavailable right now.' : 'Loading quotes…'}
            </p>
          )}
        </div>
        {activeQuote ? (
          <div
            key={`author-${activeQuote.author}-${activeIndex}`}
            className="mt-4 flex items-center justify-center gap-3 text-label font-mono text-subtle-foreground"
          >
            <span className="quote-card-rule" aria-hidden />
            <span className="quote-card-copy">
              {activeQuote.author}
            </span>
            <span className="quote-card-rule" aria-hidden />
          </div>
        ) : (
          <div className="mt-4 h-4" aria-hidden />
        )}
      </div>
    </div>
  );
}
