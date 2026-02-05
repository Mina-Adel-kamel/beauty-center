import { Navigate } from 'react-router';
import { useApp } from '@/app/context/AppContext';
import { ReactNode, useEffect, useState } from 'react';

interface ProtectedRouteProps {
  children: ReactNode;
  permission?: string;
}

export default function ProtectedRoute({ children, permission }: ProtectedRouteProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [contextReady, setContextReady] = useState(false);
  
  let currentUser = null;
  
  try {
    const context = useApp();
    currentUser = context.currentUser;
    if (!contextReady) {
      setContextReady(true);
    }
  } catch (error) {
    console.warn('Context not ready in ProtectedRoute:', error);
  }

  useEffect(() => {
    // Give context time to initialize
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);
    
    return () => clearTimeout(timer);
  }, []);

  // Show loading state while context initializes
  if (isLoading || !contextReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 to-purple-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mx-auto mb-4"></div>
          <p className="text-gray-600">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  // If no current user, redirect to login
  if (!currentUser) {
    return <Navigate to="/" replace />;
  }

  // If user is admin, grant access to all routes
  if (currentUser.role === 'admin') {
    return <>{children}</>;
  }

  // If no specific permission is required, allow access
  if (!permission) {
    return <>{children}</>;
  }

  // Check if user has the required permission
  const hasPermission = currentUser.permissions?.[permission as keyof typeof currentUser.permissions];

  if (!hasPermission) {
    // Redirect to dashboard if user doesn't have permission
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}