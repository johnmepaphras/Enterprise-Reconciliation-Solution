import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/hooks/use-auth";
import { ThemeProvider } from "@/hooks/use-theme";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Reconciliations from "./pages/Reconciliations";
import ReconciliationDetail from "./pages/ReconciliationDetail";
import NewReconciliationJob from "./pages/NewReconciliationJob";
import Templates from "./pages/Templates";
import NewTemplate from "./pages/NewTemplate";
import EditTemplate from "./pages/EditTemplate";
import Exceptions from "./pages/Exceptions";
import ExceptionDetail from "./pages/ExceptionDetail";
import Approvals from "./pages/Approvals";
import Reports from "./pages/Reports";
import Configuration from "./pages/Configuration";
import AuditLogs from "./pages/AuditLogs";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />

              {/* Protected Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/reconciliations"
                element={
                  <ProtectedRoute>
                    <Reconciliations />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/reconciliations/new"
                element={
                  <ProtectedRoute>
                    <NewReconciliationJob />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/reconciliations/:id"
                element={
                  <ProtectedRoute>
                    <ReconciliationDetail />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/templates"
                element={
                  <ProtectedRoute>
                    <Templates />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/templates/new"
                element={
                  <ProtectedRoute>
                    <NewTemplate />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/templates/:id/edit"
                element={
                  <ProtectedRoute>
                    <EditTemplate />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/exceptions"
                element={
                  <ProtectedRoute>
                    <Exceptions />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/exceptions/:id"
                element={
                  <ProtectedRoute>
                    <ExceptionDetail />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/approvals"
                element={
                  <ProtectedRoute>
                    <Approvals />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/reports"
                element={
                  <ProtectedRoute>
                    <Reports />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/configuration"
                element={
                  <ProtectedRoute>
                    <Configuration />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/audit-logs"
                element={
                  <ProtectedRoute>
                    <AuditLogs />
                  </ProtectedRoute>
                }
              />

              {/* Root redirect */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />

              {/* Catch-all */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
