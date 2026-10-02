import React from "react";
import {
  Cloud,
  Cpu,
  Database,
  Github,
  HardDrive,
  Layout,
  Link,
  Linkedin,
  Mail,
  Server,
  Sparkles,
  Terminal,
} from "lucide-react";
import showcaseProjectsRaw from "./showcase-projects.json";
import profilePhoto from "../assets/profile-image/me.jpg";

export type SectionType = {
  id: string;
  title: string;
  subtitle?: string;
  label?: string;
};

export type SkillCategory = {
  name: string;
  icon: React.ReactNode;
  skills: Skill[];
};

export type Skill = {
  name: string;
  image?: string;
};

export type Project = {
  id: string;
  name: string;
  description: string;
  image?: string;
  liveUrl?: string;
  codeUrl?: string;
  technologies: string[];
  category: string;
};

export type Experience = {
  id: string;
  title: string;
  company: string;
  location: string;
  duration: string;
  description: string[];
  logo?: string;
  website?: string;
};

export type Education = {
  id: string;
  degree: string;
  school: string;
  location: string;
  duration: string;
};

export type Certification = {
  id: string;
  title: string;
  issuer: string;
  date: string;
  verificationUrl: string;
  image?: string;
  imageUrl?: string;
  imageWidth?: number;
  imageHeight?: number;
  pdfUrl?: string;
};

export type SocialLink = {
  id: string;
  name: string;
  url: string;
  icon: React.ReactNode;
};

const data = {
  personalInfo: {
    name: "Priyansu Pattanaik",
    title: "AI Engineer",
    description:
      "I’m Priyansu Pattanaik, an AI Engineer building LLM-powered products, RAG systems, and multi-agent AI experiences.",
    resumeUrl: "/resume/Priyansu.pdf",
    profileImage: profilePhoto,
    email: "priyansupattanaikwork@gmail.com",
    sectionTitles: {
      about: "ABOUT ME",
      projects: "PROJECTS",
      experience: "EXPERIENCE",
      skills: "SKILLS",
      certifications: "CERTIFICATIONS",
      contact: "CONTACT",
      education: "EDUCATION",
    },
  },

  sections: [
    { id: "home", title: "Home" },
    { id: "about", title: "About Me" },
    { id: "skills", title: "Skills" },
    { id: "projects", title: "Projects" },
    { id: "experience", title: "Experience" },
    { id: "education", title: "Education" },
    { id: "certifications", title: "Certifications" },
    { id: "contact", title: "Contact", label: "Contact" },
  ],

  certifications: [
    {
      id: "cert-015",
      title: "Introduction to Generative AI",
      issuer: "Google Cloud (via Coursera)",
      date: "2024-04-20",
      verificationUrl: "https://coursera.org/verify/F7L29BV6YLSS",
      imageUrl: "/certifications/rendered/Gen_AI_Google_Cloud_2024.webp",
      imageWidth: 1980,
      imageHeight: 1530,
      pdfUrl: "/certifications/Gen_AI_Google_Cloud_2024.pdf",
    },
    {
      id: "cert-016",
      title: "Introduction to Prompt Engineering for Generative AI",
      issuer: "LinkedIn Learning",
      date: "2024-06-18",
      verificationUrl:
        "https://www.linkedin.com/learning/certificates/b200d9c03224cc567fd9a78a6ba0e8b93b86797eb748f9b6da96cf7057d3c296?trk=share_certificate",
      imageUrl: "/certifications/rendered/Prompt_Engineering_LinkedIn_2024.webp",
      imageWidth: 1980,
      imageHeight: 1530,
      pdfUrl: "/certifications/Prompt_Engineering_LinkedIn_2024.pdf",
    },
    {
      id: "cert-013",
      title: "Introduction to Artificial Intelligence (NASBA CPE)",
      issuer: "LinkedIn Learning (NASBA CPE)",
      date: "2024-05-27",
      verificationUrl:
        "https://www.linkedin.com/learning/certificates/bf3439734d5edbeb764f2d704efc915d0d95f762f2aa70108779235e45fe3c44?trk=share_certificate",
      imageUrl: "/certifications/rendered/Intro_AI_NASBA_2024.webp",
      imageWidth: 1980,
      imageHeight: 1530,
      pdfUrl: "/certifications/Intro_AI_NASBA_2024.pdf",
    },
    {
      id: "cert-012",
      title:
        "Generative AI Skills for Creative Content: Opportunities, Issues, and Ethics",
      issuer: "LinkedIn Learning",
      date: "2024-06-18",
      verificationUrl:
        "https://www.linkedin.com/learning/certificates/ed9e88946a2a8dea08b42eab7c38b713737ffcd2bb096d94a9635815f07045b5?trk=share_certificate",
      imageUrl: "/certifications/rendered/Gen_AI_Ethics_LinkedIn_2024.webp",
      imageWidth: 1980,
      imageHeight: 1530,
      pdfUrl: "/certifications/Gen_AI_Ethics_LinkedIn_2024.pdf",
    },
    {
      id: "cert-005",
      title: "AI Productivity Hacks to Reimagine Your Workday and Career (PMI)",
      issuer: "LinkedIn Learning (PMI PDU)",
      date: "2024-06-18",
      verificationUrl:
        "https://www.linkedin.com/learning/certificates/c6e34a8a8b78f06e9910cc1fad85614ea2c10ee83a0610a471920527e1d98dab?trk=share_certificate",
      imageUrl: "/certifications/rendered/AI_Productivity_PMI_2024.webp",
      imageWidth: 1980,
      imageHeight: 1530,
      pdfUrl: "/certifications/AI_Productivity_PMI_2024.pdf",
    },
    {
      id: "cert-006",
      title:
        "AI Productivity Hacks to Reimagine Your Workday and Career (SHRM)",
      issuer: "LinkedIn Learning (SHRM PDC)",
      date: "2024-06-18",
      verificationUrl:
        "https://www.linkedin.com/learning/certificates/ca38b9a827dd59582d01518a7e6713cbebba6706109b130048aafee5a5e38d72?trk=share_certificate",
      imageUrl: "/certifications/rendered/AI_Productivity_SHRM_2024.webp",
      imageWidth: 1980,
      imageHeight: 1530,
      pdfUrl: "/certifications/AI_Productivity_SHRM_2024.pdf",
    },
    {
      id: "cert-007",
      title:
        "AI Productivity Hacks to Reimagine Your Workday and Career (HRCI)",
      issuer: "LinkedIn Learning (HRCI Recertification)",
      date: "2024-06-18",
      verificationUrl:
        "https://www.linkedin.com/learning/certificates/5d57ff428a04f32953ee7adf626d493714313a5fe7b12d5ff7729f98759a3a3d?trk=share_certificate",
      imageUrl: "/certifications/rendered/AI_Productivity_HRCI_2024.webp",
      imageWidth: 1980,
      imageHeight: 1530,
      pdfUrl: "/certifications/AI_Productivity_HRCI_2024.pdf",
    },
    {
      id: "cert-011",
      title: "The Complete Full-Stack Web Development Bootcamp",
      issuer: "Udemy",
      date: "2025-09-26",
      verificationUrl: "https://ude.my/UC-505e4d47-72a9-4ad7-8a6f-c757efeba1c7",
      imageUrl: "/certifications/rendered/Full_Stack_WebDev_Udemy_2025.webp",
      imageWidth: 4000,
      imageHeight: 2975,
      pdfUrl: "/certifications/Full_Stack_WebDev_Udemy_2025.pdf",
    },
    {
      id: "cert-010",
      title: "Full Stack Developer Internship",
      issuer: "Indoplus Pvt. Ltd.",
      date: "2025-04-02",
      verificationUrl: "https://indoplus.co.in/verify/67fe41b4e108698864732d67",
      imageUrl: "/certifications/rendered/Full_Stack_Internship_Indoplus_2025.webp",
      imageWidth: 2105,
      imageHeight: 1490,
      pdfUrl: "/certifications/Full_Stack_Internship_Indoplus_2025.pdf",
    },
    {
      id: "cert-009",
      title: "Data Science Foundations",
      issuer: "Great Learning Academy",
      date: "2024-06-30",
      verificationUrl: "https://verify.mygreatlearning.com/ZSBQSHNX",
      imageUrl: "/certifications/rendered/Data_Science_GreatLearning_2024.webp",
      imageWidth: 2105,
      imageHeight: 1488,
      pdfUrl: "/certifications/Data_Science_GreatLearning_2024.pdf",
    },
    {
      id: "cert-001",
      title: "AICTE OIB-SIP Internship in Python Programming",
      issuer: "Oasis Infobyte",
      date: "2024-06-05",
      verificationUrl: "https://oasisinfobyte.com/validation/validated.html",
      imageUrl: "/certifications/rendered/Python_Internship_Oasis_2024.webp",
      imageWidth: 2105,
      imageHeight: 1488,
      pdfUrl: "/certifications/Python_Internship_Oasis_2024.pdf",
    },
    {
      id: "cert-020",
      title: "Internship Offer Letter - Python Programming",
      issuer: "Oasis Infobyte",
      date: "2024-05-01",
      verificationUrl: "https://oasisinfobyte.com/validation/validated.html",
      imageUrl: "/certifications/rendered/Oasis_Infobyte_Offer_Letter_2024.webp",
      imageWidth: 1490,
      imageHeight: 2105,
      pdfUrl: "/certifications/Oasis_Infobyte_Offer_Letter_2024.pdf",
    },
    {
      id: "cert-008",
      title: "Data Analytics and Visualization Job Simulation",
      issuer: "Accenture (via Forage)",
      date: "2023-10-29",
      verificationUrl: "https://www.theforage.com/simulations/accenture-north-america/data-analytics-emp",
      imageUrl: "/certifications/rendered/Data_Analytics_Accenture_2023.webp",
      imageWidth: 2105,
      imageHeight: 1488,
      pdfUrl: "/certifications/Data_Analytics_Accenture_2023.pdf",
    },
    {
      id: "cert-017",
      title: "On-Premise Sales Job Simulation",
      issuer: "Red Bull (via Forage)",
      date: "2023-10-29",
      verificationUrl: "https://www.theforage.com/simulations/red-bull/on-premise-sales-pvh7",
      imageUrl: "/certifications/rendered/Sales_Simulation_RedBull_2023.webp",
      imageWidth: 2105,
      imageHeight: 1488,
      pdfUrl: "/certifications/Sales_Simulation_RedBull_2023.pdf",
    },
    {
      id: "cert-019",
      title: "Web Development Training",
      issuer: "Acmegrade",
      date: "2024-04-12",
      verificationUrl: "",
      imageUrl: "/certifications/rendered/Web_Dev_Acmegrade_2024.webp",
      imageWidth: 2105,
      imageHeight: 1488,
      pdfUrl: "/certifications/Web_Dev_Acmegrade_2024.pdf",
    },
    {
      id: "cert-002",
      title: "Android Industry Oriented Training",
      issuer: "Trident Academy of Technology",
      date: "2023-09-30",
      verificationUrl: "",
      imageUrl: "/certifications/rendered/Android_Training_Trident_2023.webp",
      imageWidth: 2105,
      imageHeight: 1488,
      pdfUrl: "/certifications/Android_Training_Trident_2023.pdf",
    },
    {
      id: "cert-018",
      title: "Seminar on Emerging Technologies",
      issuer: "Trident Academy of Technology",
      date: "2023-01-12",
      verificationUrl: "",
      imageUrl: "/certifications/rendered/Seminar_Emerging_Tech_Trident_2023.webp",
      imageWidth: 2105,
      imageHeight: 1488,
      pdfUrl: "/certifications/Seminar_Emerging_Tech_Trident_2023.pdf",
    },
    {
      id: "cert-003",
      title: "Certificate of Appreciation - Trithon Triplets",
      issuer: "Trident Academy of Technology",
      date: "2023-12-31",
      verificationUrl: "",
      imageUrl: "/certifications/rendered/Appreciation_Letter_Trident_2023.webp",
      imageWidth: 2105,
      imageHeight: 1488,
      pdfUrl: "/certifications/Appreciation_Letter_Trident_2023.pdf",
    },
    {
      id: "cert-004",
      title: "PreCAT - Preparatory Course For CDAC Entrance",
      issuer: "SunBeam Infotech Pvt. Ltd.",
      date: "2026-01-08",
      verificationUrl: "",
    },
  ] as Certification[],

  skills: [
    {
      name: "Languages",
      icon: <Terminal className="w-6 h-6" strokeWidth={1.5} />,
      skills: [
        { name: "Python", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg" },
        { name: "JavaScript", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg" },
        { name: "TypeScript", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg" },
        { name: "Java", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/java/java-original.svg" },
      ],
    },
    {
      name: "AI & GenAI",
      icon: <Sparkles className="w-6 h-6" strokeWidth={1.5} />,
      skills: [
        { name: "LLMs", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/pytorch/pytorch-original.svg" },
        { name: "RAG", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/elasticsearch/elasticsearch-original.svg" },
        { name: "Embeddings", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/numpy/numpy-original.svg" },
        { name: "LangChain", image: "/icons/langchain.svg" },
        { name: "LangGraph", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/networkx/networkx-original.svg" },
        { name: "CrewAI", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/ansible/ansible-original.svg" },
        { name: "AI Agents", image: "/icons/openai.svg" },
        { name: "Multi-Agent Systems", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/apachespark/apachespark-original.svg" },
        { name: "Hugging Face Transformers", image: "/icons/huggingface.svg" },
        { name: "Prompt Engineering", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/googlecloud/googlecloud-original.svg" },
      ],
    },
    {
      name: "ML & Computer Vision",
      icon: <Cpu className="w-6 h-6" strokeWidth={1.5} />,
      skills: [
        { name: "Machine Learning", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/scikitlearn/scikitlearn-original.svg" },
        { name: "Deep Learning", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/tensorflow/tensorflow-original.svg" },
        { name: "NLP", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/keras/keras-original.svg" },
        { name: "Computer Vision", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/opencv/opencv-original.svg" },
        { name: "PyTorch", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/pytorch/pytorch-original.svg" },
        { name: "TensorFlow", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/tensorflow/tensorflow-original.svg" },
        { name: "OpenCV", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/opencv/opencv-original.svg" },
        { name: "Scikit-learn", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/scikitlearn/scikitlearn-original.svg" },
      ],
    },
    {
      name: "Data",
      icon: <Database className="w-6 h-6" strokeWidth={1.5} />,
      skills: [
        { name: "SQL", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/azuresqldatabase/azuresqldatabase-original.svg" },
        { name: "PySpark", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/apachespark/apachespark-original.svg" },
        { name: "Pandas", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/pandas/pandas-original.svg" },
        { name: "NumPy", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/numpy/numpy-original.svg" },
        { name: "EDA", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/matplotlib/matplotlib-original.svg" },
        { name: "Feature Engineering", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/jupyter/jupyter-original.svg" },
      ],
    },
    {
      name: "Backend",
      icon: <Server className="w-6 h-6" strokeWidth={1.5} />,
      skills: [
        { name: "FastAPI", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/fastapi/fastapi-original.svg" },
        { name: "Flask", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/flask/flask-original.svg" },
        { name: "Node.js", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nodejs/nodejs-original.svg" },
        { name: "REST APIs", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/fastapi/fastapi-original.svg" },
      ],
    },
    {
      name: "Databases",
      icon: <HardDrive className="w-6 h-6" strokeWidth={1.5} />,
      skills: [
        { name: "PostgreSQL", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/postgresql/postgresql-original.svg" },
        { name: "MySQL", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mysql/mysql-original.svg" },
        { name: "MongoDB", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mongodb/mongodb-original.svg" },
        { name: "ChromaDB", image: "/icons/chromadb.svg" },
        { name: "Vector Databases", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/elasticsearch/elasticsearch-original.svg" },
      ],
    },
    {
      name: "Frontend",
      icon: <Layout className="w-6 h-6" strokeWidth={1.5} />,
      skills: [
        { name: "React", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg" },
        { name: "Next.js", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nextjs/nextjs-original.svg" },
        { name: "React Native", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg" },
        { name: "Tailwind CSS", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/tailwindcss/tailwindcss-original.svg" },
      ],
    },
    {
      name: "Tools & Cloud",
      icon: <Cloud className="w-6 h-6" strokeWidth={1.5} />,
      skills: [
        { name: "Git", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/git/git-original.svg" },
        { name: "Docker", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/docker/docker-original.svg" },
        { name: "AWS", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/amazonwebservices/amazonwebservices-plain-wordmark.svg" },
        { name: "Linux", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/linux/linux-original.svg" },
        { name: "Postman", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/postman/postman-original.svg" },
        { name: "GitHub Actions", image: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/githubactions/githubactions-original.svg" },
      ],
    },
  ] as SkillCategory[],

  projects: (() => {
    const baseProjects: Project[] = [
      {
      id: "project-career-copilot",
      category: "AI & Machine Learning",
      name: "Career Copilot",
      description:
        "AI career platform for resume parsing, ATS analysis, interview practice, learning recommendations, and job matching — with authentication, database integration, file handling, deployment, and CrewAI multi-agent workflows.",
      image: "/project-image/career-copilot-project.jpg",
      liveUrl: "https://careercopilotai.vercel.app/",
      codeUrl: "https://github.com/priyansupattanaik/career-copilot",
      technologies: [
        "Python",
        "FastAPI",
        "Firebase",
        "React",
        "CrewAI",
        "LLMs",
        "Multi-Agent AI",
      ],
    },
    {
      id: "project-ux-psych-design",
      category: "Developer Tools",
      name: "UX Psych Design",
      description:
        "Psychologically-correct UI/UX design and build skill for AI coding agents — grounded in 30 cognitive and behavioral psychology laws, strict 5-phase workflow, zero-hallucination contracts, and WCAG 2.2 AA compliance.",
      image: "/project-image/ux-psych-design.jpg",
      codeUrl: "https://github.com/priyansupattanaik/ux-psych-design",
      technologies: [
        "AI Agents",
        "Agent Skills",
        "Cognitive Psychology",
        "UI/UX Design",
        "Design Systems",
        "WCAG 2.2 AA",
        "TypeScript",
      ],
    },
    {
      id: "project-vision-guard",
      category: "AI & Machine Learning",
      name: "Vision Guard AI",
      description:
        "Video RAG system for CCTV search using natural-language queries and exact timestamp retrieval — frame ingestion, deduplication, YOLO detection, tracking, embeddings, ANN retrieval, and Qwen2.5-VL multimodal verification via FastAPI.",
      image: "/project-image/visionguard-project.jpg",
      codeUrl: "https://github.com/priyansupattanaik/visionguard-VideoRAG",
      technologies: ["Python", "YOLO", "Vector DB", "Video RAG", "Gradio"],
    },
    {
      id: "project-prompt-lab",
      category: "AI & Machine Learning",
      name: "Prompt LAB",
      description:
        "IDE companion that rewrites vague instructions into precise, context-aware prompts using live IDE context — with a context → analyzer → optimizer → validator flow, local history, and NVIDIA Nemotron / local-LLM refinement.",
      image: "/project-image/promptlab-project.jpg",
      codeUrl: "https://github.com/priyansupattanaik/promptLAB",
      technologies: [
        "Python",
        "PostgreSQL",
        "SQLAlchemy",
        "Jinja2",
        "Generative AI",
        "Prompt Engineering",
        "LLM APIs",
      ],
    },
    {
      id: "project-aegis-node",
      category: "Developer Tools",
      name: "Aegis Node",
      description:
        "Windows security middleware CLI that intercepts, analyzes, and blocks malicious or hallucinated npm packages from AI coding agents — with a three-layer defense pipeline: local blocklist cache, cloud heuristic API (typosquat detection, hallucination checks), and LLM-readable error output.",
      image: "/project-image/aegisnode-project.png",
      codeUrl: "https://github.com/priyansupattanaik/aegis-node",
      liveUrl: "https://npm-aegisnode.vercel.app",
      technologies: ["TypeScript", "Node.js", "CLI", "Security", "npm"],
    },
    {
      id: "project1",
      category: "AI & Machine Learning",
      name: "AI-Powered Resume Scanner",
      description:
        "Upload a resume for an ATS score and notes on how it reads.",
      image: "/project-image/resuscanner.png",
      liveUrl: "https://resuscanner.netlify.app",
      codeUrl: "https://github.com/priyansupattanaik/resuscanner.ai",
      technologies: ["Python", "Streamlit", "NLP"],
    },
    {
      id: "project2",
      category: "AI & Machine Learning",
      name: "AI Chat Bot",
      description:
        "Chatbot built with the Gemini API.",
      image: "/project-image/auraai-project.jpeg",
      technologies: [
        "React",
        "TypeScript",
        "Tailwind CSS",
        "Google Gemini API",
      ],
    },
    {
      id: "project3",
      category: "AI & Machine Learning",
      name: "AI Tool Box",
      description:
        "A catalog of AI tools.",
      image: "/project-image/aitoolbox-project.png",
      liveUrl: "https://aitoolsbox.netlify.app/",
      codeUrl: "https://github.com/priyansupattanaik/aitoolbox",
      technologies: [
        "React",
        "Gemini API",
        "Natural Language Processing",
        "SEO Optimization",
      ],
    },
    {
      id: "project4",
      category: "Web Development",
      name: "Peer Drop",
      description: "Offline-first peer-to-peer file sharing in the browser.",
      image: "/project-image/peerdrop-project.png",
      liveUrl: "https://peer-drop.netlify.app/",
      codeUrl: "https://github.com/priyansupattanaik/peerdrop",
      technologies: ["Web RTC", "PeerJS", "Web Bluetooth API", "WebSocket"],
    },
    {
      id: "project5",
      category: "AI & Machine Learning",
      name: "Vitamin Deficiency Detection",
      description:
        "Detects vitamin deficiencies from images with machine learning.",
      image: "/project-image/vitamin-project.webp",
      technologies: ["Python", "OpenCV", "Deep Learning", "Machine Learning"],
    },
    {
      id: "project6",
      category: "Game Development",
      name: "Meteor Drift",
      description:
        "Hand-gesture game: steer a rocket and dodge meteors.",
      image: "/project-image/meteordrift-project.jpg",
      liveUrl: "https://meteordrift.netlify.app/",
      technologies: ["TypeScript", "OpenCV", "JavaScript"],
    },
    {
      id: "project7",
      category: "Game Development",
      name: "Arcade Game",
      description:
        "Browser Pong game built with HTML, CSS, and JavaScript.",
      image: "/project-image/arcade-project.jpeg",
      liveUrl: "https://thepandorabox.netlify.app/",
      technologies: ["HTML", "CSS", "JavaScript"],
    },
    {
      id: "project8",
      category: "Frontend UI (Hackathon)",
      name: "Vinyl Vibes",
      description: "Vintage-themed music player.",
      image: "/project-image/vintagevibes-project.png",
      liveUrl: "https://vintage-vibes.vercel.app/",
      technologies: ["Generative AI"],
    },
    {
      id: "project9",
      category: "Frontend UI (Hackathon)",
      name: "NeoPress",
      description: "News site with a retro print layout.",
      image: "/project-image/neopress-project.png",
      liveUrl: "https://neopress-gray.vercel.app/",
      technologies: ["Generative AI"],
    },
    {
      id: "project10",
      category: "Frontend UI (Hackathon)",
      name: "RetroTasker",
      description: "To-do list with categories and drag-to-reorder.",
      image: "/project-image/retrotasker-project.png",
      liveUrl: "https://tasker-seven-jade.vercel.app/",
      technologies: ["Generative AI"],
    },
  ];

  const showcaseProjects = (Array.isArray(showcaseProjectsRaw) ? showcaseProjectsRaw : []) as Project[];
  const merged: Project[] = [...baseProjects];
  const existingCodeUrls = new Set(
    baseProjects.map((p) => (p.codeUrl || "").toLowerCase().replace(/\/$/, "")).filter(Boolean)
  );
  const existingNames = new Set(baseProjects.map((p) => p.name.toLowerCase().trim()));

  for (const sp of showcaseProjects) {
    if (!sp || !sp.name) continue;
    const normUrl = (sp.codeUrl || "").toLowerCase().replace(/\/$/, "");
    if (normUrl && existingCodeUrls.has(normUrl)) continue;
    if (existingNames.has(sp.name.toLowerCase().trim())) continue;
    merged.push({
      id: sp.id || `showcase-${merged.length + 1}`,
      name: sp.name,
      category: sp.category || "Web Development",
      description: sp.description || "",
      image: sp.image,
      liveUrl: sp.liveUrl,
      codeUrl: sp.codeUrl,
      technologies: Array.isArray(sp.technologies) ? sp.technologies : [],
    });
  }

  return merged;
})(),

  experience: [
    {
      id: "exp-indoplus",
      title: "Full Stack Developer Intern",
      company: "Indoplus",
      location: "Bhubaneswar, India",
      duration: "Aug 2024 – Apr 2025",
      description: [
        "Built an internal HRMS for employee management, attendance tracking, salary allocation, reports, dashboards, authentication, and RBAC using React, Node.js, and SQL.",
        "Developed MyJob, a React Native recruitment app with a React/Node.js web dashboard and SQL backend for recruiters and job seekers.",
        "Added OpenAI-based chatbot and job-description parsing features to support recruitment workflows.",
        "Deployed production components on AWS.",
      ],
    },
  ] as Experience[],

  education: [
    {
      id: "edu-pgcp-ai",
      degree: "Post Graduate Certificate Program in Artificial Intelligence (PGCP-AI)",
      school: "Centre for Development of Advanced Computing (CDAC)",
      location: "Mumbai, India",
      duration: "Feb 2026 – Aug 2026",
    },
    {
      id: "edu-btech",
      degree: "B.Tech, Electronics & Telecommunication Engineering",
      school: "Trident Academy of Technology",
      location: "Bhubaneswar, Odisha",
      duration: "2021 – 2025",
    },
  ] as Education[],

  socialLinks: [
    {
      id: "linkedin",
      name: "LinkedIn",
      url: "https://linkedin.com/in/priyansupattanaik",
      icon: <Linkedin className="w-5 h-5" strokeWidth={1.5} />,
    },
    {
      id: "github",
      name: "GitHub",
      url: "https://github.com/priyansupattanaik",
      icon: <Github className="w-5 h-5" strokeWidth={1.5} />,
    },
    {
      id: "email",
      name: "Email",
      url: "mailto:priyansupattanaikwork@gmail.com",
      icon: <Mail className="w-5 h-5" strokeWidth={1.5} />,
    },
    {
      id: "medium",
      name: "Medium",
      url: "https://medium.com/@priyansupattanaik",
      icon: <Link className="w-5 h-5" strokeWidth={1.5} />,
    },
  ],

  linkedinBadge: {
    vanity: "priyansupattanaik",
    size: "medium" as const,
    theme: "auto" as const,
    showBadge: true,
  },
};

export default data;
