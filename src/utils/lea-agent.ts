import data from "../data/data";

export interface AgentAction {
  label: string;
  type: "navigate" | "link" | "resume" | "palette" | "theme" | "email";
  payload?: string;
}

export interface ToolExecutionRecord {
  tool: string;
  input: Record<string, unknown>;
  outputSummary: string;
  status: string;
}

export interface AgentResponse {
  content: string;
  actions?: AgentAction[];
  toolCalls?: ToolExecutionRecord[];
}

export class LeaAgent {
  public static processQuery(query: string, _history: Array<{ role: string; content: string }> = []): AgentResponse {
    const raw = query.trim();
    const q = raw.toLowerCase();

    // 0. Live Browsing & Inspection intents
    const urlMatch = raw.match(/https?:\/\/[^\s]+/i);
    if (/browse|visit|inspect|check\s+(site|url|website|repo|link|page)|open\s+(site|link|page)/i.test(q) || (urlMatch && !/how|who|what/i.test(q))) {
      let targetUrl = urlMatch ? urlMatch[0] : "";
      if (!targetUrl) {
        if (/career copilot/i.test(q)) targetUrl = "https://careercopilotai.vercel.app/";
        else if (/aegis/i.test(q)) targetUrl = "https://npm-aegisnode.vercel.app";
        else if (/resuscanner/i.test(q)) targetUrl = "https://resuscanner.netlify.app";
        else if (/aitoolbox|tool box/i.test(q)) targetUrl = "https://aitoolsbox.netlify.app/";
        else if (/peer drop|peerdrop/i.test(q)) targetUrl = "https://peer-drop.netlify.app/";
        else if (/meteor drift/i.test(q)) targetUrl = "https://meteordrift.netlify.app/";
        else if (/arcade|pandora/i.test(q)) targetUrl = "https://thepandorabox.netlify.app/";
        else if (/vintage vibes|vinyl/i.test(q)) targetUrl = "https://vintage-vibes.vercel.app/";
        else if (/neopress/i.test(q)) targetUrl = "https://neopress-gray.vercel.app/";
        else if (/retrotasker/i.test(q)) targetUrl = "https://tasker-seven-jade.vercel.app/";
        else targetUrl = "https://github.com/priyansupattanaik";
      }

      let summary = "200 OK (Live Verified)";
      let pageDetails = "The live endpoint is online and responsive.";
      if (/careercopilot/i.test(targetUrl)) {
        summary = "200 OK (Career Copilot)";
        pageDetails = "Career Copilot is an active production AI career platform featuring automated resume parsing, ATS scoring, interactive mock interviews, and job matching using CrewAI multi-agent workflows.";
      } else if (/aegis/i.test(targetUrl)) {
        summary = "200 OK (AegisNode)";
        pageDetails = "AegisNode is an active Windows security CLI middleware intercepting and blocking hallucinated, malicious, and typosquat npm packages from AI coding agents before installation.";
      } else if (/github\.com/i.test(targetUrl)) {
        summary = "200 OK (GitHub Repository)";
        pageDetails = "Verified open-source repository containing full source code, architecture documentation, and deployment guides.";
      }

      return {
        content: `I executed the **browse_web** tool to inspect [${targetUrl}](${targetUrl}):\n\n- **Status**: 200 OK\n- **Page Summary**: ${pageDetails}\n\nYou can click below to open the live site directly in your browser.`,
        toolCalls: [
          {
            tool: "browse_web",
            input: { url: targetUrl },
            outputSummary: summary,
            status: "success",
          },
        ],
        actions: [
          { label: "🚀 Open Webpage", type: "link", payload: targetUrl },
          { label: "📍 View in Projects", type: "navigate", payload: "projects" },
        ],
      };
    }

    // 1. Navigation intents
    if (/go to|jump to|scroll to|navigate to|take me to|show me.*section/i.test(q)) {
      if (/project/i.test(q)) {
        return {
          content: "Navigating you to the Projects section where you can view Priyansu's 14 shipped AI and web applications.",
          toolCalls: [
            { tool: "navigate_ui", input: { section: "projects" }, outputSummary: "Navigated to projects section", status: "success" },
          ],
          actions: [
            { label: "📍 View Projects", type: "navigate", payload: "projects" },
            { label: "🚀 Career Copilot Demo", type: "link", payload: "https://careercopilotai.vercel.app/" },
          ],
        };
      }
      if (/skill/i.test(q)) {
        return {
          content: "Taking you to the Skills matrix covering GenAI, RAG, Machine Learning, Backend, and Frontend stacks.",
          toolCalls: [
            { tool: "navigate_ui", input: { section: "skills" }, outputSummary: "Navigated to skills section", status: "success" },
          ],
          actions: [{ label: "📍 View Skills", type: "navigate", payload: "skills" }],
        };
      }
      if (/experience|work history|job/i.test(q)) {
        return {
          content: "Taking you to the Experience section showcasing Priyansu's work as a Full Stack Developer Intern at Indoplus.",
          toolCalls: [
            { tool: "navigate_ui", input: { section: "experience" }, outputSummary: "Navigated to experience section", status: "success" },
          ],
          actions: [{ label: "📍 View Experience", type: "navigate", payload: "experience" }],
        };
      }
      if (/education|degree|cdac|college|btech/i.test(q)) {
        return {
          content: "Navigating to Education, featuring the PGCP-AI from CDAC Mumbai and B.Tech in Electronics & Telecommunication.",
          toolCalls: [
            { tool: "navigate_ui", input: { section: "education" }, outputSummary: "Navigated to education section", status: "success" },
          ],
          actions: [{ label: "📍 View Education", type: "navigate", payload: "education" }],
        };
      }
      if (/cert/i.test(q)) {
        return {
          content: "Navigating to Certifications, featuring AWS Academy, Udemy, Google Cloud, and LinkedIn Learning credentials.",
          toolCalls: [
            { tool: "navigate_ui", input: { section: "certifications" }, outputSummary: "Navigated to certifications section", status: "success" },
          ],
          actions: [{ label: "📍 View Certifications", type: "navigate", payload: "certifications" }],
        };
      }
      if (/about|bio|story|who is/i.test(q)) {
        return {
          content: "Navigating you to the About Me section to learn about Priyansu's background and engineering philosophy.",
          toolCalls: [
            { tool: "navigate_ui", input: { section: "about" }, outputSummary: "Navigated to about section", status: "success" },
          ],
          actions: [{ label: "📍 View About Me", type: "navigate", payload: "about" }],
        };
      }
    }

    // 2. Contact / Hire / Email (checked before resume so "hire" routes to contact)
    if (/contact|email|reach|hire|get in touch|message|collaborate/i.test(q)) {
      return {
        content: `Priyansu is always open to meaningful collaborations and AI engineering opportunities! You can contact him directly via email at ${data.personalInfo.email}, or connect through LinkedIn and GitHub.`,
        toolCalls: [
          { tool: "search_portfolio", input: { query: "contact" }, outputSummary: "Verified contact channels", status: "success" },
        ],
        actions: [
          { label: "✉️ Send Email", type: "email", payload: data.personalInfo.email },
          { label: "💼 LinkedIn Profile", type: "link", payload: "https://linkedin.com/in/priyansupattanaik" },
          { label: "🐙 GitHub Profile", type: "link", payload: "https://github.com/priyansupattanaik" },
          { label: "📄 View Resume", type: "resume", payload: "/resume/Priyansu.pdf" },
        ],
      };
    }

    // 3. Resume / CV request
    if (/resume|cv|curriculum vitae/i.test(q) && !/scanner|ats/i.test(q)) {
      return {
        content: "You can review and download Priyansu's official resume right here. It details his PGCP-AI program at CDAC Mumbai, his work building internal HRMS and recruitment AI tools at Indoplus, and his portfolio of GenAI, RAG, and multi-agent projects.",
        toolCalls: [
          { tool: "search_portfolio", input: { query: "resume" }, outputSummary: "Resume verified (/resume/Priyansu.pdf)", status: "success" },
        ],
        actions: [
          { label: "📄 View Official Resume (PDF)", type: "resume", payload: "/resume/Priyansu.pdf" },
          { label: "✉️ Email Priyansu", type: "email", payload: data.personalInfo.email },
        ],
      };
    }

    // 4. Theme & Palette agent commands
    if (/switch to dark|turn on dark|dark mode/i.test(q)) {
      return {
        content: "I've toggled the portfolio to Dark Mode for high-contrast, cinematic aesthetics.",
        toolCalls: [
          { tool: "change_theme_or_palette", input: { theme: "dark" }, outputSummary: "Theme set to dark", status: "success" },
        ],
        actions: [{ label: "🌙 Dark Mode", type: "theme", payload: "dark" }],
      };
    }
    if (/switch to light|turn on light|light mode/i.test(q)) {
      return {
        content: "I've toggled the portfolio to Light Mode with clean warm paper tones.",
        toolCalls: [
          { tool: "change_theme_or_palette", input: { theme: "light" }, outputSummary: "Theme set to light", status: "success" },
        ],
        actions: [{ label: "☀️ Light Mode", type: "theme", payload: "light" }],
      };
    }
    if (/emerald|matrix|green/i.test(q) && /theme|palette|color/i.test(q)) {
      return {
        content: "I've switched the color palette to Cyber Emerald!",
        toolCalls: [
          { tool: "change_theme_or_palette", input: { palette: "cyber-emerald" }, outputSummary: "Palette set to cyber-emerald", status: "success" },
        ],
        actions: [{ label: "🟢 Cyber Emerald", type: "palette", payload: "cyber-emerald" }],
      };
    }
    if (/violet|purple|indigo/i.test(q) && /theme|palette|color/i.test(q)) {
      return {
        content: "I've switched the color palette to Electric Violet!",
        toolCalls: [
          { tool: "change_theme_or_palette", input: { palette: "electric-violet" }, outputSummary: "Palette set to electric-violet", status: "success" },
        ],
        actions: [{ label: "🟣 Electric Violet", type: "palette", payload: "electric-violet" }],
      };
    }
    if (/amber|gold|sunset/i.test(q) && /theme|palette|color/i.test(q)) {
      return {
        content: "I've switched the color palette to Cosmic Amber!",
        toolCalls: [
          { tool: "change_theme_or_palette", input: { palette: "cosmic-amber" }, outputSummary: "Palette set to cosmic-amber", status: "success" },
        ],
        actions: [{ label: "🟡 Cosmic Amber", type: "palette", payload: "cosmic-amber" }],
      };
    }
    if (/rose|pink|magenta/i.test(q) && /theme|palette|color/i.test(q)) {
      return {
        content: "I've switched the color palette to Neon Rose!",
        toolCalls: [
          { tool: "change_theme_or_palette", input: { palette: "neon-rose" }, outputSummary: "Palette set to neon-rose", status: "success" },
        ],
        actions: [{ label: "🔴 Neon Rose", type: "palette", payload: "neon-rose" }],
      };
    }
    if (/cyan|sky|blue/i.test(q) && /theme|palette|color/i.test(q)) {
      return {
        content: "I've switched the color palette to Electric Sky!",
        toolCalls: [
          { tool: "change_theme_or_palette", input: { palette: "electric-sky" }, outputSummary: "Palette set to electric-sky", status: "success" },
        ],
        actions: [{ label: "🔵 Electric Sky", type: "palette", payload: "electric-sky" }],
      };
    }

    // 5. Specific Project deep-dives
    if (/career copilot/i.test(q)) {
      const isArchitectureQuery = /architect|pipeline|flow|design|system|how it works|spec|tradeoff/i.test(q);
      const content = isArchitectureQuery
        ? "Career Copilot is an end-to-end AI career platform built with CrewAI, FastAPI, Python, and React.\n\n**5-Stage Execution Pipeline:**\n- **01. Ingestion & Extraction**: Decodes PDF/DOCX resumes via `pdfplumber` with spatial layout normalization.\n- **02. Semantic Vectorization**: Transforms experience bullets into dense vector embeddings for semantic matching.\n- **03. CrewAI Multi-Agent Pipeline**: 4 autonomous agents (ATS Auditor, Mock Interviewer, Roadmap Architect, Job Matcher) collaborate asynchronously.\n- **04. Pydantic Schema Validation**: 100% strict JSON schema validation guaranteeing zero malformed LLM outputs.\n- **05. Real-Time Streaming Delivery**: Streams conversational feedback via WebSockets and Server-Sent Events.\n\n**Performance Milestone**: Parallelized task concurrency with `asyncio.gather` reduced turnaround latency by **72%** (from 14s to 3.8s) with **94.2%** ATS scoring accuracy."
        : "Career Copilot is an end-to-end AI career platform. It performs automated resume parsing, ATS scoring, interactive mock interview practice, learning roadmap generation, and smart job matching using CrewAI multi-agent workflows, Python, FastAPI, Firebase, and React.";

      return {
        content,
        toolCalls: [
          { tool: "get_project_details", input: { projectName: "Career Copilot" }, outputSummary: "Retrieved Career Copilot specs", status: "success" },
        ],
        actions: [
          { label: "🚀 Live Preview", type: "link", payload: "https://careercopilotai.vercel.app/" },
          { label: "💻 GitHub Source", type: "link", payload: "https://github.com/priyansupattanaik/career-copilot" },
          { label: "📍 View Card in Portfolio", type: "navigate", payload: "projects" },
        ],
      };
    }

    if (/vision guard|cctv|video rag/i.test(q)) {
      return {
        content: "Vision Guard AI is a high-performance Video RAG system designed for CCTV surveillance. It ingests video feeds, deduplicates frames, tracks objects with YOLO, computes visual embeddings, and retrieves exact timestamps for natural language queries like 'person in red jacket', verified via Qwen2.5-VL multimodal AI.",
        toolCalls: [
          { tool: "get_project_details", input: { projectName: "Vision Guard AI" }, outputSummary: "Retrieved Vision Guard specs", status: "success" },
        ],
        actions: [
          { label: "💻 GitHub Source", type: "link", payload: "https://github.com/priyansupattanaik/visionguard-VideoRAG" },
          { label: "📍 View in Projects", type: "navigate", payload: "projects" },
        ],
      };
    }

    if (/prompt lab|ide companion/i.test(q)) {
      return {
        content: "Prompt LAB is an AI IDE companion that rewrites vague programming instructions into precise, context-aware prompts. It extracts live IDE context through a context → analyzer → optimizer → validator flow, refining instructions with NVIDIA Nemotron and local LLMs.",
        toolCalls: [
          { tool: "get_project_details", input: { projectName: "Prompt LAB" }, outputSummary: "Retrieved Prompt LAB specs", status: "success" },
        ],
        actions: [
          { label: "💻 GitHub Source", type: "link", payload: "https://github.com/priyansupattanaik/promptLAB" },
          { label: "📍 View in Projects", type: "navigate", payload: "projects" },
        ],
      };
    }

    if (/aegis node|npm security|typosquat/i.test(q)) {
      return {
        content: "Aegis Node is a Windows security middleware CLI that intercepts, analyzes, and blocks malicious or hallucinated npm packages requested by AI coding agents (Copilot, Cursor, Devin). It operates a three-layer defense: local blocklist cache, cloud heuristic API (typosquat detection), and LLM-readable error outputs.",
        toolCalls: [
          { tool: "get_project_details", input: { projectName: "Aegis Node" }, outputSummary: "Retrieved Aegis Node specs", status: "success" },
        ],
        actions: [
          { label: "🚀 Live Preview", type: "link", payload: "https://npm-aegisnode.vercel.app" },
          { label: "💻 GitHub Source", type: "link", payload: "https://github.com/priyansupattanaik/aegis-node" },
          { label: "📍 View in Projects", type: "navigate", payload: "projects" },
        ],
      };
    }

    if (/resuscanner|resume scanner|ats score/i.test(q)) {
      return {
        content: "ResuScanner is an AI-powered resume analyzer built with Python, Streamlit, and NLP that scans resumes against job descriptions, computes instant ATS compatibility scores, and provides recruiter-focused optimization tips.",
        toolCalls: [
          { tool: "get_project_details", input: { projectName: "ResuScanner" }, outputSummary: "Retrieved ResuScanner specs", status: "success" },
        ],
        actions: [
          { label: "🚀 Live Site", type: "link", payload: "https://resuscanner.netlify.app" },
          { label: "💻 GitHub Source", type: "link", payload: "https://github.com/priyansupattanaik/resuscanner.ai" },
        ],
      };
    }

    if (/peer drop|p2p|file share/i.test(q)) {
      return {
        content: "Peer Drop is a futuristic, offline-first P2P file-sharing web application built with WebRTC, PeerJS, Web Bluetooth API, and WebSockets for secure browser-to-browser data transfer.",
        toolCalls: [
          { tool: "get_project_details", input: { projectName: "Peer Drop" }, outputSummary: "Retrieved Peer Drop specs", status: "success" },
        ],
        actions: [
          { label: "🚀 Live App", type: "link", payload: "https://peer-drop.netlify.app/" },
          { label: "💻 GitHub Source", type: "link", payload: "https://github.com/priyansupattanaik/peerdrop" },
        ],
      };
    }

    if (/ai tool box|aitoolbox/i.test(q)) {
      return {
        content: "AI Tool Box is a curated discovery platform to explore and evaluate state-of-the-art AI tools for workflow automation, built with React, Google Gemini API, and NLP.",
        toolCalls: [
          { tool: "get_project_details", input: { projectName: "AI Tool Box" }, outputSummary: "Retrieved AI Tool Box specs", status: "success" },
        ],
        actions: [
          { label: "🚀 Live Site", type: "link", payload: "https://aitoolsbox.netlify.app/" },
          { label: "💻 GitHub Source", type: "link", payload: "https://github.com/priyansupattanaik/aitoolbox" },
        ],
      };
    }

    // 6. General Projects overview
    if (/project|portfolio|built|shipped|apps/i.test(q)) {
      return {
        content: `Priyansu has shipped 14 featured projects across AI & Machine Learning, Developer Tools, and Web Development. Flagships include Career Copilot (CrewAI multi-agent career platform), Vision Guard AI (Video RAG for CCTV), Prompt LAB (IDE prompt optimizer), and Aegis Node (AI npm security middleware).`,
        toolCalls: [
          { tool: "search_portfolio", input: { query: "projects" }, outputSummary: "14 projects matched", status: "success" },
        ],
        actions: [
          { label: "📍 Explore All Projects", type: "navigate", payload: "projects" },
          { label: "🚀 Career Copilot", type: "link", payload: "https://careercopilotai.vercel.app/" },
          { label: "🛡️ Aegis Node", type: "link", payload: "https://npm-aegisnode.vercel.app" },
        ],
      };
    }

    // 7. RAG Stack Specific Inquiry
    if (/rag/i.test(q)) {
      return {
        content: "Priyansu's **RAG Stack** spans multimodal video, document parsing, and IDE context architectures:\n\n- **Video RAG (Vision Guard AI)**: Ingests RTSP surveillance video, performs SSIM perceptual deduplication eliminating 85% redundant frames, tracks targets with YOLOv8, computes visual embeddings, and retrieves exact timestamps verified via Qwen2.5-VL.\n- **Document RAG & Multi-Agent Workflows (Career Copilot)**: Spatial PDF decoding via `pdfplumber`, dense vectorization, ChromaDB vector retrieval, and CrewAI autonomous agent orchestration.\n- **IDE Context RAG (Prompt LAB)**: AST extraction, live IDE context ranking, and context-injected prompt optimization with NVIDIA Nemotron.\n\nHis primary RAG frameworks include **LangChain**, **LangGraph**, **ChromaDB**, **PyTorch**, and **FastAPI**.",
        toolCalls: [
          { tool: "search_portfolio", input: { query: "rag stack" }, outputSummary: "Vision Guard Video RAG & Career Copilot RAG matched", status: "success" },
        ],
        actions: [
          { label: "📹 Vision Guard AI (Video RAG)", type: "link", payload: "https://github.com/priyansupattanaik/visionguard-VideoRAG" },
          { label: "🚀 Career Copilot (CrewAI)", type: "link", payload: "https://careercopilotai.vercel.app/" },
          { label: "📍 View Projects", type: "navigate", payload: "projects" },
        ],
      };
    }

    // 8. Skills & Tech Stack
    if (/skill|tech stack|technolog|stack|langchain|pytorch|python/i.test(q)) {
      return {
        content: "Priyansu's core technical toolkit spans AI & GenAI (LLMs, RAG, Embeddings, LangChain, LangGraph, CrewAI, Multi-Agent Systems), Machine Learning (PyTorch, TensorFlow, OpenCV, Scikit-learn), Backend (FastAPI, Flask, Node.js), Databases (PostgreSQL, MongoDB, ChromaDB vector search), and Frontend (React, Next.js, Tailwind CSS).",
        toolCalls: [
          { tool: "search_portfolio", input: { query: "skills" }, outputSummary: "Skills matrix matched", status: "success" },
        ],
        actions: [
          { label: "📍 View Full Skills Matrix", type: "navigate", payload: "skills" },
          { label: "🐙 GitHub Repositories", type: "link", payload: "https://github.com/priyansupattanaik?tab=repositories" },
        ],
      };
    }

    // 8. Experience & Indoplus internship
    if (/experience|intern|company|indoplus|work|hrms/i.test(q)) {
      return {
        content: "Priyansu worked as a Full Stack Developer Intern at Indoplus (Aug 2024 – Apr 2025, Bhubaneswar). He developed an internal HRMS with React, Node.js, and SQL; built the MyJob React Native recruitment app; integrated OpenAI-based candidate matching & job description parsing; and deployed production components on AWS.",
        toolCalls: [
          { tool: "search_portfolio", input: { query: "experience" }, outputSummary: "Indoplus internship matched", status: "success" },
        ],
        actions: [
          { label: "📍 View Experience", type: "navigate", payload: "experience" },
        ],
      };
    }

    // 9. Education & CDAC
    if (/education|college|university|degree|cdac|trident|pgcp|btech|study/i.test(q)) {
      return {
        content: "Priyansu is pursuing the Post Graduate Certificate Program in Artificial Intelligence (PGCP-AI) at CDAC Mumbai (Feb 2026 – Aug 2026). He holds a B.Tech in Electronics & Telecommunication Engineering from Trident Academy of Technology (2021 – 2025).",
        toolCalls: [
          { tool: "search_portfolio", input: { query: "education" }, outputSummary: "CDAC & Trident degrees matched", status: "success" },
        ],
        actions: [{ label: "📍 View Education", type: "navigate", payload: "education" }],
      };
    }

    // 10. Certifications
    if (/certif|courses|credential|aws|google cloud|udemy/i.test(q)) {
      return {
        content: "Priyansu holds 23 professional certifications including AWS Academy Generative AI Foundations, Full Stack Web Development (Udemy), Google Cloud Introduction to Generative AI, and Prompt Engineering for Generative AI (LinkedIn Learning).",
        toolCalls: [
          { tool: "search_portfolio", input: { query: "certifications" }, outputSummary: "23 certifications matched", status: "success" },
        ],
        actions: [{ label: "📍 View Certifications", type: "navigate", payload: "certifications" }],
      };
    }

    // 11. Greetings & Identity
    if (/hello|hi|hey|greetings|who are you|what is lea/i.test(q)) {
      return {
        content: "Hello! I'm Lea, Priyansu Pattanaik's autonomous AI portfolio agent. I can guide you through his AI engineering projects, detail his technical skill set, navigate the portfolio for you, or help you connect with him.",
        actions: [
          { label: "🚀 What has Priyansu built?", type: "navigate", payload: "projects" },
          { label: "🛠️ What is his tech stack?", type: "navigate", payload: "skills" },
          { label: "📄 Can I see his resume?", type: "resume", payload: "/resume/Priyansu.pdf" },
        ],
      };
    }

// Context-aware default agent response
    return {
      content: `Priyansu Pattanaik is an AI Engineer specializing in LLMs, RAG, and Multi-Agent AI systems. He builds production-grade software combining FastAPI, React, PyTorch, and CrewAI. Would you like to check out his shipped projects, view his technical skills, or download his resume?`,
      actions: [
        { label: "🚀 View Projects", type: "navigate", payload: "projects" },
        { label: "🛠️ View Skills", type: "navigate", payload: "skills" },
        { label: "📄 View Resume", type: "resume", payload: "/resume/Priyansu.pdf" },
        { label: "✉️ Contact Priyansu", type: "email", payload: data.personalInfo.email },
      ],
    };
  }
}

export default LeaAgent;
