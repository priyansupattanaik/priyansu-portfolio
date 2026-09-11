import { lazy, Suspense, useEffect } from "react";
import { Routes, Route, BrowserRouter, useLocation } from "react-router-dom";
import { Toaster } from "./components/ui/sonner";
import { TooltipProvider } from "./components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AIProvider } from "./context/AIContext";
import Loader from "./components/ui/Loader";

const Index = lazy(() => import("./pages/Index"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 30,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <Loader />
  </div>
);

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    // Don't scroll-restore on the CMS handoff route.
    if (pathname.startsWith("/admin")) return;
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

// /admin is a static Decap CMS document (public/admin/index.html), not a SPA view.
// The catch-all "*" below would otherwise render the 404 page for /admin in dev
// and (without _redirects exceptions) in prod. Full-page handoff bypasses the router.
// The location hash is preserved so Netlify Identity invite/recovery tokens
// (/#invite_token=...) survive the handoff to the admin page that consumes them.
const AdminHandoff = () => {
  useEffect(() => {
    window.location.replace(`/admin/index.html${window.location.hash || ""}`);
  }, []);
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <p className="text-sm text-muted-foreground">Opening content manager…</p>
    </div>
  );
};

const AppRoutes = () => (
  <>
    <ScrollToTop />
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/admin/*" element={<AdminHandoff />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  </>
);

const AppContent = () => <AppRoutes />;

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AIProvider>
        <Toaster />
        <BrowserRouter
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <AppContent />
        </BrowserRouter>
      </AIProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
