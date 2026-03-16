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
}

const Header = ({ isSticky: propIsSticky }: HeaderProps) => {
  const { t } = useTranslation();
  const [isStickyState, setIsStickyState] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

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
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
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
        "w-full h-[80px] md:h-[90px] lg:h-[110px] py-1 md:py-3 flex items-center z-50 bg-white dark:bg-[#1A1919] transition-all duration-300 ease-in-out",
        isSticky && "shadow-sm"
      )}
    >
      <Container className="flex justify-between items-center w-full relative h-full">

        {/* Desktop Header Content */}
        <div className="hidden lg:flex items-center justify-between w-full h-full gap-10">
          {/* Left Side: Logo/Menu */}
          <div className="flex items-center w-[200px] h-full relative">
            <HeaderLogo />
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
        <div className="flex lg:hidden items-center justify-between w-full h-full gap-3">
          <div className="flex items-center gap-3">
            <div className="relative" ref={menuRef}>
               <button 
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
               >
                 <i className="fa-solid fa-bars text-[22px] text-gray-800 dark:text-white"></i>
               </button>
               {isMenuOpen && <DropdownMenuTrading onClose={() => setIsMenuOpen(false)} />}
            </div>
            <div className="relative">
              <HeaderLogo isMobile />
            </div>
          </div>

          <div className="flex-1">
            <HeaderSearch placeholder={t('search_Product')} />
          </div>

          <div className="flex-shrink-0">
            <HeaderActions />
          </div>
        </div>

      </Container>
    </header>
  );
};

export default Header;

