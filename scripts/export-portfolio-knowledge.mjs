import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const source = readFileSync(path.join(root, "src/data/data.tsx"), "utf8");

const grab = (block, key) => {
  const match = block.match(new RegExp(`${key}:\\s*(?:\\n\\s*)?"([^"]*)"`));
  return match ? match[1] : "";
};

const personalStart = source.indexOf("personalInfo:");
const personalEnd = source.indexOf("sectionTitles:", personalStart);
const personalBlock = source.slice(personalStart, personalEnd);

const sliceBetween = (startMarker, endMarker) => {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start + startMarker.length);
  if (start < 0 || end < 0) return "";
  return source.slice(start, end);
};

const objectsIn = (region) =>
  region
    .split(/\n\s*\{\n/)
    .slice(1)
    .map((chunk) => chunk.split("\n    },")[0]);

const experienceRegion = sliceBetween("experience: [", "education: [");
const educationRegion = sliceBetween("education: [", "socialLinks: [");
const projectRegion = sliceBetween("const baseProjects: Project[] = [", "];");
const skillRegion = sliceBetween("\n  skills: [", "\n  projects:");

const projects = objectsIn(projectRegion)
  .map((block) => ({
    name: grab(block, "name"),
    category: grab(block, "category"),
    description: grab(block, "description"),
    liveUrl: grab(block, "liveUrl"),
    codeUrl: grab(block, "codeUrl"),
  }))
  .filter((project) => project.name);

const experience = objectsIn(experienceRegion)
  .map((block) => {
    const listed = block.match(/description:\s*\[([\s\S]*?)\]/);
    const details = listed ? [...listed[1].matchAll(/"([^"]+)"/g)].map((match) => match[1]) : [];
    return {
      title: grab(block, "title"),
      company: grab(block, "company"),
      location: grab(block, "location"),
      duration: grab(block, "duration"),
      details,
    };
  })
  .filter((item) => item.title);

const education = objectsIn(educationRegion)
  .map((block) => ({
    degree: grab(block, "degree"),
    school: grab(block, "school"),
    location: grab(block, "location"),
    duration: grab(block, "duration"),
  }))
  .filter((item) => item.degree);

const skills = [...skillRegion.matchAll(/\{\s*name:\s*"([^"]+)"/g)].map((match) => match[1]);

const knowledge = {
  name: grab(personalBlock, "name"),
  title: grab(personalBlock, "title"),
  description: grab(personalBlock, "description"),
  email: grab(personalBlock, "email"),
  resumeUrl: grab(personalBlock, "resumeUrl"),
  links: {
    linkedin: "https://linkedin.com/in/priyansupattanaik",
    github: "https://github.com/priyansupattanaik",
    medium: "https://medium.com/@priyansupattanaik",
  },
  projects,
  experience,
  education,
  skills,
};

if (!knowledge.name || projects.length < 5 || experience.length < 1) {
  console.error("Refusing to write incomplete portfolio knowledge", {
    name: knowledge.name,
    projects: projects.length,
    experience: experience.length,
  });
  process.exit(1);
}

const chatDir = path.join(root, "netlify/functions/chat");
const json = `${JSON.stringify(knowledge, null, 2)}\n`;
writeFileSync(path.join(chatDir, "portfolio-knowledge.json"), json);
writeFileSync(
  path.join(chatDir, "portfolio-knowledge.js"),
  `const portfolioKnowledge = ${JSON.stringify(knowledge)};\nexport default portfolioKnowledge;\n`,
);
console.log(`Wrote ${projects.length} projects, ${skills.length} skills, ${experience.length} roles.`);
