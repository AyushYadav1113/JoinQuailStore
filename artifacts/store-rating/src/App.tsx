import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/context/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";

import LoginPage from "@/pages/LoginPage";
import SignupPage from "@/pages/SignupPage";
import StoreListingPage from "@/pages/StoreListingPage";
import OwnerDashboardPage from "@/pages/OwnerDashboardPage";
import AdminDashboardPage from "@/pages/AdminDashboardPage";
import AdminUsersPage from "@/pages/AdminUsersPage";
import AdminUserDetailPage from "@/pages/AdminUserDetailPage";
import AdminStoresPage from "@/pages/AdminStoresPage";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/login" component={LoginPage} />
      <Route path="/signup" component={SignupPage} />

      {/* Redirect root to login */}
      <Route path="/">
        <Redirect to="/login" />
      </Route>

      {/* Protected Routes - Normal User */}
      <Route path="/stores">
        <ProtectedRoute allowedRoles={['user', 'admin', 'store_owner']}>
          <StoreListingPage />
        </ProtectedRoute>
      </Route>

      {/* Protected Routes - Store Owner */}
      <Route path="/owner/dashboard">
        <ProtectedRoute allowedRoles={['store_owner', 'admin']}>
          <OwnerDashboardPage />
        </ProtectedRoute>
      </Route>

      {/* Protected Routes - Admin */}
      <Route path="/admin/dashboard">
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminDashboardPage />
        </ProtectedRoute>
      </Route>
      
      <Route path="/admin/users">
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminUsersPage />
        </ProtectedRoute>
      </Route>
      
      <Route path="/admin/users/:id">
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminUserDetailPage />
        </ProtectedRoute>
      </Route>

      <Route path="/admin/stores">
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminStoresPage />
        </ProtectedRoute>
      </Route>

      {/* 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <Router />
            <Toaster richColors position="top-right" />
          </AuthProvider>
        </WouterRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
