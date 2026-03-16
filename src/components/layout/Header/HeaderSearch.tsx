'use client';

import React, { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { cn } from '@/utils/cn';
import { apiService } from '@/services/apiService';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';

// Lazy load the SearchDialog
const SearchDialog = dynamic(() => import('./SearchDialog'), {
  loading: () => null,
  ssr: false
});

interface HeaderSearchProps {
  className?: string;
  placeholder?: string;
}

import { useTranslation } from 'react-i18next';

// Global promise to deduplicate discovery data fetching across remounts
let discoveryPromise: Promise<any> | null = null;

/**
 * PREMIUM HEADER SEARCH COMPONENT
 * ------------------------------
 * A high-performance, debounced search component with 
 * integrated dialog for discovery (frequently searched, etc.)
 */
const HeaderSearch = ({ className, placeholder }: HeaderSearchProps) => {
  const { t } = useTranslation();
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  
  // Data for the dialog
  const [frequentProducts, setFrequentProducts] = useState<any[]>([]);
  const [marketedProducts, setMarketedProducts] = useState<any[]>([]);
  const [bestSellerProducts, setBestSellerProducts] = useState<any[]>([]);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  /**
   * Fetch initial discovery data
   */
  const fetchDiscoveryData = useCallback(async () => {
    if (discoveryPromise) {
      try {
        const [frequent, marketed, bestSellers] = await discoveryPromise;
        setFrequentProducts(frequent.slice(0, 8));
        setMarketedProducts(marketed.slice(0, 4));
        setBestSellerProducts(bestSellers.slice(0, 4));
        return;
      } catch (err) {
        discoveryPromise = null;
      }
    }

    try {
      discoveryPromise = Promise.all([
        apiService.getFrequentlySearchedProducts(),
        apiService.getMarketedProducts(),
        apiService.getBestSellerProducts()
      ]);
      
      const [frequent, marketed, bestSellers] = await discoveryPromise;
      
      setFrequentProducts(frequent.slice(0, 8));
      setMarketedProducts(marketed.slice(0, 4));
      setBestSellerProducts(bestSellers.slice(0, 4));
    } catch (error) {
      console.error('Error fetching discovery data:', error);
      discoveryPromise = null;
    }
  }, []);

  // Initial fetch on mount
  useEffect(() => {
    let mounted = true;
    if (mounted) {
      fetchDiscoveryData();
    }
    return () => { mounted = false; };
  }, [fetchDiscoveryData]);

  /**
   * Debounced Search Logic
   */
  useEffect(() => {
    if (searchTerm.length < 3) {
      setSearchResults([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setIsLoading(true);
      try {
        const data = await apiService.searchProducts(searchTerm);
        setSearchResults(data);
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setIsLoading(false);
      }
    }, 400); // Faster debounce for premium feel

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  /**
   * Clear Search focus
   */
  const handleClear = () => {
    setSearchTerm('');
    setSearchResults([]);
    inputRef.current?.focus();
  };

  /**
   * Handle Product Selection
   */
  const handleProductSelection = (slug: string) => {
    router.push(`/product/${slug}`);
    setShowDropdown(false);
    inputRef.current?.blur();
  };

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  /**
   * Shortcut detection and OS-specific UI
   */
  const [osShortcut, setOsShortcut] = useState('⌘K');

  useEffect(() => {
    // Detect OS
    const ua = typeof window !== 'undefined' ? navigator.userAgent.toLowerCase() : '';
    const isMac = ua.includes('mac');
    setOsShortcut(isMac ? '⌘K' : 'Ctrl+K');

    // Add Shortcut Listener
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMacUser = navigator.userAgent.toLowerCase().includes('mac');
      const isShortcutPressed = (isMacUser ? e.metaKey : e.ctrlKey) && e.key.toLowerCase() === 'k';
      
      if (isShortcutPressed) {
        e.preventDefault();
        inputRef.current?.focus();
        setShowDropdown(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className={cn("relative w-full z-[50]", className)} ref={searchRef}>
      {/* SEARCH INPUT BOX */}
      <div 
        className={cn(
          "flex items-center h-[38px] md:h-[46px] px-4 rounded-xl transition-all duration-300",
          "bg-gray-100 dark:bg-[#252525] border border-transparent",
          "focus-within:bg-white dark:focus-within:bg-[#1A1A1A] focus-within:border-agri-blue/30 focus-within:shadow-[0_0_20px_rgba(30,144,255,0.1)]",
          showDropdown && "rounded-b-none border-b-transparent shadow-none bg-white dark:bg-[#1A1A1A]"
        )}
      >
        {/* Search Icon */}
        <div className="flex items-center gap-3">
          <i className={cn(
            "fa-sharp fa-solid fa-magnifying-glass transition-colors duration-300",
            isLoading ? "text-agri-blue animate-pulse" : "text-gray-400 dark:text-gray-500",
            (searchTerm || showDropdown) && "text-agri-blue"
          )}></i>
        </div>

        {/* Input Field */}
        <input
          ref={inputRef}
          type="text"
          value={searchTerm}
          placeholder={placeholder || t('search_Product')}
          onFocus={() => setShowDropdown(true)}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
               setShowDropdown(false);
               inputRef.current?.blur();
            }
          }}
          className="flex-1 bg-transparent border-none outline-none px-3 text-[14px] md:text-[16px] text-gray-900 dark:text-white placeholder:text-gray-400 font-medium h-full"
        />

        {/* Clear/Loading Actions */}
        <div className="flex items-center gap-2">
          {searchTerm && (
            <button
              onClick={handleClear}
              className="w-6 h-6 flex items-center justify-center text-gray-400 hover:text-agri-error transition-colors"
            >
              <i className="fa-solid fa-circle-xmark"></i>
            </button>
          )}
          
          {/* Command Palette style indicator */}
          {!searchTerm && !isLoading && (
            <div className="hidden md:flex items-center gap-1 px-1.5 py-0.5 rounded bg-gray-200 dark:bg-white/10 text-[12px] font-bold text-gray-500 cursor-default">
               <span className="text-[14px]">{osShortcut.includes('⌘') ? '⌘' : ''}</span>
               <span>{osShortcut.includes('⌘') ? 'K' : 'Ctrl+K'}</span>
            </div>
          )}
        </div>
      </div>

      {/* DISCOVERY & RESULTS DIALOG */}
      <Suspense fallback={null}>
        <SearchDialog
          open={showDropdown}
          onClose={() => setShowDropdown(false)}
          frequentData={frequentProducts}
          hotPicksData={searchTerm.length >= 3 ? searchResults : marketedProducts}
          bestSellerData={bestSellerProducts}
          loading={isLoading}
          searchTerm={searchTerm}
          onProductClick={handleProductSelection}
        />
      </Suspense>
    </div>
  );
};

export default HeaderSearch;
