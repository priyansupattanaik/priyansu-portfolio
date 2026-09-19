import { useNavigate, Link } from "react-router-dom";
import { useScrollTo } from "../hooks/useScrollTo";

const NotFound = () => {
  const navigate = useNavigate();
  const scrollTo = useScrollTo();

  const goSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    if (window.location.pathname !== "/") {
      navigate(`/#${id}`);
      setTimeout(() => scrollTo(id), 100);
      return;
    }
    scrollTo(id);
  };

  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-background px-4">
      <div className="card-dark p-8 sm:p-12 text-center max-w-md shadow-2xl">
        <p className="text-[11px] font-mono uppercase tracking-[0.25em] text-primary">
          404 / Not found
        </p>
        <h1 className="text-balance mt-4 font-display text-4xl sm:text-5xl font-bold tracking-tight text-foreground">
          This page does not exist
        </h1>
        <p className="text-pretty mx-auto mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
          The link you followed is broken or the page was moved. Use the
          options below to get back to the portfolio.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link to="/" className="btn-primary min-h-11 px-6 py-2.5 text-sm">
            Return home
          </Link>
          <a
            href="#projects"
            onClick={(e) => goSection(e, "projects")}
            className="btn-ghost min-h-11 px-6 py-2.5 text-sm"
          >
            View projects
          </a>
        </div>
        <a
          href="mailto:priyansupattanaikwork@gmail.com"
          className="mt-6 inline-block text-xs text-muted-foreground underline-offset-4 hover:text-primary hover:underline transition-colors"
        >
          Contact Priyansu instead
        </a>
      </div>
    </div>
  );
};

export default NotFound;
