import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center glass-gradient-bg px-4">
      <div className="glass-card p-12 text-center max-w-md">
        <h1 className="text-6xl font-display font-bold mb-4 text-foreground">404</h1>
        <p className="text-lg text-glass-secondary mb-8">Oops! Page not found</p>
        <a href="/" className="glass-btn-primary px-8 py-3">
          Return to Home
        </a>
      </div>
    </div>
  );
};

export default NotFound;