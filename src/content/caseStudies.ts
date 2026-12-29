export type CaseStudy = {
  slug: "vision-guard-ai" | "career-copilot" | "aegisnode";
  title: string;
  oneLiner: string;
  problem: string;
  whatIBuilt: string;
  architectureSteps: readonly string[];
  decision: {
    choice: string;
    tradeOff: string;
  };
  uncertainty: string;
  limitation: string;
  links: {
    repo: string;
    live?: string;
  };
};

export const caseStudies: Record<CaseStudy["slug"], CaseStudy> = {
  "vision-guard-ai": {
    slug: "vision-guard-ai",
    title: "Vision Guard AI",
    oneLiner:
      "Evidence-first CCTV retrieval that turns video into timestamped detector and event facts, and refuses claims without stored proof.",
    problem:
      "Standard multimodal video Q&A models can hallucinate objects, movement, or timestamps that never occurred in the footage, which makes them unreliable for reviewing security video.",
    whatIBuilt:
      "An indexing and retrieval pipeline in Python, PyTorch, YOLO11, BoT-SORT, and LangGraph. It decodes every frame in source order, deduplicates only exact pixel-identical consecutive frames, tracks objects across frames, indexes SigLIP segment embeddings, and routes queries to detector, track, temporal, or semantic retrieval.",
    architectureSteps: [
      "Video ingest & frame decode",
      "Exact consecutive deduplication",
      "YOLO11 detection + BoT-SORT tracking",
      "Event graph & SigLIP segment index",
      "LangGraph query router & verification",
      "Timestamped frame export or abstention",
    ],
    decision: {
      choice:
        "Separated deterministic detector_fact and event_fact outputs from NVIDIA multimodal semantic_description, and banned fixed-second sampling.",
      tradeOff:
        "Indexing takes more compute than sparse keyframe sampling and requires an authenticated NVIDIA probe for semantic descriptions, but avoids missing brief events and prevents unverified scene text from masquerading as ground truth.",
    },
    uncertainty:
      "Detector confidence, provider confidence, and vector similarity are kept distinct and never reported as accuracy. Queries for absent objects or unsupported events abstain with a precise limitation.",
    limitation:
      "evaluation/ground_truth.json remains review-gated until human-reviewed annotations are added, so retrieval precision and temporal overlap metrics are not yet claimed.",
    links: {
      repo: "https://github.com/priyansupattanaik/visionguard-VideoRAG",
    },
  },
  "career-copilot": {
    slug: "career-copilot",
    title: "Career Copilot",
    oneLiner:
      "Private career workspace that checks resume sections, scores job descriptions with exact keyword evidence, and surfaces skill gaps.",
    problem:
      "Automated resume checkers often invent skills, hide why a score was assigned, or present opaque numbers as hiring predictions.",
    whatIBuilt:
      "A React 19, TypeScript, FastAPI, and Supabase workspace where candidates upload or paste resumes, confirm extracted sections, and compare them against a confirmed job description. Includes voice mock interviews and gap-driven study links.",
    architectureSteps: [
      "Resume upload (PDF/DOCX) or paste",
      "Candidate review & confirmation",
      "Confirmed job description input",
      "Deterministic keyword coverage (v4)",
      "Requirement evidence & gap report",
      "Study plan & mock interview practice",
    ],
    decision: {
      choice:
        "Used deterministic keyword coverage (evidence-keyword-coverage-v4) in the scoring path instead of embedding cosine similarity.",
      tradeOff:
        "Exact keyword matching can miss paraphrased experience unless terms are present, but every matched or missing point maps directly to reviewed text that the candidate can inspect.",
    },
    uncertainty:
      "Reports explicitly state 'This comparison is not a hiring prediction.' When older runs lack stored resume lines, the UI shows 'Resume text not saved' instead of reconstructing or guessing evidence.",
    limitation:
      "Demo mode seeds a prior ATS run without stored resume lines, and live AI guidance requires configured server-side Groq or NVIDIA keys.",
    links: {
      repo: "https://github.com/priyansupattanaik/career-copilot",
      live: "https://careercopilotai.vercel.app/",
    },
  },
  aegisnode: {
    slug: "aegisnode",
    title: "AegisNode",
    oneLiner:
      "Windows CLI checking npm install pre-fetch against ~219,000 OSV malicious packages, paired with a Next.js typosquatting detector.",
    problem:
      "AI coding agents frequently hallucinate nonexistent npm package names or emit subtle typosquats that can pull supply-chain malware before a developer notices.",
    whatIBuilt:
      "A Windows shell proxy (aegisnode-cli) that intercepts npm install via PowerShell and CMD hooks, checks a local OSV blocklist cache of ~219,000 malicious packages plus a cloud heuristic API, and emits structured stderr overrides so coding agents stop retrying blocked packages.",
    architectureSteps: [
      "npm install <pkg> intercepted",
      "Local OSV cache (~219K packages)",
      "Cloud heuristic API (404 / age / edit distance)",
      "BLOCKED: stderr override, exit 1",
      "SAFE: absolute-path node + npm-cli.js",
    ],
    decision: {
      choice:
        "Made the cloud heuristic layer fail-open on network errors while keeping the local OSV cache offline-capable, and resolved absolute paths to node.exe and npm-cli.js.",
      tradeOff:
        "Fail-open avoids breaking legitimate installs during network outages, at the cost of relying solely on the local cache when offline. Absolute-path execution prevents infinite shell-hook recursion.",
    },
    uncertainty:
      "Flags packages with specific reasons: HALLUCINATED (registry 404), SUSPICIOUS (published < 48h with < 100 downloads), or TYPOSQUAT (Levenshtein distance <= 2 from top-1,000 packages).",
    limitation:
      "Shell hook integration targets Windows PowerShell and CMD doskey macros rather than POSIX shells.",
    links: {
      repo: "https://github.com/priyansupattanaik/aegis-node",
      live: "https://npm-aegisnode.vercel.app/",
    },
  },
};

export const caseStudyList = Object.values(caseStudies);
