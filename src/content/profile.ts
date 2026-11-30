export type Profile = {
  name: string;
  given: string;
  family: string;
  title: string;
  specialty?: string;
  availability: string;
  email: string;
  domain: string;
  github: string;
  city: string;
  image: string;
};

export const profile: Profile = {
  name: "Priyansu Pattanaik",
  given: "Priyansu",
  family: "Pattanaik",
  title: "AI Engineer",
  availability: "Open to AI/ML engineer roles",
  email: "priyansupattanaikwork@gmail.com",
  domain: "priyansupattanaik.vercel.app",
  github: "https://github.com/priyansupattanaik",
  city: "Bhubaneswar",
  image: "/priyansu.webp",
};
