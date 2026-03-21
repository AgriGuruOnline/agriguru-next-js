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
    const rawData = data?.categories ?? data?.data?.categories ?? data?.data?.items ?? data?.data ?? data;
    return Array.isArray(rawData) ? rawData : [];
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

  // Dropdown Data APIs
  getCountries: async (lang = 'en') => {
    const TRED_API_URL = process.env.NEXT_PUBLIC_TRADING_URL || 'https://trading-api.agriguruonline.cloud';
    const res = await fetch(`${TRED_API_URL}/country?lang_code=${lang}&source=web`, {
      next: { revalidate: 3600 }
    });
    const data = await res.json();
    const rawData = data?.data?.countries ?? data?.data?.items ?? data?.data ?? data;
    return Array.isArray(rawData) ? rawData : [];
  },

  getAllProducts: async () => {
    const TRED_API_URL = process.env.NEXT_PUBLIC_TRADING_URL || 'https://trading-api.agriguruonline.cloud';
    const res = await fetch(`${TRED_API_URL}/product`, {
      next: { revalidate: 1800 }
    });
    const data = await res.json();
    const rawData = data?.data?.products ?? data?.data?.items ?? data?.data ?? data;
    return Array.isArray(rawData) ? rawData : [];
  },

  getShippingTerms: async () => {
    const TRED_API_URL = process.env.NEXT_PUBLIC_TRADING_URL || 'https://trading-api.agriguruonline.cloud';
    const res = await fetch(`${TRED_API_URL}/shipping-term?is_active=true`, {
      next: { revalidate: 3600 }
    });
    const data = await res.json();
    const rawData = data?.data?.shipping_term ?? data?.data?.shipping_terms ?? data?.data?.items ?? data?.data ?? data;
    return Array.isArray(rawData) ? rawData : [];
  },

  getShippingContainers: async (productId?: string) => {
    const TRED_API_URL = process.env.NEXT_PUBLIC_TRADING_URL || 'https://trading-api.agriguruonline.cloud';
    const token = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('auth-token') || '{}') : {};
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };
    if (token?.access_token) {
      headers.Authorization = `Bearer ${token.access_token}`;
    }
    
    const url = productId
      ? `${TRED_API_URL}/favorite-product/shipping-container/${productId}`
      : `${TRED_API_URL}/shipping-container?is_active=true`;
    const res = await fetch(url, {
      headers,
      next: { revalidate: 1800 }
    });
    const data = await res.json();
    
    if (productId) {
      return data?.data || [];
    } else {
      const rawData = data?.data?.shipping_container ?? data?.data?.shipping_containers ?? data?.data?.items ?? data?.data ?? data;
      return Array.isArray(rawData) ? rawData : [];
    }
  },

  getLoadingPorts: async (productId: string, shippingContainerId: string, incotermId: string) => {
    const TRED_API_URL = process.env.NEXT_PUBLIC_TRADING_URL || 'https://trading-api.agriguruonline.cloud';
    const token = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('auth-token') || '{}') : {};
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };
    if (token?.access_token) {
      headers.Authorization = `Bearer ${token.access_token}`;
    }
    
    const res = await fetch(`${TRED_API_URL}/favorite-product/loading-port/${productId}/${shippingContainerId}/${incotermId}`, {
      headers,
      next: { revalidate: 1800 }
    });
    const data = await res.json();
    const rawData = data?.data?.loading_port ?? data?.data?.loading_ports ?? data?.data?.items ?? data?.data ?? data;
    return Array.isArray(rawData) ? rawData : [];
  },

  getDestinationPorts: async (productId: string, shippingContainerId: string, loadingPortId: string) => {
    const TRED_API_URL = process.env.NEXT_PUBLIC_TRADING_URL || 'https://trading-api.agriguruonline.cloud';
    const token = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('auth-token') || '{}') : {};
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };
    if (token?.access_token) {
      headers.Authorization = `Bearer ${token.access_token}`;
    }
    
    const res = await fetch(`${TRED_API_URL}/favorite-product/destination-port/${productId}/${shippingContainerId}/${loadingPortId}`, {
      headers,
      next: { revalidate: 1800 }
    });
    const data = await res.json();
    const rawData = data?.data?.destination_port ?? data?.data?.destination_ports ?? data?.data?.items ?? data?.data ?? data;
    return Array.isArray(rawData) ? rawData : [];
  },

  // Favorite Products and Freights
  getFavoriteProducts: async (params?: { page?: number; limit?: number }) => {
    const TRED_API_URL = process.env.NEXT_PUBLIC_TRADING_URL || 'https://trading-api.agriguruonline.cloud';
    const token = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('auth-token') || '{}') : {};
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };
    if (token?.access_token) {
      headers.Authorization = `Bearer ${token.access_token}`;
    }
    
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    const res = await fetch(`${TRED_API_URL}/favorite-product?${queryParams}`, {
      headers,
      next: { revalidate: 300 }
    });
    const data = await res.json();
    
    const IMAGE_BASE_URL = process.env.NEXT_PUBLIC_IMAGE_BASE_URL || 'https://assets.agriguruonline.com/';
    const formatFlag = (flag?: string | null) => {
      if (!flag) return null;
      if (flag.startsWith('http')) return flag;
      // Remove leading slash if it exists
      const path = flag.startsWith('/') ? flag.substring(1) : flag;
      return `${IMAGE_BASE_URL}${path}`;
    };

    // Transform the data to match component expectations
    if (data?.data?.favorite_products) {
      type FavoriteProductApiItem = {
        id: string;
        category?: { name?: string };
        country?: { name?: string; flag?: string };
        product?: { name?: string; id?: string; chart_status?: boolean };
        shipping_container?: { title?: string };
        shipping_term?: { title?: string };
        loading_port?: { name?: string; country?: { flag?: string } };
        destination_port?: { name?: string; country?: { flag?: string } };
        price?: number;
        change?: number;
      };

      return {
        ...data.data,
        favorite_products: (data.data.favorite_products as FavoriteProductApiItem[]).map((item) => ({
          category: item.category?.name || '',
          id: item.id,
          country: item.country?.name || '',
          flag: formatFlag(item.country?.flag) || '',
          product: item.product?.name || '',
          shipBy: item.shipping_container?.title || '',
          incoterm: item.shipping_term?.title || '',
          port: item.loading_port?.name || '',
          destinationPort: item?.destination_port?.name || '-',
          price: `$${item.price || 0}`,
          change: `$${item.change || 0}`,
          showChart: item.product?.chart_status || false,
          productId: item.product?.id || '',
          loadingPortFlag: formatFlag(item.loading_port?.country?.flag) || null,
          destinationPortFlag: formatFlag(item?.destination_port?.country?.flag) || null
        }))
      };
    }
    return data?.data || [];
  },

  getFavoriteFreights: async (params?: { page?: number; limit?: number }) => {
    const TRED_API_URL = process.env.NEXT_PUBLIC_TRADING_URL || 'https://trading-api.agriguruonline.cloud';
    const token = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('auth-token') || '{}') : {};
    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };
    if (token?.access_token) {
      headers.Authorization = `Bearer ${token.access_token}`;
    }
    
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    const res = await fetch(`${TRED_API_URL}/favorite-freight?${queryParams}`, {
      headers,
      next: { revalidate: 300 }
    });
    const data = await res.json();
    
    const IMAGE_BASE_URL = process.env.NEXT_PUBLIC_IMAGE_BASE_URL || 'https://assets.agriguruonline.com/';
    const formatFlag = (flag?: string | null) => {
      if (!flag) return null;
      if (flag.startsWith('http')) return flag;
      const path = flag.startsWith('/') ? flag.substring(1) : flag;
      return `${IMAGE_BASE_URL}${path}`;
    };

    // Transform freight data similarly
    if (data?.data?.favorite_freights) {
      type FavoriteFreightApiItem = {
        id: string;
        shipping_container?: { title?: string };
        loading_port?: { name?: string; country?: { flag?: string } };
        destination_port?: { name?: string; country?: { flag?: string } };
        price?: number;
        change?: number;
        unit?: string;
      };

      return {
        ...data.data,
        favorite_freights: (data.data.favorite_freights as FavoriteFreightApiItem[]).map((item) => ({
          id: item.id,
          shipBy: item.shipping_container?.title || '',
          port: item.loading_port?.name || '',
          destinationPort: item.destination_port?.name || '',
          price: `$${item.price || 0}`,
          freightPMT: item.unit || '',
          change: `$${item.change || 0}`,
          showChart: true, // Assuming freights have charts
          loadingPortFlag: formatFlag(item.loading_port?.country?.flag) || null,
          destinationPortFlag: formatFlag(item.destination_port?.country?.flag) || null
        }))
      };
    }
    return data?.data || [];
  },
};

// Add create and delete methods to the apiService
export const favoriteService = {
  addFavoriteProduct: async (data: any) => {
    const TRED_API_URL = process.env.NEXT_PUBLIC_TRADING_URL || 'https://trading-api.agriguruonline.cloud';
    const authData = typeof window !== 'undefined' ? localStorage.getItem('auth-token') : null;
    const token = authData ? JSON.parse(authData) : {};
    
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token?.access_token) {
      headers.Authorization = `Bearer ${token.access_token}`;
    }
    
    const body: any = {
      category_id: data.category,
      country_id: data.country,
      product_id: data.product,
      shiping_container_id: data.shipBy,
      shipping_term_id: data.incoterm,
      loading_port_id: data.port,
      destination_port_id: data.destinationPort || ""
    };
    
    // The working API uses these query params
    const url = `${TRED_API_URL}/favorite-product?lang_code=en&source=web`;
    
    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body)
    });
    
    let responseData;
    try {
      responseData = await res.json();
    } catch (e) {
      throw new Error(`Server error (${res.status}): Please try again later.`);
    }

    const isBecomeMember = 
      responseData?.response_indication === 'BECOME_A_MEMBER' || 
      responseData?.can_create === false ||
      responseData?.data?.response_indication === 'BECOME_A_MEMBER' ||
      responseData?.data?.can_create === false;

    if (!res.ok) {
      if (isBecomeMember) return responseData;
      throw new Error(responseData.message || responseData.error || `Failed to add favorite product (${res.status})`);
    }

    if (responseData?.success === false || responseData?.status === 'error') {
      if (isBecomeMember) return responseData;
      throw new Error(responseData.message || responseData.error || 'Failed to add favorite product');
    }

    return responseData;
  },

  deleteFavoriteProduct: async (id: string) => {
    const TRED_API_URL = process.env.NEXT_PUBLIC_TRADING_URL || 'https://trading-api.agriguruonline.cloud';
    const token = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('auth-token') || '{}') : {};
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token?.access_token) headers.Authorization = `Bearer ${token.access_token}`;
    
    const res = await fetch(`${TRED_API_URL}/favorite-product/${id}`, {
      method: 'DELETE',
      headers
    });

    let responseData;
    try {
      responseData = await res.json();
    } catch (e) {
      if (!res.ok) throw new Error(`Server error (${res.status}): Please try again later.`);
      return { success: true };
    }

    if (!res.ok || responseData?.status === false || responseData?.success === false || responseData?.response_indication === 'ERROR') {
      throw new Error(responseData.message || responseData.error || `Failed to delete favorite product (${res.status})`);
    }
    return responseData;
  },

  addFavoriteFreight: async (data: any) => {
    const TRED_API_URL = process.env.NEXT_PUBLIC_TRADING_URL || 'https://trading-api.agriguruonline.cloud';
    const authData = typeof window !== 'undefined' ? localStorage.getItem('auth-token') : null;
    const token = authData ? JSON.parse(authData) : {};
    
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token?.access_token) {
      headers.Authorization = `Bearer ${token.access_token}`;
    }
    
    const body: any = {
      shiping_container_id: data.shipBy,
      loading_port_id: data.port,
      destination_port_id: data.destinationPort || ""
    };
    
    // The working API uses these query params
    const url = `${TRED_API_URL}/favorite-freight?lang_code=en&source=web`;
    
    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body)
    });
    
    let responseData;
    try {
      responseData = await res.json();
    } catch (e) {
      throw new Error(`Server error (${res.status}): Please try again later.`);
    }

    const isBecomeMember = 
      responseData?.response_indication === 'BECOME_A_MEMBER' || 
      responseData?.can_create === false ||
      responseData?.data?.response_indication === 'BECOME_A_MEMBER' ||
      responseData?.data?.can_create === false;

    if (!res.ok) {
      if (isBecomeMember) return responseData;
      throw new Error(responseData.message || responseData.error || `Failed to add favorite freight (${res.status})`);
    }

    if (responseData?.success === false || responseData?.status === 'error') {
      if (isBecomeMember) return responseData;
      throw new Error(responseData.message || responseData.error || 'Failed to add favorite freight');
    }

    return responseData;
  },

  deleteFavoriteFreight: async (id: string) => {
    const TRED_API_URL = process.env.NEXT_PUBLIC_TRADING_URL || 'https://trading-api.agriguruonline.cloud';
    const token = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('auth-token') || '{}') : {};
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token?.access_token) headers.Authorization = `Bearer ${token.access_token}`;
    
    const res = await fetch(`${TRED_API_URL}/favorite-freight/${id}`, {
      method: 'DELETE',
      headers
    });

    let responseData;
    try {
      responseData = await res.json();
    } catch (e) {
      if (!res.ok) throw new Error(`Server error (${res.status}): Please try again later.`);
      return { success: true };
    }

    if (!res.ok || responseData?.status === false || responseData?.success === false || responseData?.response_indication === 'ERROR') {
      throw new Error(responseData.message || responseData.error || `Failed to delete favorite freight (${res.status})`);
    }
    return responseData;
  }
};

Object.assign(apiService, favoriteService);
