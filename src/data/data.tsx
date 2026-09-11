import React from "react";
import {
  Blocks,
  Clapperboard,
  Layers,
  Link,
  Linkedin,
  Mail,
  Palette,
} from "lucide-react";

export type SectionType = {
  id: string;
  title: string;
  subtitle?: string;
};

export type SkillCategory = {
  name: string;
  icon: React.ReactNode;
  skills: Skill[];
};

export type Skill = {
  name: string;
  image: string;
};

export type Project = {
  id: string;
  name: string;
  description: string;
  image: string;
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

export type Certification = {
  id: string;
  title: string;
  issuer: string;
  date: string;
  verificationUrl: string;
  image?: string;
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
      "I’m Priyansu Pattanaik, an AI Engineer building LLM-powered products, Generative AI experiences, and high-performance web interfaces.",
    resumeUrl: "/resume/Priyansu.pdf",
    profileImage: "/profile-image/me.JPG",
    email: "priyansupattanaikwork@gmail.com",
    sectionTitles: {
      projects: "PROJECTS",
      experience: "EXPERIENCE",
      skills: "SKILLS",
      certifications: "CERTIFICATIONS",
      contact: "CONTACT",
    },
  },

  sections: [
    { id: "home", title: "Home" },
    { id: "about", title: "About Me" },
    { id: "skills", title: "Skills" },
    { id: "projects", title: "Projects" },
    { id: "experience", title: "Experience" },
    { id: "certifications", title: "Certifications" },
  ],

  certifications: [
    {
      id: "cert-004",
      title: "PreCAT - Preparatory Course For CDAC Entrance",
      issuer: "SunBeam Infotech Pvt. Ltd.",
      date: "2026-01-08",
      verificationUrl:
        "https://certificate.sunbeamapps.org/validate-certificate?b=OC-20-LAPTOP&s=69109c6b1400811c5b7a6d5d",
    },
    {
      id: "cert-011",
      title: "The Complete Full-Stack Web Development Bootcamp",
      issuer: "Udemy",
      date: "2025-09-26",
      verificationUrl: "https://ude.my/UC-505e4d4772a9-4a7f-8a6f-c757efebatc7",
    },
    {
      id: "cert-010",
      title: "Full Stack Developer Internship",
      issuer: "Indoplus Pvt. Ltd.",
      date: "2025-04-02",
      verificationUrl: "",
    },
    {
      id: "cert-001",
      title: "AICTE OIB-SIP Internship in Python Programming",
      issuer: "Oasis Infobyte",
      date: "2024-06-05",
      verificationUrl: "",
    },
    {
      id: "cert-005",
      title: "AI Productivity Hacks to Reimagine Your Workday and Career (PMI)",
      issuer: "LinkedIn Learning",
      date: "2024-06-18",
      verificationUrl: "",
    },
    {
      id: "cert-006",
      title:
        "AI Productivity Hacks to Reimagine Your Workday and Career (SHRM)",
      issuer: "LinkedIn Learning",
      date: "2024-06-18",
      verificationUrl: "",
    },
    {
      id: "cert-007",
      title:
        "AI Productivity Hacks to Reimagine Your Workday and Career (HRCI)",
      issuer: "LinkedIn Learning",
      date: "2024-06-18",
      verificationUrl: "",
    },
    {
      id: "cert-012",
      title:
        "Generative AI Skills for Creative Content: Opportunities, Issues, and Ethics",
      issuer: "LinkedIn Learning",
      date: "2024-06-18",
      verificationUrl: "",
    },
    {
      id: "cert-016",
      title: "Introduction to Prompt Engineering for Generative AI",
      issuer: "LinkedIn Learning",
      date: "2024-06-18",
      verificationUrl:
        "https://www.linkedin.com/learning/certificates/b200d9c03224cc567fd9a78a6ba0e8b93b86797eb748f9b6da96cf7057d3c296?trk=share_certificate",
    },
    {
      id: "cert-013",
      title: "Introduction to Artificial Intelligence",
      issuer: "LinkedIn Learning",
      date: "2024-05-27",
      verificationUrl:
        "https://www.linkedin.com/learning/certificates/bf3439734d5edbeb764f2d704efc915d0d95f762f2aa70108779235e45fe3c44?trk=share_certificate",
    },
    {
      id: "cert-014",
      title: "Introduction to Artificial Intelligence (NASBA)",
      issuer: "LinkedIn Learning",
      date: "2024-05-27",
      verificationUrl: "",
    },
    {
      id: "cert-015",
      title: "Introduction to Generative AI",
      issuer: "Google Cloud (via Coursera)",
      date: "2024-04-20",
      verificationUrl: "https://coursera.org/verify/F7129BV6YL5S",
    },
    {
      id: "cert-019",
      title: "Web Development Training",
      issuer: "Acmegrade",
      date: "2024-04-12",
      verificationUrl: "",
    },
    {
      id: "cert-009",
      title: "Data Science Foundations",
      issuer: "Great Learning Academy",
      date: "2024-12-31",
      verificationUrl: "",
    },
    {
      id: "cert-008",
      title: "Data Analytics and Visualization Job Simulation",
      issuer: "Accenture (via Forage)",
      date: "2023-10-29",
      verificationUrl: "",
    },
    {
      id: "cert-017",
      title: "On-Premise Sales Job Simulation",
      issuer: "Red Bull (via Forage)",
      date: "2023-10-29",
      verificationUrl: "",
    },
    {
      id: "cert-002",
      title: "Android Industry Oriented Training",
      issuer: "Trident Academy of Technology",
      date: "2023-09-30",
      verificationUrl: "",
    },
    {
      id: "cert-018",
      title: "Seminar on Emerging Technologies",
      issuer: "Trident Academy of Technology",
      date: "2023-01-12",
      verificationUrl: "",
    },
    {
      id: "cert-003",
      title: "Certificate of Appreciation - Trithon Triplets",
      issuer: "Trident Academy of Technology",
      date: "2023-12-31",
      verificationUrl: "",
    },
  ] as Certification[],

  skills: [
    {
      name: "Web Development",
      icon: <Layers className="w-6 h-6" strokeWidth={1.5} />,
      skills: [
        {
          name: "C",
          image: "https://img.icons8.com/color/48/c-programming.png",
        },
        {
          name: "C++",
          image: "https://img.icons8.com/color/48/c-plus-plus-logo.png",
        },
        {
          name: "HTML",
          image:
            "https://img.icons8.com/?size=100&id=v8RpPQUwv0N8&format=png&color=000000",
        },
        {
          name: "CSS",
          image:
            "https://img.icons8.com/?size=100&id=21278&format=png&color=000000",
        },
        {
          name: "JavaScript",
          image:
            "https://img.icons8.com/?size=100&id=108784&format=png&color=000000",
        },
        {
          name: "TypeScript",
          image:
            "https://img.icons8.com/?size=100&id=uJM6fQYqDaZK&format=png&color=000000",
        },
        {
          name: "React",
          image:
            "https://img.icons8.com/?size=100&id=bzf0DqjXFHIW&format=png&color=000000",
        },
        {
          name: "React Native",
          image:
            "https://img.icons8.com/?size=100&id=bzf0DqjXFHIW&format=png&color=000000",
        },
        {
          name: "Next.js",
          image:
            "https://img.icons8.com/?size=100&id=yUdJlcKanVbh&format=png&color=000000",
        },
        {
          name: "Tailwind CSS",
          image:
            "https://img.icons8.com/?size=100&id=4PiNHtUJVbLs&format=png&color=000000",
        },
        {
          name: "Node.js",
          image:
            "https://img.icons8.com/?size=100&id=54087&format=png&color=000000",
        },
        {
          name: "Express.js",
          image:
            "https://img.icons8.com/?size=100&id=9Gfx4Dfxl0JK&format=png&color=000000",
        },
      ],
    },
    {
      name: "Database",
      icon: <Blocks className="w-6 h-6" strokeWidth={1.5} />,
      skills: [
        {
          name: "MySQL",
          image:
            "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg",
        },
        {
          name: "PostgreSQL",
          image:
            "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg",
        },
        {
          name: "MongoDB",
          image:
            "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg",
        },
        {
          name: "Firebase",
          image:
            "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/firebase/firebase-plain.svg",
        },
      ],
    },
    {
      name: "Video Editing",
      icon: <Clapperboard className="w-6 h-6" strokeWidth={1.5} />,
      skills: [
        {
          name: "Adobe Premiere Pro",
          image:
            "https://img.icons8.com/?size=100&id=e57Y1CnsOasB&format=png&color=000000",
        },
        {
          name: "After Effects",
          image:
            "https://img.icons8.com/?size=100&id=108781&format=png&color=000000",
        },
      ],
    },
    {
      name: "Graphics Design",
      icon: <Palette className="w-6 h-6" strokeWidth={1.5} />,
      skills: [
        {
          name: "Photoshop",
          image:
            "https://img.icons8.com/?size=100&id=13677&format=png&color=000000",
        },
        {
          name: "Figma",
          image:
            "https://img.icons8.com/?size=100&id=zfHRZ6i1Wg0U&format=png&color=000000",
        },
        {
          name: "Canva",
          image:
            "https://img.icons8.com/?size=100&id=iWw83PVcBpLw&format=png&color=000000",
        },
      ],
    },
  ],

  projects: [
    {
      id: "project1",
      category: "AI & Machine Learning",
      name: "AI-Powered Resume Scanner",
      description:
        "Upload your resume to ResuScanner for a quick ATS score. Get insights on how well your resume stacks up and tips to make it shine, helping you stand out to recruiters.",
      image: "/project-image/resuscanner.png",
      liveUrl: "https://resuscanner.netlify.app",
      technologies: ["Python", "Streamlit", "NLP"],
    },
    {
      id: "project2",
      category: "AI & Machine Learning",
      name: "AI Chat Bot",
      description:
        "Aura AI is a smart and friendly chatbot built with the Gemini API.",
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
        "Discover and explore the most powerful AI tools to enhance your workflow.",
      image: "/project-image/aitoolbox-project.png",
      liveUrl: "https://aitoolsbox.netlify.app/",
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
      description: "A futuristic, offline-first P2P file-sharing web app.",
      image: "/project-image/peerdrop-project.png",
      liveUrl: "https://peer-drop.netlify.app/",
      technologies: ["Web RTC", "PeerJS", "Web Bluetooth API", "WebSocket"],
    },
    {
      id: "project5",
      category: "AI & Machine Learning",
      name: "Vitamin Deficiency Detection",
      description:
        "Engineered a system to detect vitamin deficiencies using ML and image processing.",
      image: "/project-image/vitamin-project.webp",
      technologies: ["Python", "OpenCV", "Deep Learning", "Machine Learning"],
    },
    {
      id: "project6",
      category: "Game Development",
      name: "Meteor Drift",
      description:
        "Control a rocket with hand gestures to dodge meteors and navigate space. Experience intuitive, immersive gameplay and stunning visuals in this thrilling space adventure.",
      image: "/project-image/meteordrift-project.jpg",
      liveUrl: "https://meteordrift.netlify.app/",
      technologies: ["TypeScript", "OpenCV", "JavaScript"],
    },
    {
      id: "project7",
      category: "Game Development",
      name: "Arcade Game",
      description:
        "Dive into a fun, retro gaming experience with our Pong game, built using HTML, CSS, and JavaScript. It’s a simple yet addictive way to relive the classic arcade action right in your browser.",
      image: "/project-image/arcade-project.jpeg",
      liveUrl: "https://thepandorabox.netlify.app/",
      technologies: ["HTML", "CSS", "JavaScript"],
    },
    {
      id: "project8",
      category: "Frontend UI (Hackathon)",
      name: "🎶 Vinyl Vibes - A Retro Music Player",
      description:
        "A vintage-themed interactive music player that fuses nostalgic vinyl vibes with modern functionality and smooth UX",
      image: "/project-image/vintagevibes-project.png",
      liveUrl: "https://vintage-vibes.vercel.app/",
      technologies: ["Generative AI"],
    },
    {
      id: "project9",
      category: "Frontend UI (Hackathon)",
      name: "🗞️ NeoPress – A Retro-Themed News Website",
      description:
        "NeoPress is a vintage-inspired, fully functional digital news platform designed with retro editorial flair. It features immersive UI/UX inspired by classic print newspapers and magazines. From textures to typography, every interaction and detail evokes nostalgia while delivering modern functionality.",
      image: "/project-image/neopress-project.png",
      liveUrl: "https://neopress-gray.vercel.app/",
      technologies: ["Generative AI"],
    },
    {
      id: "project10",
      category: "Frontend UI (Hackathon)",
      name: "🎮 RetroTasker — A Retro-Themed To-Do App",
      description:
        "Welcome to RetroTasker, a stylish and functional to-do list app . Inspired by the aesthetics of 1980s personal computing, this app blends nostalgic design with modern features like category grouping and drag-to-reorder tasks.",
      image: "/project-image/retrotasker-project.png",
      liveUrl: "https://tasker-seven-jade.vercel.app/",
      technologies: ["Generative AI"],
    },
  ],

  experience: [
    {
      id: "exp1",
      title: "Business Development Associate",
      company: "LaunchED Global",
      location: "Karnataka, India",
      duration: "June/2025 - August/2025",
      description: [
        "Drove business growth through client acquisition, market research, and strategic partnerships, supporting revenue generation and brand visibility.",
        "Identified and developed new business opportunities, expanding client base in target markets.",
        "Maintained client relationships and supported negotiation and deal closures",
      ],
      website: "https://launchedglobal.in/",
    },
    {
      id: "exp2",
      title: "Full Stack Developer Intern",
      company: "Indoplus",
      location: "Odisha, India",
      duration: "August/2024 - April/2025",
      description: [
        "Developed full-stack applications using the MERN stack and optimized mobile apps with React Native for high performance.",
        "Built and deployed SiwaConnect (event management app) and an HRMS with admin panels and SQL backends",
        "Designed RESTful APIs for improved response times and collaborated with teams to meet project deadlines.",
        "Conducted testing and debugging to ensure application reliability.",
        "Contributed to the development of My Job, a job-finding application, enhancing its functionality and user experience.",
      ],
      logo: "https://www.indoplus.net/_next/static/media/IP-Logo-Hori.86db063b.86db063b.png",
      website: "https://www.indoplus.net/",
    },
  ],

  socialLinks: [
    {
      id: "linkedin",
      name: "LinkedIn",
      url: "https://linkedin.com/in/priyansupattanaik",
      icon: <Linkedin className="w-5 h-5" strokeWidth={1.5} />,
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
