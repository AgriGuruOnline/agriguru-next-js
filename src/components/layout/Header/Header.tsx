'use client';

import React, { useState, useEffect, useRef } from 'react';
import Container from '@/components/common/Container';
import { cn } from '@/utils/cn';
import HeaderLogo from './HeaderLogo';
import HeaderSearch from './HeaderSearch';
import HeaderActions from './HeaderActions';
import DropdownMenuTrading from './DropdownMenuTrading';
import { useTranslation } from 'react-i18next';

/**
 * MAIN HEADER COMPONENT (PIXEL PERFECT REPLICA)
 * -----------------------------------------
 * Matches the logic and layout of agriguru-website.
 */
interface HeaderProps {
  isSticky?: boolean;
  isCategoriesHidden?: boolean;
}

const Header = ({ isSticky: propIsSticky, isCategoriesHidden }: HeaderProps) => {
  const { t } = useTranslation();
  const [isStickyState, setIsStickyState] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const desktopMenuRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  // Sync internal state with prop if provided
  const isSticky = propIsSticky !== undefined ? propIsSticky : isStickyState;

  // Ensure body attribute is set when using prop
  useEffect(() => {
    if (isSticky) {
      document.body.setAttribute('data-sticky-header', 'on');
    } else {
      document.body.removeAttribute('data-sticky-header');
    }
  }, [isSticky]);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const isOutsideDesktop = !desktopMenuRef.current || !desktopMenuRef.current.contains(event.target as Node);
      const isOutsideMobile = !mobileMenuRef.current || !mobileMenuRef.current.contains(event.target as Node);
      
      if (isOutsideDesktop && isOutsideMobile) {
        setIsMenuOpen(false);
      }
    };
    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMenuOpen]);

  return (
    <header
      className={cn(
        "w-full h-[var(--tw-header-height)] flex items-center z-50 relative bg-header-footer transition-all duration-300 ease-in-out",
        isSticky && "shadow-sm"
      )}
    >
      <Container className="flex justify-between items-center w-full relative h-full">

        {/* Desktop Header Content */}
        <div className="hidden lg:flex items-center justify-between w-full h-full gap-10">
          {/* Left Side: Logo/Menu */}
          <div className="flex items-center w-[200px] h-full relative">
            <div className={cn(
              "absolute inset-0 flex items-center transition-all duration-200 transform",
              isCategoriesHidden ? "opacity-0 invisible -translate-x-4" : "opacity-100 visible translate-x-0"
            )}>
              <HeaderLogo />
            </div>
            
            <div className={cn(
              "absolute inset-0 flex items-center transition-all duration-200 transform",
              isCategoriesHidden ? "opacity-100 visible translate-x-0" : "opacity-0 invisible translate-x-4"
            )}>
              <div className="relative" ref={desktopMenuRef}>
                <button 
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                  className="flex items-center gap-3 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full px-2 py-1 transition-all group"
                >
                  <div className="w-8 h-8 rounded-full flex items-center justify-center group-hover:text-agri-blue dark:group-hover:text-white transition-colors">
                    <i className="fa-solid fa-bars text-[24px]"></i>
                  </div>
                  <span className="font-bold text-[22px] lg:text-[25px] text-gray-800 dark:text-white">{t('menu')}</span>
                </button>
                {isCategoriesHidden && isMenuOpen && (
                  <DropdownMenuTrading onClose={() => setIsMenuOpen(false)} />
                )}
              </div>
            </div>
          </div>

          {/* Center Side: Search Bar - Premium Appearance */}
          <div className="flex-1 flex justify-start transition-all duration-300 ease-in-out w-full max-w-[650px] px-4">
            <HeaderSearch className="w-full" />
          </div>

          {/* Right Side: Actions & Nav Links */}
          <div className="flex items-center justify-end h-full min-w-[300px]">
            <HeaderActions isSticky={isSticky} />
          </div>
        </div>

        {/* Mobile Header Content */}
        <div className="flex lg:hidden items-center justify-between w-full h-full gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 sm:gap-3">
            <div className="relative" ref={mobileMenuRef}>
               <button 
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full hover:bg-background transition-colors"
               >
                 <i className="fa-solid fa-bars text-[20px] sm:text-[22px] text-gray-800 dark:text-white"></i>
               </button>
                {isMenuOpen && <DropdownMenuTrading onClose={() => setIsMenuOpen(false)} />}
            </div>
            <div className={cn(
              "relative transition-all duration-200 transform overflow-hidden",
              isCategoriesHidden ? "opacity-0 invisible scale-90 w-0 -translate-x-2" : "opacity-100 visible scale-100 w-auto translate-x-0"
            )}>
              <HeaderLogo isMobile />
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <HeaderSearch placeholder={t('search_Product')} />
          </div>

          <div className="flex-shrink-0 flex items-center">
            <HeaderActions />
          </div>
        </div>

      </Container>
    </header>
  );
};

export default Header;

