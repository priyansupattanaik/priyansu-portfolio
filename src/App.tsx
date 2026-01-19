import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Loader2 } from "lucide-react";
import AIChatWidget from "./components/AIChatWidget";

// -----------------------------------------------------------------------------
// OPTIMIZATION: Route-Based Code Splitting
// -----------------------------------------------------------------------------
// Instead of static imports, we use React.lazy to dynamic imports.
// This ensures that the Admin Dashboard code is NOT downloaded by
// normal visitors, reducing the initial bundle size significantly.

const Index = lazy(() => import("./pages/Index"));
const Login = lazy(() => import("./pages/Login"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const NotFound = lazy(() => import("./pages/NotFound"));
const RequireAuth = lazy(() => import("./components/RequireAuth"));

const queryClient = new QueryClient();

// A lightweight loading component to show while the chunk is downloading
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-zinc-950">
    <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        {/* Suspense handles the loading state during the dynamic fetch */}
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />

            <Route
              path="/admin"
              element={
                <RequireAuth>
                  <AdminDashboard />
                </RequireAuth>
              }
            />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>

        {/* The Chat Widget remains global */}
        <AIChatWidget />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
