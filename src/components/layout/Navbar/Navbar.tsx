'use client';

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import Container from '@/components/common/Container';
import { cn } from '@/utils/cn';
import DropdownMenuTrading from '../Header/DropdownMenuTrading';
import { useSite, MenuItem } from '@/context/SiteContext';

import { useTranslation } from 'react-i18next';

/**
 * NAVBAR COMPONENT (Category Bar)
 * -----------------------------------------
 * Matches the agriguru-website Navbar.
 * Dynamically handles category overflow into a "More" menu.
 */

interface NavbarProps {
  isCategoriesHidden?: boolean;
}

const Navbar = ({ isCategoriesHidden }: NavbarProps) => {
  const { t } = useTranslation();
  const { siteSettings, isLoading } = useSite();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState<number | null>(null);
  
  const menuRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<(HTMLDivElement | null)[]>([]);
  const moreBtnRef = useRef<HTMLDivElement>(null);

  const menuItems: MenuItem[] = useMemo(() => siteSettings?.menu ?? [], [siteSettings?.menu]);
  
  // Calculate visible vs more items based on visibleCount state
  // If visibleCount is null, we assume everything is visible until measured
  const actualVisibleCount = visibleCount ?? menuItems.length;
  const visibleItems = menuItems.slice(0, actualVisibleCount);
  const moreItems = menuItems.slice(actualVisibleCount);

  // Dynamic measurement for overflow
  const calculateVisibleItems = useCallback(() => {
    if (!containerRef.current || menuItems.length === 0) return;

    // Use up to 95% of the container width for categories
    const containerWidth = containerRef.current.offsetWidth;
    const maxAllowedWidth = containerWidth * 0.95;
    
    // More accurate gap based on viewport (matches Tailwind classes)
    const getGap = () => {
      if (typeof window === 'undefined') return 32;
      const width = window.innerWidth;
      if (width >= 1536) return 40; // 2xl:gap-10
      if (width >= 1280) return 32; // xl:gap-8
      return 24; // gap-6
    };
    
    const gap = getGap();
    
    // Measure widths of items from the hidden div
    const itemWidths = itemsRef.current
      .slice(0, menuItems.length)
      .map(item => item ? item.getBoundingClientRect().width : 0);

    // Calculate total width if we were to show ALL items
    const totalWidthOfAllItems = itemWidths.reduce((acc, w, i) => {
      return acc + w + (i < itemWidths.length - 1 ? gap : 0);
    }, 0);

    // Check if EVERYTHING fits within 95% space
    if (totalWidthOfAllItems <= maxAllowedWidth) {
      setVisibleCount(menuItems.length);
      return;
    }

    // If they don't fit, we need the "More" button width
    const moreBtnWidth = moreBtnRef.current ? moreBtnRef.current.getBoundingClientRect().width : 100;
    
    // The space available for items when we HAVE to show "More"
    const availableWidth = maxAllowedWidth - moreBtnWidth - gap;
    
    let currentWidth = 0;
    let newVisibleCount = 0;

    for (let i = 0; i < menuItems.length; i++) {
      const itemWidth = itemWidths[i];
      if (itemWidth === 0) continue;

      const spaceNeeded = itemWidth + (newVisibleCount > 0 ? gap : 0);
      
      if (currentWidth + spaceNeeded <= availableWidth) {
        currentWidth += spaceNeeded;
        newVisibleCount++;
      } else {
        break;
      }
    }

    // Update state to show only those that fit
    setVisibleCount(newVisibleCount);
  }, [menuItems]);

  // Recalculate on resize
  useEffect(() => {
    if (!isLoading && menuItems.length > 0) {
      const runMeasurement = () => calculateVisibleItems();
      const initialTimer = setTimeout(runMeasurement, 0);
      const delayedTimer = setTimeout(runMeasurement, 300);
      
      const resizeObserver = new ResizeObserver(() => {
        runMeasurement();
      });
      
      if (containerRef.current) {
        resizeObserver.observe(containerRef.current);
      }
      
      return () => {
        clearTimeout(initialTimer);
        clearTimeout(delayedTimer);
        resizeObserver.disconnect();
      };
    }
  }, [isLoading, menuItems.length, calculateVisibleItems]);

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
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuOpen]);

  if (isLoading) return <div className="hidden lg:block h-[56px] py-1 bg-header-footer" />;

  return (
    <nav 
      className="hidden lg:flex w-full h-[56px] py-1 bg-header-footer items-center z-40 relative border-t border-gray-100 dark:border-white/5"
    >
      <Container className="flex items-center w-full h-full relative py-0 mb-0">
        {/* LEFT SIDE AREA (PORTION FOR MENU - approx 15%) */}
        <div 
          className={cn(
            "w-[15%] flex-shrink-0 flex items-center h-full transition-all duration-200",
            isCategoriesHidden ? "opacity-0 invisible pointer-events-none -translate-x-4" : "opacity-100 visible translate-x-0"
          )} 
          ref={menuRef}
        >
          <div className="relative">
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="flex items-center gap-3 text-gray-500 dark:text-gray-400 hover:bg-[#F3F4F6] dark:hover:bg-white/5 rounded-full px-2 py-1 transition-all group"
            >
              <div className="w-8 h-8 rounded-full flex items-center justify-center group-hover:text-agri-blue dark:group-hover:text-white transition-colors">
                <i className="fa-solid fa-bars text-[24px]"></i>
              </div>
              <span className="font-bold text-[22px] lg:text-[25px] text-gray-800 dark:text-white">{t('menu')}</span>
            </button>
            {isMenuOpen && <DropdownMenuTrading onClose={() => setIsMenuOpen(false)} />}
          </div>
        </div>

        {/* RIGHT SIDE AREA (85% PORTION FOR CATEGORIES) */}
        <div 
          className="w-[85%] flex items-center h-full px-4 relative" 
          ref={containerRef}
        >
          {/* 
              HIDDEN MEASUREMENT LAYER 
              - Used to calculate overflow without circular layout dependencies.
              - whitespace-nowrap and w-max ensures items don't wrap while measuring.
          */}
          <div className="absolute top-0 left-0 h-full flex items-center gap-6 xl:gap-8 2xl:gap-10 opacity-0 pointer-events-none invisible whitespace-nowrap w-max">
            {menuItems.map((item, idx) => (
              <div 
                key={`measure-${idx}`} 
                ref={el => { itemsRef.current[idx] = el; }}
                className="h-full flex items-center px-0.5"
              >
                <span className="text-[16px] lg:text-[18px] font-medium">{item.title}</span>
              </div>
            ))}
            {/* Measurement for "More" button */}
            <div ref={moreBtnRef} className="flex items-center gap-1.5 h-full px-0.5">
              <span className="text-[16px] lg:text-[18px] font-medium">{t('more')}</span>
              <i className="fa-solid fa-angle-down text-[14px]"></i>
            </div>
          </div>

          {/* ACTUAL NAVIGATION LIST */}
          <ul className="flex flex-row gap-6 xl:gap-8 2xl:gap-10 items-center h-full relative ml-auto">
            {visibleItems.map((item) => (
              <li key={item.title} className="flex items-center whitespace-nowrap h-full">
                <Link
                  href={item.path || `/${item.slug}`}
                  className={cn(
                    "h-full flex items-center text-[16px] lg:text-[18px] font-medium text-gray-700 dark:text-gray-300 hover:text-gray-950 dark:hover:text-white transition-all",
                    "border-b-2 border-transparent hover:border-gray-800 dark:hover:border-white px-0"
                  )}
                >
                  {item.title}
                </Link>
              </li>
            ))}
            
            {/* More menu - Hidden if no more items */}
            {moreItems.length > 0 && (
              <li className="flex items-center group whitespace-nowrap h-full relative">
                <button
                  className={cn(
                    "h-full flex items-center gap-1.5 text-[16px] lg:text-[18px] font-medium text-gray-700 dark:text-gray-300 hover:text-gray-950 dark:hover:text-white transition-all",
                    "border-b-2 border-transparent group-hover:border-gray-800 dark:group-hover:border-white"
                  )}
                >
                  {t('more')}
                  <i className="fa-solid fa-angle-down text-[14px] transition-transform duration-200 group-hover:rotate-180"></i>
                </button>
                
                <div className="absolute top-full right-0 pt-0 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-[60] min-w-[240px]">
                  <div className="mt-[1px] bg-header-footer shadow-xl dark:shadow-2xl border border-gray-100 dark:border-white/10 rounded-b-xl overflow-hidden translate-y-2 group-hover:translate-y-0 transition-transform duration-200">
                    <div className="flex flex-col py-2">
                       {moreItems.map((subItem) => (
                        <Link
                          key={subItem.title}
                          href={subItem.path || `/${subItem.slug}`}
                          className="px-6 py-3 text-[16px] font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 hover:text-agri-blue transition-all flex items-center justify-between group/item"
                        >
                          <span className="translate-x-0 group-hover/item:translate-x-1 transition-transform">{subItem.title}</span>
                          <i className="fa-solid fa-chevron-right text-[10px] opacity-0 -translate-x-2 group-hover/item:opacity-100 group-hover/item:translate-x-0 transition-all"></i>
                        </Link>
                       ))}
                    </div>
                  </div>
                </div>
              </li>
            )}
          </ul>
        </div>
      </Container>
    </nav>
  );
};

export default Navbar;
