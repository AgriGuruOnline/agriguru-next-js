'use client';

import React, { useEffect, useState, useRef, useMemo } from 'react';
import Image from "next/image";
import { apiService } from '@/services/apiService';
import { useSite } from '@/context/SiteContext';
import Container from '@/components/common/Container';
import ProductCard from '@/components/common/ProductCard';
import MarketDataSection from '@/components/home/MarketDataSection';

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
  name?: string;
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
        setMarketRates(Array.isArray(rates) ? rates : (rates as { table_data?: MarketRate[] })?.table_data || []);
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
        <div className="aspect-[16/11] bg-gray-100 dark:bg-white/5 rounded-xl overflow-hidden mb-5 relative shadow-sm">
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
            <span className="bg-agri-blue text-white text-[14px] font-black uppercase tracking-widest px-4 py-2 rounded-full shadow-lg">
              {blog.category || 'MARKET'}
            </span>
          </div>
        </div>
        <h3 className="text-lg md:text-xl font-black text-gray-900 dark:text-white leading-[1.2] group-hover:text-agri-blue transition-colors line-clamp-2 tracking-tight">
          {blog.title}
        </h3>
        <div className="flex items-center gap-4 mt-5 text-[14px] text-gray-400 font-black uppercase tracking-widest">
          <span>{blog.created_at}</span>
          <span className="w-2 h-2 bg-agri-blue rounded-full"></span>
          <span>5 {t('min_read')}</span>
        </div>
      </article>
    ))
  ), [homeData?.blogs?.data, t]);
  const featuredProductsDisplay = useMemo(() => (
    homeData?.marketed_products?.products?.slice(0, 10).map((product: Product, idx: number) => (
      <ProductCard key={`${product.id}-${idx}`} product={product} index={idx} />
    ))
  ), [homeData?.marketed_products?.products]);

  if (isLoading || siteLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-agri-blue border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="bg-background flex flex-col w-full relative">
      {/* Abstract Design Elements for the whole page background */}
      <div className="fixed top-0 left-0 w-full h-screen -z-50 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] w-[40vw] h-[40vw] bg-agri-blue/5 rounded-full blur-[120px] animate-float"></div>
        <div className="absolute bottom-[20%] left-[-5%] w-[30vw] h-[30vw] bg-agri-success/3 rounded-full blur-[100px] animate-float" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Hero / Market Data Section - First Section */}
      <section className="relative pt-2 sm:pt-4 lg:pt-6 pb-6 sm:pb-8 overflow-hidden">
        {/* Section specific decorative elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full -z-10 opacity-30">
          <div className="absolute top-20 right-10 w-64 h-64 bg-agri-blue/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 left-10 w-80 h-80 bg-agri-success/5 rounded-full blur-3xl"></div>
        </div>

        <Container className="px-3 sm:px-5">
          <div className="relative z-10">
            <MarketDataSection marketData={marketRates} isLoading={isLoading} />
          </div>
        </Container>
      </section>     
    </div>
  );
}
