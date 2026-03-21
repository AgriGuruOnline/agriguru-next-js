'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/utils/cn';

/**
 * NAVBAR MOBILE MENU (BOTTOM BAR)
 * -----------------------------------------
 * Fixed bottom navigation for mobile devices.
 */

import { useTranslation } from 'react-i18next';

const NavbarMobileMenu = () => {
  const { t } = useTranslation();
  const pathname = usePathname();
  
  const menuItems = [
    { title: t('products'), path: '/products', icon: 'fa-solid fa-box-isometric-tape' },
    { title: t('freight'), path: '/freight-rates', icon: 'fa-solid fa-ship-large' },
    { title: t('price'), path: '/product-price', icon: 'fa-solid fa-circle-dollar' },
    { title: t('chart'), path: '/charts', icon: 'fa-solid fa-chart-simple' },
    { title: t('home'), path: '/', icon: 'fa-solid fa-house' },
  ];

  return (
    <div className="lg:hidden fixed bottom-0 left-0 w-full h-[4.5rem] bg-header-footer border-t border-gray-border/10 dark:border-white/10 z-[100] flex items-center shadow-[0_-4px_10px_rgba(0,0,0,0.03)] dark:shadow-[0_-4px_20px_rgba(0,0,0,0.4)]">
      <div className="flex justify-around items-center w-full px-2">
        {menuItems.map((item) => {
          const active = pathname === item.path;
          
          return (
            <Link 
              key={item.title} 
              href={item.path}
              className="flex flex-col items-center gap-1.5 flex-1 group"
            >
              <div className={cn(
                "p-1 transition-colors",
                active ? "text-agri-blue" : "text-gray-600 dark:text-gray-400"
              )}>
                 <i className={cn(item.icon, "text-[22px]")}></i>
              </div>
              <span className={cn(
                "text-[12px] font-medium transition-colors text-center whitespace-nowrap",
                active ? "text-agri-blue" : "text-gray-600 dark:text-gray-400"
              )}>
                {item.title}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default NavbarMobileMenu;
