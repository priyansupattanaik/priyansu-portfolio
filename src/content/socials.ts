type Stat = { value: string; label: string };

type SocialCard = {
  style: "banner" | "header";
  name: string;
  handle?: string;
  headerHandle?: string;
  headerLabel?: string;
  avatar?: string;
  avatarAlt?: string;
  cover?: string;
  bannerAlt?: string;
  detail?: string;
  bio?: string;
  joined?: string;
  linkLine?: string;
  stats?: Stat[];
  pinned?: { repo: string; badge: string; language: string; forks: string };
  story?: { date: string; title: string };
  storyLabel?: string;
  footer: string;
};

export type Social = {
  id: "linkedin" | "github" | "x" | "wellfound" | "medium" | "email";
  name: string;
  href: string | null;
  mark: "linkedin" | "github" | "x" | "wellfound" | "medium" | "mail";
  card: SocialCard | null;
};

export const socials: Social[] = [
  {
    id: "linkedin",
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/priyansupattanaik/",
    mark: "linkedin",
    card: {
      style: "banner",
      name: "Priyansu Pattanaik",
      handle: "in/priyansupattanaik",
      avatar: "/socials/linkedin-avatar.jpg",
      avatarAlt: "Priyansu Pattanaik, LinkedIn avatar",
      cover: "/socials/linkedin-cover.jpg",
      bannerAlt: "Priyansu Pattanaik, LinkedIn profile banner",
      footer: "Open LinkedIn profile",
    },
  },
  {
    id: "github",
    name: "GitHub",
    href: "https://github.com/priyansupattanaik",
    mark: "github",
    card: {
      style: "header",
      name: "Priyansu P",
      handle: "priyansupattanaik",
      headerHandle: "priyansupattanaik",
      headerLabel: "GitHub",
      avatar: "/socials/github-avatar.png",
      avatarAlt: "Priyansu P, GitHub avatar",
      bio: "Powered By AI!",
      linkLine: "priyansupattanaik.vercel.app",
      stats: [
        { value: "68", label: "repositories" },
        { value: "12", label: "followers" },
        { value: "12", label: "following" },
      ],
      pinned: { repo: "career-copilot", badge: "Public", language: "TypeScript", forks: "3" },
      footer: "Open GitHub profile",
    },
  },
  {
    id: "x",
    name: "X (Twitter)",
    href: "https://x.com/priyansupattana",
    mark: "x",
    card: {
      style: "banner",
      name: "Priyansu Pattanaik",
      handle: "@priyansupattana",
      avatar: "/socials/x-avatar.jpg",
      avatarAlt: "Priyansu Pattanaik, X avatar",
      cover: "/socials/x-cover.jpg",
      bannerAlt: "Priyansu Pattanaik, X profile banner",
      bio: "Hiding under the shadows",
      joined: "Joined February 2024",
      stats: [
        { value: "97", label: "Following" },
        { value: "8", label: "Followers" },
      ],
      footer: "Open X profile",
    },
  },
  {
    id: "wellfound",
    name: "Wellfound",
    href: "https://wellfound.com/u/priyansupattanaik",
    mark: "wellfound",
    card: {
      style: "header",
      name: "Priyansu Pattanaik",
      handle: "priyansupattanaik",
      headerHandle: "priyansupattanaik",
      headerLabel: "Wellfound",
      avatar: "/socials/wellfound-avatar.jpg",
      avatarAlt: "Priyansu Pattanaik, Wellfound avatar",
      bio: "AI/ML Engineer | GenAI, RAG, Multi-Agent Systems",
      footer: "Open Wellfound profile",
    },
  },
  {
    id: "medium",
    name: "Medium",
    href: "https://medium.com/@priyansupattanaik",
    mark: "medium",
    card: {
      style: "header",
      name: "Priyansu",
      handle: "@priyansupattanaik",
      headerHandle: "@priyansupattanaik",
      headerLabel: "Medium",
      avatar: "/socials/medium-avatar.jpg",
      avatarAlt: "Priyansu, Medium avatar",
      bio: "\"Exploring science, tech, AI, and psychology. Unraveling the universe and human behavior. Join me! 🌍🧠🔬 #Science #Tech #AI #Psychology\"",
      stats: [
        { value: "18", label: "followers" },
        { value: "1", label: "following" },
        { value: "46", label: "stories" },
      ],
      storyLabel: "LATEST STORY",
      story: {
        date: "Nov 16, 2023",
        title: "Unveiling the Magic of Natural Language Processing (NLP) in Conversational AI",
      },
      footer: "Open Medium profile",
    },
  },
  {
    id: "email",
    name: "Email",
    href: "mailto:priyansupattanaikwork@gmail.com",
    mark: "mail",
    card: {
      style: "header",
      name: "Priyansu Pattanaik",
      handle: "priyansupattanaikwork@gmail.com",
      headerHandle: "priyansupattanaikwork@gmail.com",
      headerLabel: "Email",
      avatar: "/priyansu.webp",
      avatarAlt: "Priyansu Pattanaik, Email contact",
      bio: "AI Engineer. Open to AI/ML engineer roles.",
      linkLine: "priyansupattanaik.vercel.app",
      footer: "Send email",
    },
  },
];
