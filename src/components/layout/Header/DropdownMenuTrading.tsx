'use client';

import React from 'react';
import Link from 'next/link';
import { cn } from '@/utils/cn';

import { useTranslation } from 'react-i18next';

interface MenuItem {
  id: string;
  path: string;
  icon: string;
  label: string;
}

const DropdownMenuTrading = ({ onClose }: { onClose: () => void }) => {
  const { t } = useTranslation();
  const menuItems: MenuItem[] = [
    { id: 'DASHBOARD', path: '/dashboard', icon: 'fa-solid fa-objects-column', label: t('dashboard_label') },
    { id: 'MY_INQUIRIES', path: '/my-inquiries', icon: 'fa-solid fa-comments', label: t('my_inquiries_label') },
    { id: 'MY_PRODUCTS', path: '/my-products', icon: 'fa-solid fa-chart-mixed-up-circle-dollar', label: t('product_chart_label') },
    { id: 'MY_FREIGHT', path: '/my-freight', icon: 'fa-solid fa-chart-line-up-down', label: t('freight_chart_label') },
    { id: 'PRICE_ALERTS', path: '/alerts', icon: 'fa-solid fa-bell-ring', label: t('price_alerts_label') },
    { id: 'AI_PRICE_PREDICT', path: '/ai-alerts', icon: 'fa-light fa-microchip-ai', label: t('ai_alerts_label') },
    { id: 'SMART_DOCS', path: '/buyer-contract', icon: 'fa-solid fa-file-signature', label: t('smart_docs_label') },
    { id: 'INSTRUCTIONS', path: '/buyer-instructions', icon: 'fa-solid fa-person-chalkboard', label: t('instructions_label') },
    { id: 'MARKET_REPORTS', path: '/market-reports', icon: 'fa-solid fa-file-chart-column', label: t('market_reports_label') },
    { id: 'MY_SETTINGS', path: '/settings', icon: 'fa-solid fa-gear', label: t('my_settings_label') },
    { id: 'MY_PROFILE', path: '/profile', icon: 'fa-solid fa-circle-user', label: t('my_profile_label') },
    { id: 'LOGOUT', path: '/logout', icon: 'fa-solid fa-power-off', label: t('logout') },
  ];

  return (
    <div className="absolute top-full left-0 mt-0 min-w-[250px] bg-white dark:bg-[#1A1919] shadow-xl dark:shadow-2xl border border-gray-border/10 dark:border-white/10 rounded-br-[10px] rounded-bl-[10px] py-2 z-[100] animate-in fade-in slide-in-from-top-2 duration-200">
      <div className="flex flex-col">
        {menuItems.map((item) => (
          <Link
            key={item.id}
            href={item.path}
            onClick={onClose}
            className="flex items-center gap-3 px-6 py-3 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors group"
          >
            <div className="w-8 flex justify-center">
              <i className={cn(item.icon, "text-[20px] text-gray-800 dark:text-gray-200 group-hover:text-agri-blue")}></i>
            </div>
            <span className="text-[15px] font-medium text-gray-800 dark:text-gray-200 group-hover:text-agri-blue">
              {item.label}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default DropdownMenuTrading;
