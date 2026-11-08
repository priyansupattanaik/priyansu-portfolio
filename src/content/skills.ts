export const skillGroups = [
  { id: "01", title: "Languages", tone: "cobalt", items: ["Python", "JavaScript", "TypeScript", "Java"] },
  {
    id: "02",
    title: "AI & GenAI",
    tone: "ice",
    items: ["LLMs", "RAG", "Embeddings", "LangChain", "LangGraph", "CrewAI", "AI Agents", "Multi-Agent Systems", "Hugging Face Transformers", "Prompt Engineering"],
  },
  {
    id: "03",
    title: "ML & Computer Vision",
    tone: "mint",
    items: ["Machine Learning", "Deep Learning", "NLP", "Computer Vision", "PyTorch", "TensorFlow", "OpenCV", "Scikit-learn"],
  },
  { id: "04", title: "Data", tone: "lilac", items: ["SQL", "PySpark", "Pandas", "NumPy", "EDA", "Feature Engineering"] },
  { id: "05", title: "Backend", tone: "cobalt", items: ["FastAPI", "Flask", "Node.js", "REST APIs"] },
  { id: "06", title: "Databases", tone: "ice", items: ["PostgreSQL", "MySQL", "MongoDB", "ChromaDB", "Vector Databases"] },
  { id: "07", title: "Frontend", tone: "mint", items: ["React", "Next.js", "React Native", "Tailwind CSS"] },
  { id: "08", title: "Tools & Cloud", tone: "lilac", items: ["Git", "Docker", "AWS", "Linux", "Postman", "GitHub Actions"] },
] as const;
