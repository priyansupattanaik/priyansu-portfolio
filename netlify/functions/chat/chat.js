import portfolioKnowledge from "./portfolio-knowledge.js";

const NVIDIA_PROVIDER = {
  name: "nvidia",
  key: "NVIDIA_API_KEY",
  modelKey: "NVIDIA_MODEL",
  defaultModel: "nvidia/nemotron-3-ultra-550b-a55b",
  endpoint: "https://integrate.api.nvidia.com/v1/chat/completions",
};

const buildSystemPrompt = () => {
  const facts = portfolioKnowledge;
  return `You are the portfolio assistant for ${facts.name}.
Answer only from the JSON facts below. If a detail is missing, say you do not have that fact. Do not invent employers, dates, metrics, or links.
Resume path: ${facts.resumeUrl}

FACTS:
${JSON.stringify(facts)}`;
};

const MAX_MESSAGES = 24;
const MAX_MESSAGE_LENGTH = 8_000;
const MAX_BODY_BYTES = 100 * 1024;
const REQUEST_TIMEOUT_MS = 20_000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 10;

const rateBuckets = new Map();

// In-Memory API Response Cache (LRU cache with TTL)
const apiCache = new Map();
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_CACHE_ENTRIES = 200;

export const _resetRateLimitForTests = () => {
  rateBuckets.clear();
  apiCache.clear();
};

const getRuntimeEnv = (name) => {
  const netlifyEnv = globalThis.Netlify?.env?.get?.(name);
  if (netlifyEnv) return netlifyEnv;
  return globalThis.process?.env?.[name] || "";
};

const getProviderEnv = (provider, getEnv) => {
  const val = (getEnv(provider.key) || "").trim();
  if (!val || val.startsWith("replace_with_") || val === "undefined" || val === "null") {
    return "";
  }
  return val;
};

const truncateForTelemetry = (value, max = 100) => {
  const str = typeof value === "string" ? value : String(value ?? "");
  return str.length > max ? `${str.slice(0, max)}…(len:${str.length})` : str;
};

const getClientIp = (req) => {
  const headers = req?.headers;
  const get = (name) => {
    if (!headers) return "";
    if (typeof headers.get === "function") return headers.get(name) || "";
    return headers[name] || headers[name.toLowerCase()] || "";
  };
  const platformIp = get("x-nf-client-connection-ip") || get("cf-connecting-ip");
  if (platformIp) return platformIp.split(",")[0].trim().slice(0, 64);
  const forwarded = get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim().slice(0, 64);
  return "unknown";
};

const MAX_TRACKED_IPS = 1000;

const sweepStaleBuckets = (now) => {
  for (const [ip, stamps] of rateBuckets) {
    if (!Array.isArray(stamps) || stamps.length === 0) {
      rateBuckets.delete(ip);
      continue;
    }
    const fresh = stamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
    if (fresh.length === 0) rateBuckets.delete(ip);
    else if (fresh.length !== stamps.length) rateBuckets.set(ip, fresh);
  }
};

const checkRateLimit = (ip) => {
  const now = Date.now();
  if (rateBuckets.size > MAX_TRACKED_IPS) sweepStaleBuckets(now);
  const bucket = rateBuckets.get(ip) || [];
  const fresh = bucket.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (fresh.length >= RATE_LIMIT_MAX) {
    rateBuckets.set(ip, fresh);
    return false;
  }
  fresh.push(now);
  rateBuckets.set(ip, fresh);
  return true;
};

const getCorsHeaders = (req, getEnv) => {
  const origin =
    (req?.headers && typeof req.headers.get === "function"
      ? req.headers.get("origin")
      : req?.headers?.origin) || "";
  const appUrl = getEnv("APP_URL") || getEnv("URL") || "";
  let requestOrigin = "";
  try {
    if (typeof req?.url === "string") requestOrigin = new URL(req.url).origin;
  } catch {
    requestOrigin = "";
  }
  const allowed = new Set(
    [appUrl, requestOrigin, "http://localhost:8080", "http://127.0.0.1:8080"].filter(Boolean),
  );
  if (!origin || allowed.has(origin)) {
    return {
      "Access-Control-Allow-Origin": origin || appUrl || "*",
      Vary: "Origin",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
    };
  }
  return null;
};

const securityHeaders = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
};

const json = (obj, { status = 200, extra = {} } = {}) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json", ...securityHeaders, ...extra },
  });

const validateClientMessages = (messages) => {
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) {
    return "messages must contain between 1 and 24 items";
  }

  const validRoles = new Set(["user", "assistant"]);
  for (const message of messages) {
    if (
      !message ||
      typeof message !== "object" ||
      !validRoles.has(message.role) ||
      typeof message.content !== "string" ||
      message.content.trim().length === 0 ||
      message.content.length > MAX_MESSAGE_LENGTH
    ) {
      return "each message must have role user|assistant and non-empty content under 8,000 characters (system role is server-controlled)";
    }
  }

  return null;
};

const createTimeoutSignal = (ms = REQUEST_TIMEOUT_MS) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), ms);
  return { signal: controller.signal, clear: () => clearTimeout(timeout) };
};

const requestProvider = async (provider, initialMessages, getEnv, fetchImpl) => {
  const key = getProviderEnv(provider, getEnv);
  if (!key) return { ok: false, skipped: true };

  const requested = (getEnv(provider.modelKey) || "").trim();
  const model = requested.startsWith("nvidia/") ? requested : provider.defaultModel;
  const timeout = createTimeoutSignal();

  try {
    const response = await fetchImpl(provider.endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      signal: timeout.signal,
      body: JSON.stringify({
        model,
        messages: initialMessages,
        temperature: 0.3,
        max_tokens: 1024,
      }),
    });
    if (!response.ok) return { ok: false, status: response.status };
    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== "string" || content.trim().length === 0) {
      return { ok: false, status: 502 };
    }
    return {
      ok: true,
      data: {
        choices: [{ message: { role: "assistant", content } }],
      },
    };
  } catch {
    return { ok: false, status: 502 };
  } finally {
    timeout.clear();
  }
};

const generateAgentServerResponse = (query) => {
  const q = (query || "").toLowerCase().trim();

  if (/career copilot/i.test(q)) {
    return "Career Copilot is an end-to-end AI career platform built by Priyansu Pattanaik. It features automated resume parsing, ATS scoring, interactive mock interview practice, learning roadmap generation, and job matching powered by CrewAI multi-agent workflows, Python, FastAPI, Firebase, and React. Live demo: https://careercopilotai.vercel.app/";
  }

  if (/vision guard|cctv|video rag/i.test(q)) {
    return "Vision Guard AI is a Video RAG system for CCTV surveillance. It ingests video feeds, deduplicates frames, tracks objects with YOLO, computes visual embeddings, and retrieves exact timestamps for natural language queries like 'person in red jacket', verified via Qwen2.5-VL multimodal AI and FastAPI.";
  }

  if (/prompt lab/i.test(q)) {
    return "Prompt LAB is an AI IDE companion that rewrites vague programming instructions into precise, context-aware prompts. It extracts live IDE context through a context → analyzer → optimizer → validator flow, refining prompts using NVIDIA Nemotron and local LLMs.";
  }

  if (/aegis node|npm security/i.test(q)) {
    return "Aegis Node is a Windows security middleware CLI that intercepts, analyzes, and blocks malicious or hallucinated npm packages requested by AI coding agents before installation. It operates a three-layer defense: local blocklist cache, cloud heuristic API, and LLM-readable error outputs. Live demo: https://npm-aegisnode.vercel.app";
  }

  if (/ux psych|ux-psych|psychology|agent skill|design system/i.test(q)) {
    return "UX Psych Design is an open-source AI agent skill and framework implementing psychologically-correct UI/UX design grounded in 30 behavioral laws, a 5-phase workflow, zero-hallucination contracts, and WCAG 2.2 AA compliance. GitHub: https://github.com/priyansupattanaik/ux-psych-design";
  }

  if (/project|portfolio|built|work/i.test(q)) {
    return "Priyansu has shipped 15 featured projects across AI & Machine Learning, Developer Tools, and Web Applications. His flagships include Career Copilot (CrewAI multi-agent career platform), UX Psych Design (AI agent psychological UI/UX skill), Vision Guard AI (Video RAG for CCTV), Prompt LAB (IDE prompt optimizer), and Aegis Node (AI npm security middleware).";
  }

  if (/resume|cv/i.test(q)) {
    return "You can view and download Priyansu's official resume at /resume/Priyansu.pdf. It highlights his AI engineering expertise, CDAC Mumbai PGCP-AI program, Indoplus software engineering internship, and shipped AI projects.";
  }

  if (/contact|email|reach|hire/i.test(q)) {
    return "You can reach Priyansu Pattanaik directly via email at priyansupattanaikwork@gmail.com, or connect on LinkedIn (https://linkedin.com/in/priyansupattanaik) and GitHub (https://github.com/priyansupattanaik).";
  }

  if (/skill|tech stack|technolog|stack|langchain|rag|pytorch|python/i.test(q)) {
    return "Priyansu specializes in AI & GenAI (LLMs, RAG, Embeddings, LangChain, LangGraph, CrewAI, Multi-Agent Systems), Machine Learning (PyTorch, TensorFlow, OpenCV), Backend (FastAPI, Flask, Node.js), Databases (PostgreSQL, MongoDB, ChromaDB vector search), and Frontend (React, Next.js, Tailwind CSS).";
  }

  if (/experience|intern|company|indoplus|job/i.test(q)) {
    return "Priyansu worked as a Full Stack Developer Intern at Indoplus (Aug 2024 – Apr 2025, Bhubaneswar). He developed an internal HRMS with React, Node.js, and SQL; built the MyJob React Native recruitment app; integrated OpenAI-based candidate matching & job description parsing; and deployed production components on AWS.";
  }

  if (/education|college|university|degree|cdac|trident/i.test(q)) {
    return "Priyansu is pursuing the Post Graduate Certificate Program in Artificial Intelligence (PGCP-AI) at CDAC Mumbai (Feb 2026 – Aug 2026). He holds a B.Tech in Electronics & Telecommunication Engineering from Trident Academy of Technology (2021 – 2025).";
  }

  if (/certif/i.test(q)) {
    return "Priyansu's certificates include Google Cloud, LinkedIn Learning, Udemy, Great Learning, Forage, and internship records. The Certifications section lists each one.";
  }

  if (/hello|hi|hey|who are you/i.test(q)) {
    return "Ask about Priyansu Pattanaik's projects, skills, experience, or resume.";
  }

  return "Priyansu Pattanaik is an AI Engineer specializing in LLMs, RAG, and Multi-Agent AI systems. He builds production-grade software combining FastAPI, React, PyTorch, and CrewAI. How can I help you explore his work today?";
};

export const handleChatRequest = async (
  req,
  { getEnv = getRuntimeEnv, fetchImpl = fetch } = {},
) => {
  if (req.method === "OPTIONS") {
    const cors = getCorsHeaders(req, getEnv);
    if (!cors) return json({ error: "Origin not allowed" }, { status: 403 });
    return new Response(null, { status: 204, headers: { ...securityHeaders, ...cors } });
  }

  if (req.method !== "POST") {
    return json({ error: "Method Not Allowed" }, { status: 405 });
  }

  const cors = getCorsHeaders(req, getEnv);
  if (!cors) {
    return json({ error: "Origin not allowed" }, { status: 403 });
  }

  let rawText = "";
  try {
    rawText = await req.text();
  } catch {
    return json({ error: "Unable to read request body" }, { status: 400, extra: cors });
  }

  if (rawText.length > MAX_BODY_BYTES) {
    return json({ error: "Request body too large" }, { status: 413, extra: cors });
  }

  let body;
  try {
    body = JSON.parse(rawText || "{}");
  } catch {
    return json({ error: "Request body must be valid JSON" }, { status: 400, extra: cors });
  }

  if (!body || typeof body !== "object" || !Array.isArray(body.messages)) {
    return json(
      {
        error: `Invalid payload: expected {messages:[]}, got type=${typeof body?.messages}, value=${truncateForTelemetry(
          JSON.stringify(body)?.slice(0, 200),
        )}`,
      },
      { status: 400, extra: cors },
    );
  }

  const rejectedSystem = body.messages.filter((m) => m && m.role === "system").length;
  const clientMessages = body.messages.filter((m) => m && m.role !== "system");

  const validationError = validateClientMessages(clientMessages);
  if (validationError) {
    const firstBad = clientMessages.find(
      (m) =>
        !m ||
        typeof m !== "object" ||
        (m.role !== "user" && m.role !== "assistant") ||
        typeof m.content !== "string",
    );
    return json(
      {
        error: `${validationError} (bad_item_type=${typeof firstBad}, role=${truncateForTelemetry(
          firstBad?.role,
          20,
        )})`,
      },
      { status: 400, extra: cors },
    );
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(ip)) {
    return json(
      { error: "Rate limit exceeded. Try again in a minute." },
      { status: 429, extra: { ...cors, "Retry-After": "60" } },
    );
  }

  const isNvidiaConfigured = Boolean(getProviderEnv(NVIDIA_PROVIDER, getEnv));

  if (!isNvidiaConfigured) {
    const lastUserMsg = clientMessages.filter((m) => m && m.role === "user").pop();
    const query = lastUserMsg?.content || "";
    const responseContent = generateAgentServerResponse(query);
    return json(
      {
        choices: [
          {
            message: {
              role: "assistant",
              content: responseContent,
            },
          },
        ],
      },
      {
        status: 200,
        extra: { ...cors, "X-AI-Provider": "portfolio-fallback" },
      },
    );
  }

  // Hash cache key based on recent normalized messages
  const cacheKey = JSON.stringify(clientMessages.map((m) => ({ r: m.role, c: m.content.trim() })));
  const cached = apiCache.get(cacheKey);
  const now = Date.now();
  if (cached && now - cached.timestamp < CACHE_TTL_MS) {
    return json(cached.data, {
      status: 200,
      extra: {
        ...cors,
        "X-AI-Provider": `${cached.provider}-cached`,
        "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600",
      },
    });
  }

  const messages = [
    { role: "system", content: buildSystemPrompt() },
    ...clientMessages.slice(-23),
  ];

  const result = await requestProvider(NVIDIA_PROVIDER, messages, getEnv, fetchImpl);
  if (result.ok) {
    // Store in LRU cache
    if (apiCache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = apiCache.keys().next().value;
      if (oldestKey) apiCache.delete(oldestKey);
    }
    apiCache.set(cacheKey, {
      timestamp: Date.now(),
      data: result.data,
      provider: NVIDIA_PROVIDER.name,
    });

    return json(result.data, {
      status: 200,
      extra: {
        ...cors,
        "X-AI-Provider": NVIDIA_PROVIDER.name,
        "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600",
      },
    });
  }

  return json(
    {
      error: "All configured AI providers failed",
      ...(rejectedSystem ? { note: "client system prompt ignored (server-controlled)" } : {}),
    },
    { status: 503, extra: cors },
  );
};

export default handleChatRequest;
