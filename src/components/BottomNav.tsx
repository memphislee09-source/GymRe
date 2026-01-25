import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Calendar, BarChart2, User } from 'lucide-react';
import clsx from 'clsx';
import { haptics } from '../utils/haptics';
import { ImpactStyle } from '@capacitor/haptics';

export const BottomNav: React.FC = () => {
  const navItems = [
    { to: '/', icon: Home, label: '记录' },
    { to: '/plan', icon: Calendar, label: '计划' },
    { to: '/stats', icon: BarChart2, label: '统计' },
    { to: '/settings', icon: User, label: '设置' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 pb-[env(safe-area-inset-bottom)]">
      <div className="flex justify-around items-center h-16">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => haptics.impact(ImpactStyle.Light)}
            className={({ isActive }) =>
              clsx(
                "flex flex-col items-center justify-center w-full h-full transition-colors",
                isActive ? "text-sky-500" : "text-slate-400 hover:text-slate-600"
              )
            }
          >
            <Icon size={24} />
            <span className="text-xs mt-1">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
};
