import type { SkillGroup } from '@/types/content';

export const skills = [
  {
    label: 'Languages',
    items: ['Python', 'JavaScript', 'TypeScript', 'Java'],
  },
  {
    label: 'AI & GenAI',
    items: [
      'LLMs',
      'RAG',
      'Embeddings',
      'LangChain',
      'LangGraph',
      'CrewAI',
      'AI Agents',
      'Multi-Agent Systems',
      'Hugging Face Transformers',
      'Prompt Engineering',
    ],
  },
  {
    label: 'ML & Computer Vision',
    items: [
      'Machine Learning',
      'Deep Learning',
      'NLP',
      'Computer Vision',
      'PyTorch',
      'TensorFlow',
      'OpenCV',
      'Scikit-learn',
    ],
  },
  {
    label: 'Data',
    items: ['SQL', 'PySpark', 'Pandas', 'NumPy', 'EDA', 'Feature Engineering'],
  },
  {
    label: 'Backend',
    items: ['FastAPI', 'Flask', 'Node.js', 'REST APIs'],
  },
  {
    label: 'Databases',
    items: ['PostgreSQL', 'MySQL', 'MongoDB', 'ChromaDB', 'Vector Databases'],
  },
  {
    label: 'Frontend',
    items: ['React', 'Next.js', 'React Native', 'Tailwind CSS'],
  },
  {
    label: 'Tools & Cloud',
    items: ['Git', 'Docker', 'AWS', 'Linux', 'Postman', 'GitHub Actions'],
  },
] as const satisfies readonly SkillGroup[];
