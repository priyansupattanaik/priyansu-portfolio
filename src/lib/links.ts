const ALLOWED = new Set<string>([
  "https://github.com/priyansupattanaik",
  "https://github.com/priyansupattanaik/visionguard-VideoRAG",
  "https://github.com/priyansupattanaik/career-copilot",
  "https://github.com/priyansupattanaik/QuickDesk",
  "https://github.com/priyansupattanaik/promptLAB",
  "https://github.com/priyansupattanaik/aegis-node",
  "https://github.com/priyansupattanaik/resuscanner.ai",
  "https://github.com/priyansupattanaik/peerdrop",
  "https://careercopilotai.vercel.app/",
  "https://npm-aegisnode.vercel.app",
  "https://resuscanner.netlify.app",
  "https://peer-drop.netlify.app/",
  "https://meteordrift.netlify.app/",
  "https://coursera.org/verify/F7L29BV6YLSS",
  "https://www.linkedin.com/learning/certificates/b200d9c03224cc567fd9a78a6ba0e8b93b86797eb748f9b6da96cf7057d3c296?trk=share_certificate",
  "https://www.linkedin.com/learning/certificates/bf3439734d5edbeb764f2d704efc915d0d95f762f2aa70108779235e45fe3c44?trk=share_certificate",
  "https://www.linkedin.com/learning/certificates/c6e34a8a8b78f06e9910cc1fad85614ea2c10ee83a0610a471920527e1d98dab?trk=share_certificate",
  "/architecture/vision-guard.dataflow.html",
  "/architecture/career-copilot.dataflow.html",
  "/architecture/prompt-lab.dataflow.html",
  "/architecture/aegis-node.dataflow.html",
  "/resume/Priyansu.pdf",
]);

export function allowedHref(href: string | null | undefined): string | null {
  if (!href) return null;
  if (href.startsWith("mailto:")) return href;
  return ALLOWED.has(href) ? href : null;
}
