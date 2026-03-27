import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { Redirect } from 'wouter';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to their appropriate default page if they try to access unauthorized area
    if (user.role === 'admin') return <Redirect to="/admin/dashboard" />;
    if (user.role === 'store_owner') return <Redirect to="/owner/dashboard" />;
    return <Redirect to="/stores" />;
  }

  return <>{children}</>;
}
