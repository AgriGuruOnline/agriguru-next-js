'use client';

import React, { useState, useEffect, useRef } from 'react';
import Container from '@/components/common/Container';
import { cn } from '@/utils/cn';
import { useSite } from '@/context/SiteContext';
import ThemeToggleAll from './ThemeToggleAll';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import i18n from '@/i18n/I18';
import Image from 'next/image';
import { apiService } from '@/services/apiService';

interface Language {
  code: string;
  label: string;
  flag: string;
}

interface Translation {
  lang_code: string;
  title: string;
  label: string;
}

interface MarketingHeader {
  id: string | number;
  title: string;
  label: string;
  link?: string;
  translations: Translation[];
}

const AnnouncementBar = () => {
  const { t, i18n: i18nContext } = useTranslation();
  const { siteSettings, isLoading: siteIsLoading } = useSite();
  const [marketingHeaders, setMarketingHeaders] = useState<MarketingHeader[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isMarketingLoading, setIsMarketingLoading] = useState(true);
  const langRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const fetchHeaders = async () => {
      try {
        const headers = await apiService.getMarketingHeaders();
        setMarketingHeaders(headers);
      } catch (error) {
        console.error('Error fetching marketing headers:', error);
      } finally {
        setIsMarketingLoading(false);
      }
    };
    fetchHeaders();
  }, []);

  // Configuration for languages matching the production website
  // const LANG_CONFIG: Record<string, { label: string; flag: string }> = {
  //   en: { label: t('english'), flag: '/media/flags/united-states.svg' },
  //   ar: { label: t('arabic'), flag: '/media/flags/saudi-arabia.svg' },
  //   fr: { label: t('french'), flag: '/media/flags/france.svg' },
  //   zh: { label: t('chinese'), flag: '/media/flags/china.svg' },
  // };

  const matchingLang = (i18nContext.language || i18n.language)?.split('-')[0] || 'en';

  // Force display of all 4 languages as requested by user
  // Using direct strings or t() with better fallbacks
  const availableLanguages = [
    { label: matchingLang === 'en' ? 'English' : t('english'), code: 'en', flag: '/media/flags/united-states.svg' },
    { label: matchingLang === 'ar' ? 'العربية' : t('arabic'), code: 'ar', flag: '/media/flags/saudi-arabia.svg' },
    { label: matchingLang === 'fr' ? 'Français' : t('french'), code: 'fr', flag: '/media/flags/france.svg' },
    { label: matchingLang === 'zh' ? '中文' : t('chinese'), code: 'zh', flag: '/media/flags/china.svg' }
  ];

  const currentLang = availableLanguages.find((l: Language) => l.code === matchingLang) || availableLanguages[0];

  useEffect(() => {
    if (marketingHeaders.length > 1) {
      const interval = setInterval(() => {
        setIsVisible(false);
        setTimeout(() => {
          setCurrentIndex((prevIndex) => (prevIndex + 1) % marketingHeaders.length);
          setIsVisible(true);
        }, 500);
      }, 5000);

      return () => clearInterval(interval);
    }
  }, [marketingHeaders.length]);

  useEffect(() => {
    if (currentIndex >= marketingHeaders.length) {
      setCurrentIndex(0);
    }
  }, [marketingHeaders.length, currentIndex]);

  // Handle click outside language selector
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(event.target as Node)) {
        setIsLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const changeLanguage = (code: string) => {
    i18nContext.changeLanguage(code);
    setIsLangOpen(false);
  };

  if (siteIsLoading || isMarketingLoading) return <div className="h-[28px] sm:h-[36px]" style={{ background: 'linear-gradient(90deg, #002E52 0%, #2AAF85 100%)' }} />;

  const appStoreLink = siteSettings?.footer_settings?.app_store_link || "https://apps.apple.com/in/app/agriguru-online/id6472804536";

  return (
    <div 
      className="w-full h-[28px] sm:h-[36px] flex items-center z-[60] relative overflow-hidden"
      style={{
        background: 'linear-gradient(90deg, #002E52 0%, #2AAF85 100%)'
      }}
    >
      <Container className="flex justify-between items-center h-full relative">
        {/* Left Side: Animated Messages */}
        <div className="flex items-center h-full overflow-hidden flex-1 min-w-0 lg:mr-4 justify-center lg:justify-start">
          {marketingHeaders.length > 0 && marketingHeaders[currentIndex] ? (
            <div
              className={cn(
                'flex items-center text-white font-medium cursor-pointer transition-all duration-500 ease-in-out w-full justify-center lg:justify-start',
                'text-[10px] sm:text-[12px] md:text-[13px]',
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
              )}
              onClick={() => {
                const link = marketingHeaders[currentIndex]?.link;
                if (link) window.open(link, '_blank');
              }}
            >
              <span className="truncate flex-shrink min-w-0 mr-1.5 lg:max-w-none">
                {marketingHeaders[currentIndex]?.translations?.find((t: Translation) => t.lang_code === matchingLang)?.title || marketingHeaders[currentIndex]?.title}
              </span>
              <span className="underline whitespace-nowrap shrink-0 font-semibold">
                {marketingHeaders[currentIndex]?.translations?.find((t: Translation) => t.lang_code === matchingLang)?.label || marketingHeaders[currentIndex]?.label}
              </span>
            </div>
          ) : marketingHeaders.length > 0 ? (
            <div className="text-white text-[11px] font-medium animate-pulse">{t('loading')}</div>
          ) : (
            <div className="text-white text-[11px] font-medium">{t('welcome_to_agriguru')}</div>
          )}
        </div>

        {/* Right Side: Actions - Hidden on Mobile/Tablet as per user request */}
        <div className="hidden lg:flex items-center gap-2 sm:gap-4 lg:gap-6 h-full text-white shrink-0">
          <div className="flex items-center gap-4 lg:gap-6 h-full">
            <Link href={appStoreLink} target="_blank" className="hidden lg:flex items-center gap-2 hover:opacity-80 transition-opacity">
              <i className="fa-solid fa-mobile-screen-button text-[12px]"></i>
              <span className="text-[12px] font-medium whitespace-nowrap">{t('download_application')}</span>
            </Link>
            
            <Link href="/contact-us" className="hidden lg:flex items-center gap-2 hover:opacity-80 transition-opacity">
              <i className="fa-solid fa-headset text-[12px]"></i>
              <span className="text-[12px] font-medium whitespace-nowrap">{t('contact_us')}</span>
            </Link>

            <div className="relative h-full flex items-center" ref={langRef} id="language-selector">
              <div 
                id="language-dropdown-trigger"
                className="flex items-center gap-1.5 cursor-pointer hover:opacity-80 transition-opacity h-full px-1 sm:px-2"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsLangOpen(!isLangOpen);
                }}
              >
                {currentLang?.flag && (
                  <Image src={currentLang.flag} alt="" width={20} height={16} className="w-4 h-3 sm:w-5 sm:h-4 object-cover rounded-[1px]" />
                )}
                <span className="text-[11px] sm:text-[12px] font-medium whitespace-nowrap">{currentLang?.label}</span>
                <i className={cn("fa-solid fa-chevron-down text-[8px] sm:text-[10px] transition-transform", isLangOpen && "rotate-180")}></i>
              </div>

              {/* Language Dropdown */}
              {isLangOpen && (
                <div className="absolute top-full right-0 mt-0 w-36 bg-white dark:bg-[#26272F] shadow-xl border border-gray-border/20 rounded-b-lg overflow-hidden z-[100] py-1 animate-in fade-in slide-in-from-top-1 duration-200">
                  {availableLanguages.map((lang: Language) => (
                    <div 
                      key={lang.code} 
                      id={`language-option-${lang.code}`}
                      className={cn(
                        "px-4 py-2 flex items-center gap-3 text-[13px] cursor-pointer transition-colors",
                        matchingLang === lang.code 
                          ? "bg-gray-100 dark:bg-white/10 text-agri-blue font-semibold" 
                          : "text-gray-800 dark:text-white hover:bg-gray-50 dark:hover:bg-white/5"
                      )}
                      onClick={() => changeLanguage(lang.code)}
                    >
                      {lang.flag && <Image src={lang.flag} alt="" width={20} height={16} className="w-5 h-4 object-cover rounded-[2px]" />}
                      <span className="flex-1">{lang.label}</span>
                      {matchingLang === lang.code && <i className="fa-solid fa-check text-[10px]"></i>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Theme Toggle remains visible on desktop */}
          <div className="flex items-center sm:border-l border-white/20 sm:pl-3 sm:ml-1 gap-4">
             <ThemeToggleAll />
          </div>
        </div>

      </Container>
    </div>
  );
};

export default AnnouncementBar;
