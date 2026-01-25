import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { BottomNav } from './BottomNav';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Capacitor } from '@capacitor/core';

export const Layout: React.FC = () => {
  useEffect(() => {
    const configStatusBar = async () => {
      if (Capacitor.isNativePlatform()) {
        try {
          await StatusBar.setStyle({ style: Style.Light });
          await StatusBar.setOverlaysWebView({ overlay: true });
        } catch (e) {
          console.error('StatusBar config failed', e);
        }
      }
    };
    configStatusBar();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <main className="max-w-md mx-auto min-h-screen bg-white shadow-lg overflow-hidden relative pt-[env(safe-area-inset-top)]">
        <Outlet />
      </main>
      <div className="max-w-md mx-auto">
         <BottomNav />
      </div>
    </div>
  );
};
