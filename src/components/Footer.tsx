import { usePortfolio } from "../hooks/usePortfolio";

const Footer = () => {
  const { data } = usePortfolio();
  if (!data) return null;

  return (
    <footer className="py-12 px-6 border-t border-white/10 bg-background relative z-10">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="text-center md:text-left">
          <span className="text-xl font-bold tracking-tight text-foreground">
            {data.personalInfo.name}
          </span>
        </div>
        <div className="flex gap-6">
          {data.socialLinks.map((link) => (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors p-2 hover:bg-secondary rounded-full"
              aria-label={link.name}
            >
              {link.icon}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
