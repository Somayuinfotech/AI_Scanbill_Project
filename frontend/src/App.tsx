import React, { useState, useEffect, useCallback } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/queryClient.js';
import { ToastProvider } from './components/ui/Toast.js';
import { ThemeProvider } from './hooks/useTheme.js';
import { AuthProvider, useAuth } from './context/AuthContext.js';
import { AppShell } from './components/layout/AppShell.js';
import { FullPageLoader } from './components/common/FullPageLoader.js';

import { DashboardView } from './features/dashboard/DashboardView.js';
import { UploadView } from './features/upload/UploadView.js';
import { FilesListView } from './features/files/FilesListView.js';
import { BillDetailView } from './features/bill-details/BillDetailView.js';
import { InventoryView } from './features/inventory/InventoryView.js';
import { SettingsView } from './features/settings/SettingsView.js';
import { LoginView } from './features/auth/LoginView.js';

const PUBLIC_ROUTES = ['/login'];
const DEFAULT_PRIVATE_ROUTE = '/dashboard';

function getInitialPath() {
  const pathname = window.location.pathname;
  return pathname && pathname !== '/' ? pathname : DEFAULT_PRIVATE_ROUTE;
}

function AppRoutes() {
  const { isAuthenticated, isBootstrapping, logout } = useAuth();
  const [currentPath, setCurrentPath] = useState<string>(getInitialPath);
  const [globalSearch, setGlobalSearch] = useState('');

  // Handle browser back/forward buttons
  useEffect(() => {
    const onPopState = () => setCurrentPath(getInitialPath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path: string, { replace = false } = {}) => {
    window.history[replace ? 'replaceState' : 'pushState']({}, '', path);
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const isPublicRoute = PUBLIC_ROUTES.includes(currentPath);

  // Route guards: guests are sent to /login, signed-in users away from auth pages.
  useEffect(() => {
    if (isBootstrapping) return;
    if (!isAuthenticated && !isPublicRoute) navigate('/login', { replace: true });
    if (isAuthenticated && isPublicRoute) navigate(DEFAULT_PRIVATE_ROUTE, { replace: true });
  }, [isAuthenticated, isBootstrapping, isPublicRoute, navigate]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (isBootstrapping) {
    return <FullPageLoader label="Restoring your session…" />;
  }

  if (!isAuthenticated) {
    return <LoginView onNavigate={navigate} />;
  }

  // Route matching
  const renderContent = () => {
    if (currentPath.startsWith('/files/')) {
      const fileId = currentPath.replace('/files/', '');
      return <BillDetailView fileId={fileId} onNavigate={navigate} />;
    }

    if (currentPath === '/files') {
      return <FilesListView onNavigate={navigate} />;
    }

    if (currentPath === '/upload') {
      return <UploadView onNavigate={navigate} />;
    }

    if (currentPath === '/inventory') {
      return <InventoryView onNavigate={navigate} />;
    }

    if (currentPath === '/settings') {
      return <SettingsView onNavigate={navigate} />;
    }

    // Default to Dashboard
    return <DashboardView onNavigate={navigate} />;
  };

  return (
    <AppShell
      currentPath={currentPath}
      onNavigate={navigate}
      onLogout={handleLogout}
      searchQuery={globalSearch}
      onSearchChange={(val) => {
        setGlobalSearch(val);
        if (currentPath !== '/files') {
          navigate('/files');
        }
      }}
    >
      {renderContent()}
    </AppShell>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <AppRoutes />
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
