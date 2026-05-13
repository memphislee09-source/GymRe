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
    <nav className="fixed inset-x-0 bottom-4 z-40 px-4 pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-md items-center justify-around rounded-[24px] border border-[rgba(17,24,39,0.12)] bg-[rgba(255,255,255,0.9)] px-2 py-2 shadow-[0_14px_34px_rgba(17,24,39,0.08)] backdrop-blur-xl">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => haptics.impact(ImpactStyle.Light)}
            className={({ isActive }) =>
              clsx(
                "flex flex-col items-center justify-center gap-1 rounded-[18px] px-4 py-2 transition-all",
                isActive
                  ? "bg-[rgba(14,165,233,0.12)] text-[var(--app-accent)] shadow-[0_8px_22px_rgba(14,165,233,0.12)]"
                  : "text-[#6b7280] hover:bg-black/5 hover:text-[#111827]"
              )
            }
          >
            <Icon size={22} />
            <span className="text-[11px] font-semibold">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
};
