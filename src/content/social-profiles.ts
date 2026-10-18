import type { SocialProfiles } from '@/types/content';

/**
 * Hover-card data for the Connect panel, copied 1:1 from the live public profiles.
 * Retrieved 18 Oct 2026 (IST). Counts are snapshots: re-check the sources before editing.
 *
 * - GitHub: api.github.com/users/priyansupattanaik + public profile page (pinned repos).
 * - X: X API v2 users/by/username/priyansupattana.
 * - LinkedIn: public post page (name, photo, banner, follower count). The headline comes from
 *   the public search index because the profile itself is behind LinkedIn's login wall.
 * - Medium: public profile page + RSS feed (medium.com/feed/@priyansupattanaik).
 * - Wellfound: public profile page (name, headline, photo). Everything else needs a login.
 */
export const socialProfiles = {
  github: {
    name: 'Priyansu P',
    handle: 'priyansupattanaik',
    avatar: '/social/github-avatar.jpg',
    bio: 'Powered By AI!',
    website: 'priyansupattanaik.vercel.app',
    stats: [
      { value: 68, label: 'repositories' },
      { value: 14, label: 'followers' },
      { value: 12, label: 'following' },
    ],
    pinned: [{ name: 'career-copilot', language: 'TypeScript', forks: 3 }],
  },
  x: {
    name: 'Priyansu Pattanaik',
    handle: 'priyansupattana',
    avatar: '/social/x-avatar.jpg',
    banner: '/social/x-profile-banner.jpg',
    bio: 'Hiding under the shadows',
    joined: 'Joined February 2024',
    stats: [
      { value: 96, label: 'Following' },
      { value: 7, label: 'Followers' },
    ],
  },
  linkedin: {
    name: 'Priyansu Pattanaik',
    handle: 'priyansupattanaik',
    avatar: '/social/linkedin-avatar.jpg',
    banner: '/social/linkedin-banner.jpg',
    headline: 'Building AI Products | LLMs · Agents · Gen AI · RAG | Open to GenAI / Full Stack Role',
    stats: [{ value: 685, label: 'followers' }],
  },
  medium: {
    name: 'Priyansu',
    handle: 'priyansupattanaik',
    avatar: '/social/medium-avatar.jpg',
    bio: '"Exploring science, tech, AI, and psychology. Unraveling the universe and human behavior. Join me! 🌍🧠🔬 #Science #Tech #AI #Psychology"',
    stats: [{ value: 18, label: 'followers' }],
    latestStory: {
      title: 'Unveiling the Magic of Natural Language Processing (NLP) in Conversational AI',
      date: 'Nov 16, 2023',
    },
  },
  wellfound: {
    name: 'Priyansu Pattanaik',
    handle: 'priyansupattanaik',
    avatar: '/social/wellfound-avatar.jpg',
    headline: 'AI/ML Engineer | GenAI, RAG, Multi-Agent Systems',
  },
} as const satisfies SocialProfiles;
