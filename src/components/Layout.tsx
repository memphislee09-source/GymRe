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
          await StatusBar.setOverlaysWebView({ overlay: false });
        } catch (e) {
          console.error('StatusBar config failed', e);
        }
      }
    };
    configStatusBar();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <main className="relative mx-auto min-h-screen max-w-md overflow-hidden rounded-none border-x border-white/60 bg-white shadow-lg pt-[env(safe-area-inset-top)] sm:my-4 sm:border sm:border-slate-200">
        <Outlet />
      </main>
      <div className="mx-auto max-w-md">
         <BottomNav />
      </div>
    </div>
  );
};
