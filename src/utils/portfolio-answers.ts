import data from "../data/data";

export interface AssistantAction {
  label: string;
  type: "navigate" | "link" | "resume" | "theme" | "email";
  payload?: string;
}

export interface AssistantAnswer {
  content: string;
  actions?: AssistantAction[];
}

export function answerPortfolioQuestion(query: string): AssistantAnswer {
  const q = query.trim().toLowerCase();

  if (/go to|jump to|scroll to|navigate to|take me to|show me.*section/i.test(q)) {
    const sections: Array<[RegExp, string, string]> = [
      [/project/i, "projects", "Opening the Projects section."],
      [/skill/i, "skills", "Opening the Skills section."],
      [/experience|work history|job/i, "experience", "Opening the Experience section."],
      [/education|degree|cdac|college|btech/i, "education", "Opening the Education section."],
      [/cert/i, "certifications", "Opening the Certifications section."],
      [/about|bio|who is/i, "about", "Opening the About section."],
      [/contact/i, "contact", "Opening the Contact section."],
    ];
    const match = sections.find(([pattern]) => pattern.test(q));
    if (match) {
      return {
        content: match[2],
        actions: [{ label: "Open section", type: "navigate", payload: match[1] }],
      };
    }
  }

  if (/contact|email|reach|hire|get in touch|message|collaborate/i.test(q)) {
    return {
      content: `You can email Priyansu at ${data.personalInfo.email}, or use LinkedIn and GitHub.`,
      actions: [
        { label: "Send email", type: "email", payload: data.personalInfo.email },
        { label: "LinkedIn", type: "link", payload: "https://linkedin.com/in/priyansupattanaik" },
        { label: "GitHub", type: "link", payload: "https://github.com/priyansupattanaik" },
        { label: "Resume", type: "resume", payload: "/resume/Priyansu.pdf" },
      ],
    };
  }

  if (/resume|cv|curriculum vitae/i.test(q) && !/scanner|ats/i.test(q)) {
    return {
      content: "The resume PDF is available on this site. It covers the PGCP-AI program at CDAC Mumbai, the Indoplus internship, and the listed projects.",
      actions: [
        { label: "Open resume", type: "resume", payload: "/resume/Priyansu.pdf" },
        { label: "Email Priyansu", type: "email", payload: data.personalInfo.email },
      ],
    };
  }

  if (/dark mode|switch to dark|turn on dark/i.test(q)) {
    return {
      content: "Use the button below to switch the site to dark mode.",
      actions: [{ label: "Dark mode", type: "theme", payload: "dark" }],
    };
  }
  if (/light mode|switch to light|turn on light/i.test(q)) {
    return {
      content: "Use the button below to switch the site to light mode.",
      actions: [{ label: "Light mode", type: "theme", payload: "light" }],
    };
  }

  if (/career copilot/i.test(q)) {
    return {
      content: "Career Copilot is an AI career platform for resume parsing, ATS analysis, interview practice, learning recommendations, and job matching, with CrewAI workflows, Python, FastAPI, Firebase, and React.",
      actions: [
        { label: "Live site", type: "link", payload: "https://careercopilotai.vercel.app/" },
        { label: "Source", type: "link", payload: "https://github.com/priyansupattanaik/career-copilot" },
        { label: "Projects", type: "navigate", payload: "projects" },
      ],
    };
  }

  if (/vision guard|cctv|video rag/i.test(q)) {
    return {
      content: "Vision Guard AI is a video RAG system for CCTV search. It ingests frames, deduplicates them, tracks objects with YOLO, and retrieves timestamps for natural-language queries.",
      actions: [
        { label: "Source", type: "link", payload: "https://github.com/priyansupattanaik/visionguard-VideoRAG" },
        { label: "Projects", type: "navigate", payload: "projects" },
      ],
    };
  }

  if (/prompt lab/i.test(q)) {
    return {
      content: "Prompt LAB rewrites vague programming instructions into context-aware prompts using live IDE context, NVIDIA Nemotron, and local models.",
      actions: [
        { label: "Source", type: "link", payload: "https://github.com/priyansupattanaik/promptLAB" },
        { label: "Projects", type: "navigate", payload: "projects" },
      ],
    };
  }

  if (/aegis/i.test(q)) {
    return {
      content: "Aegis Node is a Windows CLI that checks npm installs and blocks packages that match its security rules before they are installed.",
      actions: [
        { label: "Live site", type: "link", payload: "https://npm-aegisnode.vercel.app" },
        { label: "Source", type: "link", payload: "https://github.com/priyansupattanaik/aegis-node" },
        { label: "Projects", type: "navigate", payload: "projects" },
      ],
    };
  }

  if (/ux psych|ux-psych|psychology|agent skill|design system/i.test(q)) {
    return {
      content: "UX Psych Design is an open-source AI agent skill and framework implementing psychologically-correct UI/UX design grounded in 30 behavioral laws and WCAG 2.2 AA.",
      actions: [
        { label: "Source", type: "link", payload: "https://github.com/priyansupattanaik/ux-psych-design" },
        { label: "Projects", type: "navigate", payload: "projects" },
      ],
    };
  }

  if (/resuscanner|resume scanner/i.test(q)) {
    return {
      content: "ResuScanner compares a resume with a job description and reports an ATS-style score with revision notes.",
      actions: [
        { label: "Live site", type: "link", payload: "https://resuscanner.netlify.app" },
        { label: "Source", type: "link", payload: "https://github.com/priyansupattanaik/resuscanner.ai" },
      ],
    };
  }

  if (/peer drop|peerdrop/i.test(q)) {
    return {
      content: "Peer Drop is a browser file-sharing app built with WebRTC and PeerJS.",
      actions: [
        { label: "Live site", type: "link", payload: "https://peer-drop.netlify.app/" },
        { label: "Source", type: "link", payload: "https://github.com/priyansupattanaik/peerdrop" },
      ],
    };
  }

  if (/ai tool box|aitoolbox|aitoolsbox/i.test(q)) {
    return {
      content: "AI Tool Box is a directory for finding AI tools, built with React.",
      actions: [
        { label: "Live site", type: "link", payload: "https://aitoolsbox.netlify.app/" },
        { label: "Source", type: "link", payload: "https://github.com/priyansupattanaik/aitoolbox" },
      ],
    };
  }

  if (/project|portfolio|built|shipped|apps/i.test(q)) {
    return {
      content: "The Projects section lists the shipped work, including Career Copilot, UX Psych Design, Vision Guard AI, Prompt LAB, and Aegis Node.",
      actions: [
        { label: "Projects", type: "navigate", payload: "projects" },
        { label: "Career Copilot", type: "link", payload: "https://careercopilotai.vercel.app/" },
      ],
    };
  }

  if (/rag/i.test(q)) {
    return {
      content: "The RAG work on this site is Vision Guard AI for video search, Career Copilot for document and career workflows, and Prompt LAB for IDE context.",
      actions: [
        { label: "Projects", type: "navigate", payload: "projects" },
      ],
    };
  }

  if (/skill|tech stack|technolog|langchain|pytorch|python/i.test(q)) {
    return {
      content: "The Skills section lists the stack used on these projects, including Python, PyTorch, FastAPI, React, and the databases shown on each project card.",
      actions: [{ label: "Skills", type: "navigate", payload: "skills" }],
    };
  }

  if (/experience|intern|indoplus|hrms/i.test(q)) {
    return {
      content: "Priyansu was a Full Stack Developer Intern at Indoplus from Aug 2024 to Apr 2025 in Bhubaneswar. The Experience section has the role details.",
      actions: [{ label: "Experience", type: "navigate", payload: "experience" }],
    };
  }

  if (/education|college|university|degree|cdac|trident|pgcp|btech|study/i.test(q)) {
    return {
      content: "Education lists the PGCP-AI program at CDAC Mumbai and a B.Tech in Electronics and Telecommunication from Trident Academy of Technology.",
      actions: [{ label: "Education", type: "navigate", payload: "education" }],
    };
  }

  if (/certif|credential|google cloud/i.test(q)) {
    return {
      content: "The Certifications section lists each certificate on file.",
      actions: [{ label: "Certifications", type: "navigate", payload: "certifications" }],
    };
  }

  if (/hello|hi|hey|who are you|what is lea|lea\b/i.test(q)) {
    return {
      content: "Ask about Priyansu Pattanaik's projects, skills, experience, or resume.",
      actions: [
        { label: "Projects", type: "navigate", payload: "projects" },
        { label: "Skills", type: "navigate", payload: "skills" },
        { label: "Resume", type: "resume", payload: "/resume/Priyansu.pdf" },
      ],
    };
  }

  return {
    content: "Priyansu Pattanaik is an AI Engineer. This assistant answers from the portfolio: projects, skills, experience, education, certificates, and the resume.",
    actions: [
      { label: "Projects", type: "navigate", payload: "projects" },
      { label: "Skills", type: "navigate", payload: "skills" },
      { label: "Resume", type: "resume", payload: "/resume/Priyansu.pdf" },
      { label: "Email", type: "email", payload: data.personalInfo.email },
    ],
  };
}
