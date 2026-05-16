import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Calendar, BarChart2, User } from 'lucide-react';
import clsx from 'clsx';
import { haptics } from '../utils/haptics';
import { ImpactStyle } from '@capacitor/haptics';
import { useTranslation } from 'react-i18next';

export const BottomNav: React.FC = () => {
  const { t } = useTranslation();
  
  const navItems = [
    { to: '/', icon: Home, label: t('nav.home') },
    { to: '/plan', icon: Calendar, label: t('nav.plan') },
    { to: '/stats', icon: BarChart2, label: t('nav.stats') },
    { to: '/settings', icon: User, label: t('nav.settings') },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 pb-[env(safe-area-inset-bottom)]">
      <div className="flex h-16 items-center justify-around">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => haptics.impact(ImpactStyle.Light)}
            className={({ isActive }) =>
              clsx(
                "flex h-full w-full flex-col items-center justify-center transition-colors",
                isActive
                  ? "text-sky-500"
                  : "text-slate-400 hover:text-slate-600"
              )
            }
          >
            <Icon size={24} />
            <span className="mt-1 text-xs">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
};
