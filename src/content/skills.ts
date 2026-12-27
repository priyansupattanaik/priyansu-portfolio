export const skillGroups = [
  {
    id: "ai-agents",
    title: "AI & Agents",
    tone: "card",
    items: ["Python", "LangGraph", "CrewAI", "LangChain", "RAG", "Embeddings", "Hugging Face Transformers"],
  },
  {
    id: "ml-vision",
    title: "ML & Vision",
    tone: "card",
    items: ["PyTorch", "TensorFlow", "OpenCV", "Scikit-learn", "YOLO11", "BoT-SORT", "NLP"],
  },
  {
    id: "backend-data",
    title: "Backend & Data",
    tone: "card",
    items: ["FastAPI", "Flask", "Node.js", "Java", "PostgreSQL", "MySQL", "MongoDB", "ChromaDB", "Pandas", "NumPy"],
  },
  {
    id: "frontend-cloud",
    title: "Frontend & Cloud",
    tone: "card",
    items: ["TypeScript", "React", "Next.js", "Tailwind CSS", "Docker", "AWS", "Git", "GitHub Actions", "Linux"],
  },
] as const;
