'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useSite } from '@/context/SiteContext';
import { cn } from '@/utils/cn';

/**
 * FOOTER MENUS COMPONENT
 * -----------------------------------------
 * Dynamically fetches footer menus from homeData.
 */

import { useTranslation } from 'react-i18next';

interface MenuItem {
  title: string;
  slug?: string;
}

const FooterMenus = () => {
  const { t } = useTranslation();
  const { homeData } = useSite();
  const [openSections, setOpenSections] = useState<string[]>([]);

  // The original project returns menus in dynamic keys [title]: [children]
  const footerMenus = homeData?.footer || {};

  const toggleSection = (title: string) => {
    setOpenSections((prev) => 
      prev.includes(title) ? prev.filter(t => t !== title) : [...prev, title]
    );
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-x-8 gap-y-10">
      {Object.entries(footerMenus).map(([title, children]: [string, MenuItem[]]) => (
        <div key={title} className="flex flex-col gap-4">
          <button 
            onClick={() => toggleSection(title)}
            className="flex items-center justify-between lg:pointer-events-none"
          >
            <h3 className="text-[18px] md:text-[20px] font-bold text-gray-800 dark:text-white uppercase tracking-wider">
              {title}
            </h3>
            <i className={cn(
               "fa-solid fa-chevron-down lg:!hidden text-gray-800 dark:text-white transition-transform duration-300",
               openSections.includes(title) && "rotate-180"
            )}></i>
          </button>

          <ul className={cn(
             "flex-col gap-4 lg:flex",
             openSections.includes(title) ? "flex" : "hidden"
          )}>
            {(children || []).map((item: MenuItem) => (
              <li key={item.title}>
                <Link 
                  href={`/${item.slug}` || '#'} 
                  className="text-[14px] md:text-[16px] text-gray-800 dark:text-white/80 hover:text-agri-blue transition-colors font-normal whitespace-pre-wrap leading-relaxed"
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {/* Default fallback if API fails */}
      {Object.keys(footerMenus).length === 0 && (
         <div className="text-gray-800 dark:text-white/60 animate-pulse italic">{t('loading')}</div>
      )}
    </div>
  );
};

export default FooterMenus;
