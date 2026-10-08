import Layout from "../components/Layout";
import Separator from "../components/layout/Separator";
import Profile from "../components/sections/Profile";
import Social from "../components/sections/Social";
import Overview from "../components/sections/Overview";
import About from "../components/sections/About";
import GitHubActivity from "../components/sections/GitHubActivity";
import Projects from "../components/sections/Projects";
import More from "../components/sections/More";
import Stack from "../components/sections/Stack";
import Experience from "../components/sections/Experience";
import Education from "../components/sections/Education";
import Certifications from "../components/sections/Certifications";
import Contact from "../components/sections/Contact";

const Index = () => (
  <Layout>
    <Profile />
    <Social />
    <Overview />
    <Separator />
    <About />
    <Separator />
    <GitHubActivity />
    <Separator />
    <Projects />
    <More />
    <Separator />
    <Stack />
    <Separator />
    <Experience />
    <Education />
    <Separator />
    <Certifications />
    <Separator />
    <Contact />
  </Layout>
);

export default Index;
