'use client';

import React, { ReactNode, useState, useEffect } from 'react';
import AnnouncementBar from './AnnouncementBar/AnnouncementBar';
import Header from './Header/Header';
import Navbar from './Navbar/Navbar';
import Footer from './Footer/Footer';
import NavbarMobileMenu from './Navbar/NavbarMobileMenu';
import { cn } from '@/utils/cn';
import { useTranslation } from 'react-i18next';

/**
 * MAIN LAYOUT COMPONENT
 * -----------------------------------------
 * Structure:
 * 1. Announcement Bar (Top)
 * 2. Header (with Sticky behavior)
 * 3. Navbar (Category Navigation)
 * 4. Main Content (Dynamic)
 * 5. Footer (Bottom)
 */

interface MainLayoutProps {
  children: ReactNode;
}

const MainLayout = React.memo(({ children }: MainLayoutProps) => {
  const { i18n } = useTranslation();
  const [isSticky, setIsSticky] = useState(false);
  const [isCategoriesHidden, setIsCategoriesHidden] = useState(false);
  const [isChangingLang, setIsChangingLang] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      
      // Trigger sticky mode as soon as user scrolls
      const threshold = 10;
      
      // Threshold for categories (Navbar) transition
      // Set to 10 to match sticky trigger for an "immediate" feel upon scrolling
      const categoriesThreshold = 10;

      setIsSticky(scrollY > threshold);
      setIsCategoriesHidden(scrollY > categoriesThreshold);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    // Initial check
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Smooth transition for language change
  useEffect(() => {
    setIsChangingLang(true);
    
    // Update document attributes for SEO and RTL support
    const currentLangCode = i18n.language?.split('-')[0] || 'en';
    document.documentElement.lang = currentLangCode;
    
    // Set direction (RTL/LTR)
    import('@/i18n/config').then(({ I18N_LANGUAGES }) => {
      const langConfig = I18N_LANGUAGES.find(l => l.code === currentLangCode);
      if (langConfig) {
        document.documentElement.dir = langConfig.direction;
      }
    });

    const timer = setTimeout(() => setIsChangingLang(false), 400);
    return () => clearTimeout(timer);
  }, [i18n.language]);


  return (
    <div className={cn(
      "flex grow flex-col bg-background transition-all duration-500 ease-in-out",
      isChangingLang ? "opacity-0" : "opacity-100"
    )}>
      {/* 
        PREMIUM STICKY HEADER 
        Now includes AnnouncementBar to stay sticky together.
        Transitions smoothly to compact mode when isSticky is true.
      */}
      <div 
        className={cn(
          "sticky top-0 z-50 w-full flex flex-col bg-header-footer transition-all duration-300 ease-in-out",
          isSticky ? "shadow-[var(--shadow-sticky)]" : ""
        )}
      >
        <AnnouncementBar />
        <Header isSticky={isSticky} isCategoriesHidden={isCategoriesHidden} />
      </div>

      {/* Sub Navigation / Category Bar - Scrolls away behind/below header */}
      <Navbar isCategoriesHidden={isCategoriesHidden} />

      {/* Dynamic Page Content */}
      <main className="flex-1 w-full bg-background pb-[70px] lg:pb-0 min-h-screen transition-colors duration-500">
        {children}

      </main>

      {/* Comprehensive Footer Section */}
      <Footer />

      {/* Mobile Bottom Navigation Bar */}
      <NavbarMobileMenu />
    </div>
  );
});

MainLayout.displayName = 'MainLayout';

export default MainLayout;
