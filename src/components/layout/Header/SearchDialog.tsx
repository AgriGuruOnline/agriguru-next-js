'use client';

import React from 'react';
import { cn } from '@/utils/cn';

/**
 * Interface for the product object
 * Matches the structure from Trading API
 */
export interface Product {
  id: string | number;
  name: string;
  slug: string;
  thumbnail?: string;
  image?: string;
  image_type?: string;
  brand?: string;
  country?: {
    name: string;
    flag?: string;
  };
}

interface SearchDialogProps {
  open: boolean;
  onClose: () => void;
  frequentData: Product[];
  hotPicksData: Product[];
  bestSellerData: Product[];
  loading: boolean;
  searchTerm: string;
  onProductClick: (slug: string) => void;
  frequentTitle?: string;
  picksTitle?: string;
  bestSellerTitle?: string;
}

import { useTranslation } from 'react-i18next';

/**
 * PREMIUM SEARCH DIALOG COMPONENT
 * -------------------------------
 * Replicates the logic from the original site but with 
 * enhanced UI, better responsiveness, and optimised rendering.
 */
const SearchDialog = ({
  open,
  frequentData,
  hotPicksData,
  bestSellerData,
  loading,
  searchTerm,
  onProductClick,
  frequentTitle,
  picksTitle,
  bestSellerTitle
}: SearchDialogProps) => {
  const { t } = useTranslation();
  if (!open) return null;

  const IMAGE_BASE_URL = process.env.NEXT_PUBLIC_IMAGE_BASE_URL || 'https://assets.agriguruonline.com/';

  /**
   * Helper to truncate text with ellipsis
   */
  const truncate = (text: string, length: number) => {
    return text?.length > length ? text.substring(0, length) + "..." : text;
  };

  /**
   * Helper to get the correct image source
   */
  const getImageSrc = (product: Product) => {
    const src = product.image_type === 'GIF' ? product.image : (product.thumbnail || product.image);
    if (!src) return '/images/placeholder.png'; // Fallback
    if (src.startsWith('http')) return src;
    return `${IMAGE_BASE_URL}${src}`;
  };

  return (
    <div 
      className="absolute top-full left-0 w-full mt-2 bg-white dark:bg-[#1E1E1E] border border-gray-200 dark:border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-300"
    >
      <div className="max-h-[500px] md:max-h-[600px] overflow-y-auto custom-scrollbar p-4 md:p-6 space-y-8">
        
        {/* Loding State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-12 gap-3 text-agri-blue">
             <i className="fa-solid fa-spinner-third animate-spin text-[40px]"></i>
             <p className="text-sm font-medium animate-pulse">{t('searching_for_best_results')}</p>
          </div>
        )}

        {/* FREQUENTLY SEARCHED SECTION - Only shows when not searching */}
        {!loading && searchTerm.length === 0 && frequentData.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center gap-2 text-gray-800 dark:text-gray-200">
              <i className="fa-solid fa-bolt-auto text-agri-blue text-xl"></i>
              <h3 className="text-[17px] font-bold tracking-tight">{frequentTitle || t('Frequently Searched')}</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {frequentData.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => onProductClick(item.slug)}
                  className="px-4 py-2 bg-gray-50 dark:bg-white/5 hover:bg-agri-blue/10 dark:hover:bg-agri-blue/20 text-[14px] text-gray-700 dark:text-gray-300 rounded-full border border-gray-100 dark:border-white/5 transition-all hover:-translate-y-0.5"
                >
                  {item.name}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* MARKETED / SEARCH RESULTS SECTION */}
        {!loading && (
          <section className="space-y-4">
            <div className="flex items-center gap-2 text-gray-800 dark:text-gray-200">
              <i className={cn(
                "fa-solid text-xl",
                searchTerm.length > 0 ? "fa-magnifying-glass text-agri-blue" : "fa-shop text-agri-blue"
              )}></i>
              <h3 className="text-[17px] font-bold tracking-tight">
                {searchTerm.length > 0 ? `${t('Search Results for')} "${searchTerm}"` : (picksTitle || t('Marketed Products'))}
              </h3>
            </div>

            {(hotPicksData ?? []).length === 0 ? (
              <div className="py-8 text-center bg-gray-50 dark:bg-white/5 rounded-2xl border border-dashed border-gray-300 dark:border-white/10">
                <p className="text-gray-500 italic">{t('no_products_found')}</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {hotPicksData.map((product, idx) => (
                  <div
                    key={product.id || idx}
                    onClick={() => onProductClick(product.slug)}
                    className="group flex flex-col items-center p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5 cursor-pointer transition-all border border-transparent hover:border-gray-100 dark:hover:border-white/10"
                  >
                    <div className="relative w-full aspect-square bg-[#F8F9FA] dark:bg-[#252525] rounded-xl overflow-hidden mb-3">
                      <img
                        src={getImageSrc(product)}
                        alt={product.name}
                        className="w-full h-full object-contain p-2 group-hover:scale-110 transition-transform duration-500"
                        loading="lazy"
                      />
                    </div>
                    <p className="text-[13px] md:text-[14px] font-bold text-gray-900 dark:text-white text-center leading-tight line-clamp-2 min-h-[40px]">
                      {product.name}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* BEST SELLERS SECTION - Only shows when not searching */}
        {!loading && searchTerm.length === 0 && bestSellerData.length > 0 && (
          <section className="space-y-4 pt-4 border-t border-gray-100 dark:border-white/5">
            <div className="flex items-center gap-2 text-gray-800 dark:text-gray-200">
              <i className="fa-solid fa-trophy text-yellow-500 text-xl"></i>
              <h3 className="text-[17px] font-bold tracking-tight">{bestSellerTitle || t('Best_Sellers')}</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {bestSellerData.map((product) => (
                <div
                  key={product.id}
                  onClick={() => onProductClick(product.slug)}
                  className="group cursor-pointer flex flex-col items-center"
                >
                  <div className="relative w-full aspect-square bg-gray-50 dark:bg-white/5 rounded-2xl overflow-hidden mb-3 border border-gray-100 dark:border-white/5 group-hover:shadow-lg transition-all">
                    <img
                      src={getImageSrc(product)}
                      alt={product.name}
                      className="w-full h-full object-contain p-4 group-hover:scale-110 transition-transform duration-500"
                    />
                    {product.brand && (
                      <div className="absolute bottom-2 right-2 bg-white/90 dark:bg-black/80 px-2 py-0.5 rounded text-[10px] font-bold">
                        {product.brand}
                      </div>
                    )}
                  </div>
                  <div className="text-center">
                    <p className="text-[11px] font-bold text-agri-blue uppercase tracking-wider mb-0.5">
                      {product.country?.name || t('globally_traded')}
                    </p>
                    <p className="text-[14px] font-bold text-gray-900 dark:text-white line-clamp-1 group-hover:text-agri-blue transition-colors">
                      {product.name}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* FOOTER */}
      {!loading && (
        <div className="bg-gray-50 dark:bg-black/20 p-4 flex justify-center border-t border-gray-200 dark:border-white/5">
           <button className="text-[13px] font-bold text-gray-500 hover:text-agri-blue transition-colors flex items-center gap-1.5">
             {t('need_help')} <span>{t('contact_agriguru_support')}</span>
             <i className="fa-solid fa-arrow-right text-[10px]"></i>
           </button>
        </div>
      )}
    </div>
  );
};

export default SearchDialog;
