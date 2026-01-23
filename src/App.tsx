import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import Home from './pages/Home';
import Plan from './pages/Plan';
import Stats from './pages/Stats';
import Settings from './pages/Settings';
import Welcome from './pages/Welcome';
import { useAppStore } from './store/useAppStore';

const AuthGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const user = useAppStore((state) => state.user);
  if (!user) {
    return <Navigate to="/welcome" replace />;
  }
  return <>{children}</>;
};

const AppRoutes: React.FC = () => {
  const user = useAppStore((state) => state.user);
  
  return (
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
  );
};

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
};

export default App;
