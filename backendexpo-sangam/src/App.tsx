import { Navigate } from "react-router-dom";
import { useAuthStore } from "@/store/useAuthStore";
import { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useCommandStore } from "@/store/useCommandStore";

// Public pages
import PublicLayout from "@/components/PublicLayout";
import HomePage from "@/pages/HomePage";
import AboutPage from "@/pages/AboutPage";
import HowItWorksPage from "@/pages/HowItWorksPage";
import UseCasesPage from "@/pages/UseCasesPage";
import LoginPage from "@/pages/LoginPage";

// Dashboard pages
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import DashboardOverview from "@/pages/dashboard/DashboardOverview";
import AlertsPage from "@/pages/dashboard/AlertsPage";
import AssetsPage from "@/pages/dashboard/AssetsPage"; // Corrected import
import AssetForensicPage from "@/pages/dashboard/AssetForensicPage";
import OperationsMapPage from "@/pages/dashboard/OperationsMapPage";
import SettingsPage from "@/pages/dashboard/SettingsPage";

import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

function App() {
  const loadFromBackend = useCommandStore((s) => s.loadFromBackend);

  useEffect(() => {
    loadFromBackend();
  }, [loadFromBackend]);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="/use-cases" element={<UseCasesPage />} />
            </Route>

            {/* Login */}
            <Route path="/login" element={<LoginPage />} />

            {/* Dashboard */}
            <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
              <Route index element={<DashboardOverview />} />
              <Route path="alerts" element={<AlertsPage />} />
              <Route path="assets" element={<AssetsPage />} /> {/* Fixed here */}
              <Route path="assets/:assetId" element={<AssetForensicPage />} />
              <Route path="assets/:assetId/forensic" element={<AssetForensicPage />} />
              <Route path="operations" element={<OperationsMapPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route> 

            {/* Catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
