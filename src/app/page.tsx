'use client';

import React, { useEffect, useState, useRef, useMemo } from 'react';
import Image from "next/image";
import { apiService } from '@/services/apiService';
import { useSite } from '@/context/SiteContext';
import Container from '@/components/common/Container';
import ProductCard from '@/components/common/ProductCard';
import MarketRateCard from '@/components/common/MarketRateCard';

import { useTranslation } from 'react-i18next';

interface Blog {
  id: number;
  title: string;
  image?: string;
  category?: string;
  created_at: string;
}

interface Product {
  id: string;
  name: string;
  image?: string;
  category_name?: string;
}

interface MarketRate {
  commodity: string;
  price: number;
  change: number;
  unit: string;
  location: string;
  date: string;
}

export default function Home() {
  const { t } = useTranslation();
  const { homeData, isLoading: siteLoading } = useSite();
  const [marketRates, setMarketRates] = useState<MarketRate[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const isFetched = useRef(false);
  
  useEffect(() => {
    const fetchData = async () => {
      if (isFetched.current) return;
      
      try {
        isFetched.current = true;
        const rates = await apiService.getMarketRates();
        setMarketRates(Array.isArray(rates) ? rates : (rates as any)?.table_data || []);
      } catch (error) {
        console.error('Home page data fetch error:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Memoize blog/news display
  const blogDisplay = useMemo(() => (
    homeData?.blogs?.data?.slice(0, 3).map((blog: Blog, idx: number) => (
      <article key={`${blog.id}-${idx}`} className="group cursor-pointer">
         <div className="aspect-[16/11] bg-gray-100 dark:bg-white/5 rounded-[48px] overflow-hidden mb-8 relative shadow-sm">
            {blog.image ? (
              <Image
                src={`https://assets.agriguruonline.com/${blog.image}`}
                alt={blog.title}
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-1000"
                sizes="(max-width: 768px) 100vw, 33vw"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400 font-bold">{t('news_image')}</div>
            )}
            <div className="absolute top-6 left-6">
               <span className="bg-agri-blue text-white text-[11px] font-black uppercase tracking-widest px-4 py-2 rounded-full shadow-lg">
                 {blog.category || 'MARKET'}
               </span>
            </div>
         </div>
         <h3 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white leading-[1.2] group-hover:text-agri-blue transition-colors line-clamp-2 tracking-tight">
           {blog.title}
         </h3>
         <div className="flex items-center gap-4 mt-8 text-[12px] text-gray-400 font-black uppercase tracking-widest">
            <span>{blog.created_at}</span>
            <span className="w-2 h-2 bg-agri-blue rounded-full"></span>
            <span>5 {t('min_read')}</span>
         </div>
      </article>
    ))
  ), [homeData?.blogs?.data]);
  const featuredProductsDisplay = useMemo(() => (
    homeData?.marketed_products?.products?.slice(0, 10).map((product: Product, idx: number) => (
      <ProductCard key={`${product.id}-${idx}`} product={product} index={idx} />
    ))
  ), [homeData?.marketed_products?.products]);
  const marketRatesDisplay = useMemo(() => (
    marketRates.slice(0, 8).map((rate: MarketRate, idx) => (
      <MarketRateCard key={`${rate.commodity}-${idx}`} rate={rate} />
    ))
  ), [marketRates]);

  if (isLoading || siteLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-agri-blue border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full overflow-x-hidden">
      {/* Hero Banner Section */}
      <section className="relative w-full overflow-hidden bg-gray-50 dark:bg-bg-dark-tertiary">
         <div className="h-[350px] md:h-[450px] lg:h-[550px] relative">
            <div className="absolute inset-0 bg-custom-ag animate-gradient flex items-center justify-center text-white">
               <Container>
                 <div className="text-center max-w-5xl mx-auto px-4">
                    <h1 className="text-4xl md:text-6xl lg:text-8xl font-black mb-8 animate-in slide-in-from-bottom-12 duration-1000 tracking-tighter drop-shadow-sm">
                      {t('transforming_agri_trade')}
                    </h1>
                    <p className="text-xl md:text-2xl font-semibold opacity-90 animate-in slide-in-from-bottom-12 duration-1000 delay-200 max-w-3xl mx-auto leading-relaxed">
                      {t('hero_subtitle')}
                    </p>
                 </div>
               </Container>
            </div>
         </div>
      </section>

      {/* Market Rates Section */}
      <section className="py-20 bg-white dark:bg-bg-dark-primary">
           <Container>
             <div className="flex items-center justify-between mb-12">
                <h2 className="text-3xl md:text-5xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">
                  {t('live_market_rates')}
                </h2>
                <button className="bg-agri-blue text-white px-6 py-2 rounded-full font-bold hover:scale-105 transition-transform">
                  {t('view_all')}
                </button>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {marketRatesDisplay}
             </div>
           </Container>
      </section>

      {/* Featured Products Section */}
      <section className="py-24 bg-gray-50 dark:bg-bg-dark-tertiary">
           <Container>
             <div className="mb-16">
                <h2 className="text-3xl md:text-5xl font-black text-gray-900 dark:text-white uppercase tracking-tighter mb-4 text-center">
                  {t('featured_products')}
                </h2>
                <div className="h-1.5 w-24 bg-agri-blue mx-auto rounded-full"></div>
             </div>

             <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 md:gap-10">
                {featuredProductsDisplay}
             </div>
           </Container>
      </section>

      {/* Global Intelligence Section */}
      <section className="py-24 bg-white dark:bg-bg-dark-primary">
           <Container>
             <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
                <div className="max-w-3xl">
                  <h2 className="text-4xl md:text-6xl font-black text-gray-900 dark:text-white uppercase tracking-tighter leading-none mb-6">
                     {t('global_intelligence')}
                  </h2>
                  <p className="text-gray-500 dark:text-gray-400 font-bold text-lg md:text-xl max-w-2xl leading-relaxed">
                    {t('global_intelligence_subtitle')}
                  </p>
                </div>
                <button className="bg-black dark:bg-white dark:text-black text-white px-10 py-4 rounded-full font-black text-[14px] uppercase hover:scale-110 transition-all shadow-xl">
                  {t('read_all_news')}
                </button>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                {blogDisplay}
             </div>
           </Container>
      </section>
    </div>
  );
}
