'use client';

import React from 'react';
import Link from 'next/link';
import { cn } from '@/utils/cn';
import { useTranslation } from 'react-i18next';

interface HeaderActionsProps {
  isSticky?: boolean;
}

const HeaderActions = ({ isSticky }: HeaderActionsProps) => {
  const { t } = useTranslation();
  // Simulating auth state
  const isAuthenticated = false;

  return (
    <div className={cn(
      "flex items-center gap-4 md:gap-6 lg:gap-8 transition-all duration-300 ease-in-out"
    )}>
      {/* Navigation Links - Desktop Only */}
      <div className={cn(
        "hidden xl:flex items-center gap-6 mr-4 transition-all duration-300 ease-in-out"
      )}>
        <Link href="/" className="text-[14px] lg:text-[16px] font-semibold text-gray-800 dark:text-white hover:text-agri-blue transition-colors">
          {t('home')}
        </Link>
        <Link href="/about-us" className="text-[14px] lg:text-[16px] font-semibold text-gray-800 dark:text-white hover:text-agri-blue transition-colors">
          {t('about_us')}
        </Link>
        <Link 
          href="/register" 
          className="bg-gradient-to-r from-[#002E52] to-[#2AAF85] text-white px-5 py-2 rounded-lg text-[14px] lg:text-[16px] font-bold transition-all shadow-md active:scale-95 hover:opacity-90"
        >
          {t('register_here')}
        </Link>
      </div>

      {/* Icons - Bell only after login */}
      <div className="hidden sm:flex items-center gap-4 md:gap-6">
        {isAuthenticated && (
          <button className="relative p-2 text-gray-800 dark:text-white hover:text-agri-blue transition-colors">
            <i className="fa-solid fa-bell text-[24px] md:text-[28px]"></i>
            <span className="absolute top-1 right-1 w-4 h-4 md:w-5 md:h-5 bg-agri-error text-white text-[10px] md:text-[11px] rounded-full flex items-center justify-center font-bold">
              0
            </span>
          </button>
        )}
      </div>

      {/* User Area: Pixel Perfect Circle for Login */}
      <div className="flex items-center">
        {!isAuthenticated ? (
          <Link href="/login" className="flex flex-col items-center group">
            <div className={cn(
              "w-[38px] h-[38px] md:w-[58px] md:h-[58px] lg:w-[80px] lg:h-[80px] rounded-full border border-custom-gray-border/30 flex flex-col items-center justify-center bg-white dark:bg-[#1A1919] group-hover:border-agri-blue/50 transition-all duration-300 ease-in-out hover:shadow-md"
            )}>
              <i className="fa-solid fa-circle-user text-[18px] md:text-[24px] lg:text-[28px] mb-[1px] text-gray-800 dark:text-white group-hover:text-agri-blue transition-colors"></i>
              <span className="text-gray-800 dark:text-white group-hover:text-agri-blue text-[7px] md:text-[10px] lg:text-[12px] font-bold uppercase transition-colors tracking-tighter sm:tracking-tight">{t('login')}</span>
            </div>
          </Link>
        ) : (
          <div className="w-[38px] h-[38px] md:w-[58px] md:h-[58px] lg:w-[80px] lg:h-[80px] rounded-full overflow-hidden border-2 border-agri-success cursor-pointer hover:shadow-lg transition-all duration-300 ease-in-out">
             <img src="/media/app/profile-icon.svg" alt={t('profile')} className="w-full h-full object-cover" />
          </div>
        )}
      </div>
    </div>
  );
};

export default HeaderActions;
