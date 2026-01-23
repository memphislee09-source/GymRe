import React from 'react';
import { Outlet } from 'react-router-dom';
import { BottomNav } from './BottomNav';

export const Layout: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <main className="max-w-md mx-auto min-h-screen bg-white shadow-lg overflow-hidden relative">
        <Outlet />
      </main>
      <div className="max-w-md mx-auto">
         <BottomNav />
      </div>
    </div>
  );
};
