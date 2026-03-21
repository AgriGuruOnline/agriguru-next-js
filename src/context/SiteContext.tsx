'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { apiService } from '@/services/apiService';

interface Country {
  id: string;
  name: string;
}

interface Category {
  id: string;
  name: string;
  slug?: string;
  keywords?: string;
}

interface Product {
  id: string;
  name: string;
  category?: { id: string; name: string };
  country?: { id: string; name: string };
  tags?: string;
}

interface ShippingTerm {
  id: string;
  title: string;
}

interface ShippingContainer {
  id: string;
  title: string;
}

interface Port {
  id: string;
  name: string;
  keywords?: string;
}

interface FavoriteProduct {
  id: string;
  name: string;
  category?: string;
  country?: string;
  price?: string;
  change?: string;
  location?: string;
  unit?: string;
  flag?: string;
  loadingPortFlag?: string | null;
  destinationPortFlag?: string | null;
}

interface FavoriteFreight {
  id: string;
  loadingPort?: string;
  destinationPort?: string;
  price?: string;
  freightPMT?: string;
  change?: string;
  loadingPortFlag?: string | null;
  destinationPortFlag?: string | null;
}

export interface MenuItem {
  title: string;
  path?: string;
  slug?: string;
  image?: string;
}

interface SiteSettings {
  menu: MenuItem[];
  [key: string]: unknown;
}

export interface HomeData {
  blogs?: {
    data?: Array<{
      id: number;
      title: string;
      image?: string;
      category?: string;
      created_at: string;
    }>;
  };
  marketed_products?: {
    products?: Array<{
      id: string;
      name?: string;
      image?: string;
      category_name?: string;
    }>;
  };
  [key: string]: unknown;
}

interface ApiCategory {
  name: string;
  slug?: string;
  image?: string;
}

interface SiteContextType {
  siteSettings: SiteSettings | null;
  homeData: HomeData | null;
  isLoading: boolean;
  error: Error | null;
  countries: Country[];
  categories: Category[];
  products: Product[];
  shippingTerms: ShippingTerm[];
  shippingContainers: ShippingContainer[];
  loadingPorts: Port[];
  destinationPorts: Port[];
  favoriteProducts: FavoriteProduct[];
  favoriteFreights: FavoriteFreight[];
  getCountries: () => Promise<void>;
  getCategories: () => Promise<void>;
  getAllProducts: () => Promise<void>;
  getShippingTerms: () => Promise<void>;
  getShippingContainers: (productId?: string) => Promise<void>;
  getLoadingPorts: (productId: string, shippingContainerId: string, incotermId: string) => Promise<void>;
  getDestinationPorts: (productId: string, shippingContainerId: string, loadingPortId: string) => Promise<void>;
  clearShippingContainers: () => void;
  clearLoadingPorts: () => void;
  clearDestinationPorts: () => void;
  getFavoriteProducts: (params?: { page?: number; limit?: number }) => Promise<void>;
  getFavoriteFreights: (params?: { page?: number; limit?: number }) => Promise<void>;
  addFavoriteProduct: (data: any) => Promise<any>;
  deleteFavoriteProduct: (id: string) => Promise<any>;
  addFavoriteFreight: (data: any) => Promise<any>;
  deleteFavoriteFreight: (id: string) => Promise<any>;
}

const SiteContext = createContext<SiteContextType | undefined>(undefined);

const normalizeApiCategories = (value: unknown): ApiCategory[] => {
  if (Array.isArray(value)) return value;
  if (value && typeof value === 'object') {
    if (Array.isArray((value as { data?: unknown }).data)) {
      return (value as { data?: unknown }).data as ApiCategory[];
    }
    if (Array.isArray((value as { items?: unknown }).items)) {
      return (value as { items?: unknown }).items as ApiCategory[];
    }
  }
  return [];
};

const transformCategories = (categories: ApiCategory[]) => {
  return categories.map((category) => ({
    title: category.name,
    path: `/category/${category.slug}`,
    image: category.image,
    slug: category.slug
  }));
};

const normalizeError = (value: unknown, message = 'An unexpected error occurred'): Error => (
  value instanceof Error ? value : new Error(message)
);

interface GlobalDataResponse {
  settings?: Partial<SiteSettings>;
  categories?: ApiCategory[];
  home?: HomeData;
  data?: any;
}

let globalFetchPromise: Promise<GlobalDataResponse> | null = null;

export const SiteProvider = ({ children }: { children: ReactNode }) => {
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [homeData, setHomeData] = useState<HomeData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [countries, setCountries] = useState<Country[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [shippingTerms, setShippingTerms] = useState<ShippingTerm[]>([]);
  const [shippingContainers, setShippingContainers] = useState<ShippingContainer[]>([]);
  const [loadingPorts, setLoadingPorts] = useState<Port[]>([]);
  const [destinationPorts, setDestinationPorts] = useState<Port[]>([]);
  const [favoriteProducts, setFavoriteProducts] = useState<FavoriteProduct[]>([]);
  const [favoriteFreights, setFavoriteFreights] = useState<FavoriteFreight[]>([]);

  const getCountries = useCallback(async () => {
    if (countries.length > 0) return;
    try {
      const data = await apiService.getCountries();
      setCountries(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching countries:', error);
      setCountries([]);
    }
  }, [countries.length]);

  const getCategories = useCallback(async () => {
    if (categories.length > 0) return;
    try {
      const data = await apiService.getCategories();
      setCategories(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching categories:', error);
      setCategories([]);
    }
  }, [categories.length]);

  const getAllProducts = useCallback(async () => {
    if (products.length > 0) return;
    try {
      const data = await apiService.getAllProducts();
      setProducts(data);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  }, [products.length]);

  const getShippingTerms = useCallback(async () => {
    if (shippingTerms.length > 0) return;
    try {
      const data = await apiService.getShippingTerms();
      setShippingTerms(data);
    } catch (error) {
      console.error('Error fetching shipping terms:', error);
    }
  }, [shippingTerms.length]);

  const getShippingContainers = useCallback(async (productId?: string) => {
    try {
      const data = await apiService.getShippingContainers(productId);
      setShippingContainers(data);
    } catch (error) {
      console.error('Error fetching shipping containers:', error);
    }
  }, []);

  const getLoadingPorts = useCallback(async (productId: string, shippingContainerId: string, incotermId: string) => {
    try {
      const data = await apiService.getLoadingPorts(productId, shippingContainerId, incotermId);
      setLoadingPorts(data);
    } catch (error) {
      console.error('Error fetching loading ports:', error);
    }
  }, []);

  const getDestinationPorts = useCallback(async (productId: string, shippingContainerId: string, loadingPortId: string) => {
    try {
      const data = await apiService.getDestinationPorts(productId, shippingContainerId, loadingPortId);
      setDestinationPorts(data);
    } catch (error) {
      console.error('Error fetching destination ports:', error);
    }
  }, []);

  const clearShippingContainers = useCallback(() => setShippingContainers([]), []);
  const clearLoadingPorts = useCallback(() => setLoadingPorts([]), []);
  const clearDestinationPorts = useCallback(() => setDestinationPorts([]), []);

  const getFavoriteProducts = useCallback(async (params?: { page?: number; limit?: number }) => {
    try {
      const data = await apiService.getFavoriteProducts(params);
      setFavoriteProducts(data?.favorite_products || []);
    } catch (error) {
      console.error('Error fetching favorite products:', error);
      setFavoriteProducts([]);
    }
  }, []);

  const getFavoriteFreights = useCallback(async (params?: { page?: number; limit?: number }) => {
    try {
      const data = await apiService.getFavoriteFreights(params);
      setFavoriteFreights(data?.favorite_freights || []);
    } catch (error) {
      console.error('Error fetching favorite freights:', error);
      setFavoriteFreights([]);
    }
  }, []);

  const addFavoriteProduct = useCallback(async (data: any) => {
    try {
      const response = await (apiService as any).addFavoriteProduct(data);
      await getFavoriteProducts({ page: 1, limit: 10 });
      return response;
    } catch (error) {
      console.error('Error adding favorite product:', error);
      throw error;
    }
  }, [getFavoriteProducts]);

  const deleteFavoriteProduct = useCallback(async (id: string) => {
    try {
      const response = await (apiService as any).deleteFavoriteProduct(id);
      await getFavoriteProducts({ page: 1, limit: 10 });
      return response;
    } catch (error) {
      console.error('Error deleting favorite product:', error);
      throw error;
    }
  }, [getFavoriteProducts]);

  const addFavoriteFreight = useCallback(async (data: any) => {
    try {
      const response = await (apiService as any).addFavoriteFreight(data);
      await getFavoriteFreights({ page: 1, limit: 10 });
      return response;
    } catch (error) {
      console.error('Error adding favorite freight:', error);
      throw error;
    }
  }, [getFavoriteFreights]);

  const deleteFavoriteFreight = useCallback(async (id: string) => {
    try {
      const response = await (apiService as any).deleteFavoriteFreight(id);
      await getFavoriteFreights({ page: 1, limit: 10 });
      return response;
    } catch (error) {
      console.error('Error deleting favorite freight:', error);
      throw error;
    }
  }, [getFavoriteFreights]);

  const fetchSiteData = useCallback(async () => {
    if (globalFetchPromise) {
      try {
        const data = await globalFetchPromise;
        const baseSettings = data.settings || {};
        const categoriesForMenu = normalizeApiCategories(data.categories ?? data.data ?? []);
        const finalSettings: SiteSettings = {
          ...baseSettings,
          menu: transformCategories(categoriesForMenu)
        };
        setSiteSettings(finalSettings);
        setHomeData(data.home || null);
        setIsLoading(false);
        return;
      } catch {
        globalFetchPromise = null;
      }
    }

    try {
      setIsLoading(true);
      globalFetchPromise = fetch('/api/global-data').then((res) => {
        if (!res.ok) throw new Error('Failed to fetch global data');
        return res.json();
      });
      const data = await globalFetchPromise;
      const baseSettings = data.settings || {};
      const categoriesForMenu = normalizeApiCategories(data.categories ?? data.data ?? []);
      const finalSettings: SiteSettings = {
        ...baseSettings,
        menu: transformCategories(categoriesForMenu)
      };
      setSiteSettings(finalSettings);
      setHomeData(data.home || null);
    } catch (err) {
      const normalizedError = normalizeError(err, 'Failed to fetch global data');
      console.error('Error fetching site data:', normalizedError);
      setError(normalizedError);
      globalFetchPromise = null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    if (mounted) {
      fetchSiteData();
    }
    return () => {
      mounted = false;
    };
  }, [fetchSiteData]);

  return (
    <SiteContext.Provider
      value={{
        siteSettings,
        homeData,
        isLoading,
        error,
        countries,
        categories,
        products,
        shippingTerms,
        shippingContainers,
        loadingPorts,
        destinationPorts,
        favoriteProducts,
        favoriteFreights,
        getCountries,
        getCategories,
        getAllProducts,
        getShippingTerms,
        getShippingContainers,
        getLoadingPorts,
        getDestinationPorts,
        clearShippingContainers,
        clearLoadingPorts,
        clearDestinationPorts,
        getFavoriteProducts,
        getFavoriteFreights,
        addFavoriteProduct,
        deleteFavoriteProduct,
        addFavoriteFreight,
        deleteFavoriteFreight
      }}
    >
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
