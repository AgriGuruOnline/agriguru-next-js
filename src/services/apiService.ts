import { cmsApi, tredApi, userApi } from '@/lib/api';

/**
 * Common API Service for AgriGuru Online
 */

export const apiService = {
  // CMS / Global Data
  getSiteSettings: async () => {
    const CMS_API_URL = process.env.NEXT_PUBLIC_CMS_URL || 'https://cms-api.agriguruonline.cloud';
    const res = await fetch(`${CMS_API_URL}/sitesettings?source=web`, {
      next: { revalidate: 60 } // Cache for 1 minute
    });
    const data = await res.json();
    return data?.data || data;
  },

  getHomeData: async (lang = 'en') => {
    const CMS_API_URL = process.env.NEXT_PUBLIC_CMS_URL || 'https://cms-api.agriguruonline.cloud';
    const res = await fetch(`${CMS_API_URL}/dashboard?is_active=true&lang_code=${lang}&source=web`, {
      next: { revalidate: 60 } // Cache for 1 minute
    });
    const data = await res.json();
    return data?.data || data;
  },

  getMarketingHeaders: async () => {
    const CMS_API_URL = process.env.NEXT_PUBLIC_CMS_URL || 'https://cms-api.agriguruonline.cloud';
    const res = await fetch(`${CMS_API_URL}/marketingheaders/?page=1&limit=25&source=admin&type=all&type=web&is_active=true`, {
      next: { revalidate: 60 } // Cache for 1 minute
    });
    const data = await res.json();
    return data?.data?.marketing_headers || [];
  },

  getCategories: async () => {
    const TRED_API_URL = process.env.NEXT_PUBLIC_TRADING_URL || 'https://trading-api.agriguruonline.cloud';
    const res = await fetch(`${TRED_API_URL}/category?is_active=true&order_by=name&order_direction=desc`, {
      next: { revalidate: 3600 } // Categories rarely change, cache for 1 hour
    });
    const data = await res.json();
    return data?.data || data;
  },

  // Search / Products
  searchProducts: async (query: string) => {
    if (!query) return [];
    const TRED_API_URL = process.env.NEXT_PUBLIC_TRADING_URL || 'https://trading-api.agriguruonline.cloud';
    const res = await fetch(`${TRED_API_URL}/product?is_active=true&search=${encodeURIComponent(query)}&source=web`, {
      cache: 'no-store' // Search should be real-time
    });
    const data = await res.json();
    return data?.data?.products || [];
  },

  getFrequentlySearchedProducts: async () => {
    const TRED_API_URL = process.env.NEXT_PUBLIC_TRADING_URL || 'https://trading-api.agriguruonline.cloud';
    const res = await fetch(`${TRED_API_URL}/product?is_active=true&frequently_search=true&source=web`, {
      next: { revalidate: 3600 } // Cache for 1 hour
    });
    const data = await res.json();
    return data?.data?.products || [];
  },

  getBestSellerProducts: async () => {
    const TRED_API_URL = process.env.NEXT_PUBLIC_TRADING_URL || 'https://trading-api.agriguruonline.cloud';
    const res = await fetch(`${TRED_API_URL}/product?is_active=true&best_seller=true&source=web`, {
      next: { revalidate: 3600 } // Cache for 1 hour
    });
    const data = await res.json();
    return data?.data?.products || [];
  },

  getMarketedProducts: async () => {
    const TRED_API_URL = process.env.NEXT_PUBLIC_TRADING_URL || 'https://trading-api.agriguruonline.cloud';
    const res = await fetch(`${TRED_API_URL}/product?is_active=true&is_marketed=true&source=web`, {
      next: { revalidate: 3600 } // Cache for 1 hour
    });
    const data = await res.json();
    return data?.data?.products || [];
  },

  // Market Rates / Trading
  getMarketRates: async () => {
    // the original API does not seem to have this endpoint
    return [];
  },

  // User / Auth
  login: async (credentials: any) => {
    const response = await userApi.post('/login/otp-verify', credentials);
    return response.data;
  },
  
  getProfile: async (token: string) => {
    const response = await userApi.get('/profile', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data?.data || response.data;
  },

  // Countries
  getCountries: async (lang = 'en') => {
    const TRED_API_URL = process.env.NEXT_PUBLIC_TRADING_URL || 'https://trading-api.agriguruonline.cloud';
    const res = await fetch(`${TRED_API_URL}/country?lang_code=${lang}&source=web`, {
      next: { revalidate: 86400 * 30 } // Cache for 30 days (countries don't change often)
    });
    const data = await res.json();
    return data?.data?.countries || [];
  }
};
