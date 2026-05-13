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
          await StatusBar.setStyle({ style: Style.Dark });
          await StatusBar.setOverlaysWebView({ overlay: false });
        } catch (e) {
          console.error('StatusBar config failed', e);
        }
      }
    };
    configStatusBar();
  }, []);

  return (
    <div className="min-h-screen pb-28">
      <main className="relative mx-auto min-h-screen max-w-md overflow-hidden rounded-none border-x border-white/60 bg-[var(--app-shell)] shadow-[0_18px_50px_rgba(17,24,39,0.08)] pt-[env(safe-area-inset-top)] sm:my-4 sm:rounded-[30px] sm:border sm:border-[rgba(17,24,39,0.12)]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(14,165,233,0.08),_transparent_22%),radial-gradient(circle_at_bottom_left,_rgba(17,24,39,0.06),_transparent_22%)]" />
        <div className="relative z-10">
          <Outlet />
        </div>
      </main>
      <div className="mx-auto max-w-md">
         <BottomNav />
      </div>
    </div>
  );
};
