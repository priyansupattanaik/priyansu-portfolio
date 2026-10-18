import { NextResponse } from 'next/server';

const NVIDIA_CHAT_ENDPOINT = 'https://integrate.api.nvidia.com/v1/chat/completions';
const PRIMARY_MODEL = process.env.NVIDIA_MODEL || 'openai/gpt-oss-20b';
const FALLBACK_MODEL = 'meta/llama-3.2-11b-vision-instruct';
const QUOTE_COUNT = 5;

export type QuoteItem = {
  id: string;
  quote: string;
  author: string;
};

type NvidiaResponse = {
  choices?: Array<{
    message?: {
      content?: string | null;
    };
  }>;
};

const CURATED_QUOTES: readonly QuoteItem[] = [
  {
    id: 'turing-ahead',
    quote: 'We can only see a short distance ahead, but we can see plenty there that needs to be done.',
    author: 'Alan Turing',
  },
  {
    id: 'hopper-dangerous',
    quote: 'The most dangerous phrase in the language is: We’ve always done it this way.',
    author: 'Grace Hopper',
  },
  {
    id: 'shannon-together',
    quote: 'I just wondered how things were put together.',
    author: 'Claude Shannon',
  },
  {
    id: 'knuth-optimization',
    quote: 'Premature optimization is the root of all evil in programming.',
    author: 'Donald Knuth',
  },
  {
    id: 'torvalds-code',
    quote: 'Talk is cheap. Show me the code.',
    author: 'Linus Torvalds',
  },
  {
    id: 'vonneumann-math',
    quote: 'In mathematics you don’t understand things. You just get used to them.',
    author: 'John von Neumann',
  },
  {
    id: 'lovelace-patterns',
    quote: 'The Analytical Engine weaves algebraical patterns just as the Jacquard-loom weaves flowers and leaves.',
    author: 'Ada Lovelace',
  },
  {
    id: 'feynman-create',
    quote: 'What I cannot create, I do not understand.',
    author: 'Richard Feynman',
  },
  {
    id: 'hassabis-accelerating',
    quote: 'AI is the ultimate tool for accelerating scientific discovery and expanding human understanding.',
    author: 'Demis Hassabis',
  },
  {
    id: 'karpathy-intent',
    quote: 'We are programming computers with human intent rather than explicit hand-written instructions.',
    author: 'Andrei Karpathy',
  },
  {
    id: 'dijkstra-reliability',
    quote: 'Simplicity is prerequisite for reliability.',
    author: 'Edsger W. Dijkstra',
  },
  {
    id: 'liskov-modularity',
    quote: 'Modularity based on abstraction is the only way to build complex, reliable software.',
    author: 'Barbara Liskov',
  },
  {
    id: 'hamilton-pioneers',
    quote: 'There was no choice but to be pioneers; no second chance. We had to be right.',
    author: 'Margaret Hamilton',
  },
  {
    id: 'minsky-perspectives',
    quote: 'You don’t understand anything until you learn it in more than one way.',
    author: 'Marvin Minsky',
  },
  {
    id: 'jobs-simple',
    quote: 'Simple can be harder than complex: You have to work hard to get your thinking clean to make it simple.',
    author: 'Steve Jobs',
  },
  {
    id: 'kernighan-complexity',
    quote: 'Controlling complexity is the essence of computer programming.',
    author: 'Brian Kernighan',
  },
  {
    id: 'brooks-experience',
    quote: 'Good judgment comes from experience, and experience comes from bad judgment.',
    author: 'Fred Brooks',
  },
  {
    id: 'kay-invent',
    quote: 'The best way to predict the future is to invent it.',
    author: 'Alan Kay',
  },
  {
    id: 'sutskever-emergence',
    quote: 'If you train a neural network on the right data at the right scale, comprehension inevitably emerges.',
    author: 'Ilya Sutskever',
  },
  {
    id: 'lamport-distributed',
    quote: 'A distributed system is one in which the failure of a computer you didn’t know existed can render your own computer unusable.',
    author: 'Leslie Lamport',
  },
  {
    id: 'thompson-trust',
    quote: 'You can’t trust code that you did not totally create yourself.',
    author: 'Ken Thompson',
  },
  {
    id: 'mcilroy-unix',
    quote: 'Write programs that do one thing and do it well. Write programs to work together.',
    author: 'Doug McIlroy',
  },
  {
    id: 'hoare-clarity',
    quote: 'There are two ways to write software: make it so simple there are obviously no bugs, or so complicated there are no obvious bugs.',
    author: 'C.A.R. Hoare',
  },
  {
    id: 'hinton-deeplearning',
    quote: 'Take any problem where the humans are good and the computers are bad and assume that deep learning will solve it.',
    author: 'Geoffrey Hinton',
  },
  {
    id: 'abelson-reading',
    quote: 'Programs must be written for people to read, and only incidentally for machines to execute.',
    author: 'Hal Abelson',
  },
  {
    id: 'ritchie-simplicity',
    quote: 'UNIX is basically a simple operating system, but you have to be a genius to understand the simplicity.',
    author: 'Dennis Ritchie',
  },
  {
    id: 'shannon-uncertainty',
    quote: 'Information is the resolution of uncertainty.',
    author: 'Claude Shannon',
  },
  {
    id: 'mccarthy-ai',
    quote: 'As soon as it works, no one calls it AI anymore.',
    author: 'John McCarthy',
  },
  {
    id: 'norvig-data',
    quote: 'More data beats clever algorithms, but better data beats more data.',
    author: 'Peter Norvig',
  },
  {
    id: 'lecun-human',
    quote: 'Our intelligence is what makes us human, and AI is an extension of that quality.',
    author: 'Yann LeCun',
  },
  {
    id: 'dijkstra-telescope',
    quote: 'Computer science is no more about computers than astronomy is about telescopes.',
    author: 'Edsger W. Dijkstra',
  },
  {
    id: 'wiener-patterns',
    quote: 'We are not the stuff that abides, but patterns that perpetuate themselves.',
    author: 'Norbert Wiener',
  },
  {
    id: 'knuth-algorithm',
    quote: 'An algorithm must be seen to be believed.',
    author: 'Donald Knuth',
  },
  {
    id: 'lampson-indirection',
    quote: 'All problems in computer science can be solved by another level of indirection.',
    author: 'Butler Lampson',
  },
  {
    id: 'turing-intelligence',
    quote: 'A computer would deserve to be called intelligent if it could deceive a human into believing that it was human.',
    author: 'Alan Turing',
  },
  {
    id: 'stroustrup-human',
    quote: 'Design and programming are human activities; forget that and all is lost.',
    author: 'Bjarne Stroustrup',
  },
  {
    id: 'ng-electricity',
    quote: 'AI is the new electricity. It has the potential to transform every major industry.',
    author: 'Andrew Ng',
  },
  {
    id: 'bernerslee-web',
    quote: 'The web as I envisaged it, we have not seen it yet. The future is still so much bigger than the past.',
    author: 'Tim Berners-Lee',
  },
  {
    id: 'valiant-learning',
    quote: 'Machine learning is the study of how computers can learn from data without being explicitly programmed.',
    author: 'Leslie Valiant',
  },
  {
    id: 'pearl-questions',
    quote: 'You cannot answer a question you cannot ask, and you cannot ask a question you have no words for.',
    author: 'Judea Pearl',
  },
  {
    id: 'boole-thought',
    quote: 'General methods in the theory of probabilities must explicitly recognise the universal laws of thought.',
    author: 'George Boole',
  },
  {
    id: 'winograd-medium',
    quote: 'The computer is not a thinking machine, but an expressive medium for human thought.',
    author: 'Terry Winograd',
  },
];

const PROMPT_THEMES: readonly string[] = [
  'Select 5 memorable, inspiring quotes from Alan Turing, Claude Shannon, Ada Lovelace, or John von Neumann on computing, intelligence, and thought.',
  'Select 5 timeless quotes from Grace Hopper, Donald Knuth, Linus Torvalds, Dennis Ritchie, or Ken Thompson on programming craft, curiosity, and simplicity.',
  'Select 5 thought-provoking quotes from Demis Hassabis, Andrei Karpathy, Geoffrey Hinton, Yann LeCun, or Ilya Sutskever on artificial intelligence, neural networks, and discovery.',
  'Select 5 profound quotes from Richard Feynman, Steve Jobs, Edsger Dijkstra, Hal Abelson, or Barbara Liskov on understanding, design, and elegance.',
  'Select 5 insightful quotes from Margaret Hamilton, Leslie Lamport, Fred Brooks, Butler Lampson, or Brian Kernighan on systems engineering, architecture, and reliability.',
];

const AI_AUTHOR_PATTERNS = [
  /^ai([ -]?generated)?$/i,
  /^generated by ai$/i,
  /^artificial intelligence$/i,
  /^anonymous$/i,
  /^unknown( author)?$/i,
  /^various( authors)?$/i,
  /^n\/?a$/i,
  /^none$/i,
  /^system$/i,
  /^assistant$/i,
  /^nvidia/i,
];

function isDisallowedAuthor(author: string): boolean {
  const trimmed = author.trim();
  if (!trimmed) return true;
  if (trimmed.toLowerCase().includes('ai-generated') || trimmed.toLowerCase().includes('ai generated')) {
    return true;
  }
  return AI_AUTHOR_PATTERNS.some((pattern) => pattern.test(trimmed));
}

function getRandomSample<T>(array: readonly T[], count: number): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const current = shuffled[i];
    const target = shuffled[j];
    if (current !== undefined && target !== undefined) {
      shuffled[i] = target;
      shuffled[j] = current;
    }
  }
  return shuffled.slice(0, count);
}

function sampleCuratedQuotes(excludeIds: Set<string>, count: number): QuoteItem[] {
  const available = CURATED_QUOTES.filter((item) => !excludeIds.has(item.id) && !excludeIds.has(item.author));
  const pool = available.length >= count ? available : CURATED_QUOTES;
  const sampled = getRandomSample(pool, count);

  // If pool was constrained, ensure distinct authors
  const uniqueAuthors = new Map<string, QuoteItem>();
  for (const item of sampled) {
    if (!uniqueAuthors.has(item.author)) {
      uniqueAuthors.set(item.author, item);
    }
  }

  if (uniqueAuthors.size < count) {
    for (const item of CURATED_QUOTES) {
      if (!uniqueAuthors.has(item.author)) {
        uniqueAuthors.set(item.author, item);
      }
      if (uniqueAuthors.size >= count) break;
    }
  }

  return Array.from(uniqueAuthors.values()).slice(0, count);
}

function extractJson(content: string): unknown {
  const trimmed = content.trim();
  const cleaned = trimmed.replace(/^```(?:json)?\s*|\s*```$/gi, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const startObj = cleaned.indexOf('{');
    const endObj = cleaned.lastIndexOf('}');
    if (startObj !== -1 && endObj > startObj) {
      try {
        return JSON.parse(cleaned.slice(startObj, endObj + 1));
      } catch {
        // Fall through to array check
      }
    }
    const startArr = cleaned.indexOf('[');
    const endArr = cleaned.lastIndexOf(']');
    if (startArr !== -1 && endArr > startArr) {
      try {
        return JSON.parse(cleaned.slice(startArr, endArr + 1));
      } catch {
        // Failed
      }
    }
    throw new Error('Unable to parse JSON from quote model output');
  }
}

function parseQuotes(content: string, excludeIds: Set<string>): QuoteItem[] {
  const parsed = extractJson(content);
  let items: unknown[] = [];

  if (Array.isArray(parsed)) {
    items = parsed;
  } else if (parsed && typeof parsed === 'object') {
    const record = parsed as Record<string, unknown>;
    const arrayField = Object.values(record).find(Array.isArray);
    if (arrayField) {
      items = arrayField as unknown[];
    }
  }

  const quotes: QuoteItem[] = [];
  const seenAuthors = new Set<string>();

  for (const item of items) {
    if (item && typeof item === 'object') {
      const rec = item as Record<string, unknown>;
      const textVal = rec.quote ?? rec.text ?? rec.reflection ?? rec.content ?? rec.message;
      const authorVal = rec.author ?? rec.name ?? rec.by ?? rec.speaker;

      if (typeof textVal === 'string') {
        const cleanQuote = textVal.trim().replace(/^["“']|["”']$/g, '');
        let cleanAuthor =
          typeof authorVal === 'string'
            ? authorVal.trim().replace(/^["“'—–-]|["”']$/g, '').trim()
            : '';

        if (isDisallowedAuthor(cleanAuthor)) {
          const fallback = CURATED_QUOTES[Math.floor(Math.random() * CURATED_QUOTES.length)];
          cleanAuthor = fallback?.author ?? 'Alan Turing';
        }

        const id = cleanAuthor.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        if (cleanQuote && !seenAuthors.has(cleanAuthor) && !excludeIds.has(id)) {
          seenAuthors.add(cleanAuthor);
          quotes.push({ id, quote: cleanQuote, author: cleanAuthor });
        }
      }
    }
  }

  if (quotes.length < QUOTE_COUNT) {
    const supplement = sampleCuratedQuotes(
      new Set([...excludeIds, ...quotes.map((q) => q.id), ...seenAuthors]),
      QUOTE_COUNT - quotes.length,
    );
    quotes.push(...supplement);
  }

  return quotes.slice(0, QUOTE_COUNT);
}

async function fetchQuotesFromNvidia(apiKey: string, model: string, excludeIds: Set<string>): Promise<QuoteItem[]> {
  const theme = PROMPT_THEMES[Math.floor(Math.random() * PROMPT_THEMES.length)];
  const seed = Math.floor(Math.random() * 1000000);

  const response = await fetch(NVIDIA_CHAT_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
    body: JSON.stringify({
      model,
      temperature: 0.9,
      max_tokens: 700,
      messages: [
        {
          role: 'system',
          content:
            'You are an authoritative curator of historic quotes from computer science, AI, mathematics, and engineering pioneers. Return strict JSON with a "quotes" array of exactly 5 objects: {"quotes": [{"quote": "...", "author": "Real Author Name"}]}. Each quote must be a concise statement (10 to 30 words) by a real computer scientist, mathematician, philosopher, or tech innovator. The author field must be the real person\'s full name (never "AI-generated" or "Anonymous"). No markdown code blocks, just raw JSON.',
        },
        {
          role: 'user',
          content: `${theme} Ensure distinct quotes and genuine author attribution. Session seed: ${seed}.`,
        },
      ],
    }),
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(`NVIDIA endpoint returned HTTP ${response.status}`);
  }

  const payload = (await response.json()) as NvidiaResponse;
  const content = payload.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('NVIDIA endpoint returned empty message content');
  }

  return parseQuotes(content, excludeIds);
}

export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const excludeParam = searchParams.get('exclude') ?? '';
  const excludeIds = new Set(
    excludeParam
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean),
  );

  const apiKey = process.env.NVIDIA_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { quotes: sampleCuratedQuotes(excludeIds, QUOTE_COUNT), fallback: true },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } },
    );
  }

  try {
    const quotes = await fetchQuotesFromNvidia(apiKey, PRIMARY_MODEL, excludeIds);
    return NextResponse.json(
      { quotes },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } },
    );
  } catch (primaryError) {
    console.warn(`Primary quote model (${PRIMARY_MODEL}) failed:`, primaryError);
    if (PRIMARY_MODEL !== FALLBACK_MODEL) {
      try {
        const quotes = await fetchQuotesFromNvidia(apiKey, FALLBACK_MODEL, excludeIds);
        return NextResponse.json(
          { quotes },
          { headers: { 'Cache-Control': 'no-store, max-age=0' } },
        );
      } catch (fallbackError) {
        console.warn(`Fallback quote model (${FALLBACK_MODEL}) also failed:`, fallbackError);
      }
    }
    return NextResponse.json(
      { quotes: sampleCuratedQuotes(excludeIds, QUOTE_COUNT), fallback: true },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } },
    );
  }
}
