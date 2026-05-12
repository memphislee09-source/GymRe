import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { Layout } from './components/Layout';
import Home from './pages/Home';
import Plan from './pages/Plan';
import Stats from './pages/Stats';
import Settings from './pages/Settings';
import Welcome from './pages/Welcome';
import { useAppStore } from './store/useAppStore';
import { App as CapacitorApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { executeBackHandler } from './hooks/useBackButton';

const AuthGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const user = useAppStore((state) => state.user);
  if (!user) {
    return <Navigate to="/welcome" replace />;
  }
  return <>{children}</>;
};

// Component to handle global Capacitor events and styles
const AppLogic: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // 1. Configure Status Bar
    const configureStatusBar = async () => {
      try {
        await StatusBar.setStyle({ style: Style.Dark });
        await StatusBar.setBackgroundColor({ color: '#f6f6f3' });
        // Ensure overlays is false so it doesn't cover content
        await StatusBar.setOverlaysWebView({ overlay: false });
      } catch (err) {
        console.warn('Status bar configuration failed (likely on web):', err);
      }
    };
    configureStatusBar();

    // 2. Setup Back Button Listener
    let backButtonListener: any;
    const setupBackButton = async () => {
      try {
        backButtonListener = await CapacitorApp.addListener('backButton', async () => {
          // First, check if any specific component has registered a handler
          const handled = await executeBackHandler();
          if (handled) {
            return;
          }

          // Default Global Logic
          if (location.pathname === '/' || location.pathname === '/welcome') {
            // If on Home or Welcome, exit the app
            CapacitorApp.exitApp();
          } else {
            // Otherwise go back
            navigate(-1);
          }
        });
      } catch (err) {
        console.warn('Back button listener failed:', err);
      }
    };
    setupBackButton();

    return () => {
      if (backButtonListener) {
        backButtonListener.remove();
      }
    };
  }, [navigate, location.pathname]);

  return null;
};

const AppRoutes: React.FC = () => {
  const user = useAppStore((state) => state.user);
  
  return (
    <>
      <AppLogic />
      <Routes>
        <Route path="/welcome" element={user ? <Navigate to="/" replace /> : <Welcome />} />
        
        <Route path="/" element={
          <AuthGuard>
            <Layout />
          </AuthGuard>
        }>
          <Route index element={<Home />} />
          <Route path="plan" element={<Plan />} />
          <Route path="stats" element={<Stats />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </>
  );
};

const App: React.FC = () => {
  return (
    <div className="theme-monochrome-cyan min-h-screen">
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </div>
  );
};

export default App;
