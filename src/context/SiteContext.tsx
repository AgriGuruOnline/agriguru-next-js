'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from 'react';

/**
 * Site Context to provide global settings and home data.
 */

interface SiteContextType {
  siteSettings: any;
  homeData: any;
  isLoading: boolean;
  error: any;
}

const SiteContext = createContext<SiteContextType | undefined>(undefined);

const transformCategories = (categories: any[]) => {
  return categories.map((category: any) => ({
    title: category.name,
    path: `/category/${category.slug}`,
    image: category.image,
    slug: category.slug
  }));
};

// Global promise to deduplicate initial fetch across even remounts
let globalFetchPromise: Promise<any> | null = null;

export const SiteProvider = ({ children }: { children: ReactNode }) => {
  const [siteSettings, setSiteSettings] = useState<any>(null);
  const [homeData, setHomeData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<any>(null);

  const fetchSiteData = useCallback(async () => {
    // If we're already fetching globally, use that promise
    if (globalFetchPromise) {
      try {
        const data = await globalFetchPromise;
        
        const baseSettings = data.settings || {};
        const categories = data.categories || [];
        const finalSettings = {
          ...baseSettings,
          menu: transformCategories(categories)
        };

        setSiteSettings(finalSettings);
        setHomeData(data.home || null);
        setIsLoading(false);
        return;
      } catch (err) {
        // Fall through to retry if first global fetch failed
        globalFetchPromise = null;
      }
    }

    try {
      setIsLoading(true);
      
      // Create the global promise
      globalFetchPromise = fetch('/api/global-data').then(res => {
        if (!res.ok) throw new Error('Failed to fetch global data');
        return res.json();
      });

      const data = await globalFetchPromise;
      
      const baseSettings = data.settings || {};
      const categories = data.categories || [];
      
      const finalSettings = {
        ...baseSettings,
        menu: transformCategories(categories)
      };

      setSiteSettings(finalSettings);
      setHomeData(data.home || null);
    } catch (err) {
      console.error('Error fetching site data:', err);
      setError(err);
      globalFetchPromise = null; // Reset on error so next mount can retry
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    if (mounted) {
      fetchSiteData();
    }
    return () => { mounted = false; };
  }, [fetchSiteData]);

  return (
    <SiteContext.Provider value={{ siteSettings, homeData, isLoading, error }}>
      {children}
    </SiteContext.Provider>
  );
};

export const useSite = () => {
  const context = useContext(SiteContext);
  if (context === undefined) {
    throw new Error('useSite must be used within a SiteProvider');
  }
  return context;
};
