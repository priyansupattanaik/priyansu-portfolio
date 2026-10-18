import { profileAssets } from '@/config/assets';
import type { ProjectItem } from '@/types/content';

export const projects = [
  {
    name: 'Career Copilot',
    status: 'Live',
    subtitle: 'AI & Machine Learning',
    logo: {
      light: profileAssets.careerCopilotLight,
      dark: profileAssets.careerCopilotDark,
    },
    description: [
      'AI career platform for resume parsing, ATS analysis, interview practice, learning recommendations, and job matching — with authentication, database integration, file handling, deployment, and CrewAI multi-agent workflows.',
    ],
    tech: ['Python', 'FastAPI', 'Firebase', 'React', 'CrewAI', 'LLMs', 'Multi-Agent AI'],
    links: {
      live: 'https://careercopilotai.vercel.app/',
      github: 'https://github.com/priyansupattanaik/career-copilot',
    },
  },
  {
    name: 'Vision Guard AI',
    subtitle: 'AI & Machine Learning',
    logo: {
      light: profileAssets.visionGuardLight,
      dark: profileAssets.visionGuardDark,
    },
    description: [
      'Video RAG system for CCTV search using natural-language queries and exact timestamp retrieval — frame ingestion, deduplication, YOLO detection, tracking, embeddings, ANN retrieval, and Qwen2.5-VL multimodal verification via FastAPI.',
    ],
    tech: ['Python', 'YOLO', 'Vector DB', 'Video RAG', 'Gradio', 'Qwen2.5-VL', 'FastAPI'],
    links: {
      github: 'https://github.com/priyansupattanaik/visionguard-VideoRAG',
    },
  },
  {
    name: 'Prompt LAB',
    subtitle: 'AI & Machine Learning',
    logo: {
      light: profileAssets.promptLabLight,
      dark: profileAssets.promptLabDark,
    },
    description: [
      'IDE companion that rewrites vague instructions into precise, context-aware prompts using live IDE context — with a context → analyzer → optimizer → validator flow, local history, and NVIDIA Nemotron / local-LLM refinement.',
    ],
    tech: [
      'Python',
      'PostgreSQL',
      'SQLAlchemy',
      'Jinja2',
      'Generative AI',
      'Prompt Engineering',
      'LLM APIs',
      'NVIDIA Nemotron',
    ],
    links: {},
  },
] as const satisfies readonly ProjectItem[];
