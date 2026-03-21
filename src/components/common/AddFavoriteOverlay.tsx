'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { useSite } from '@/context/SiteContext';
import { cn } from '@/utils/cn';
import DropdownFilter from './DropdownFilter';
import BecomeMemberModal from './BecomeMemberModal';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface AddFavoriteOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: 'product' | 'freight';
}

type DropdownEntity = {
  id: string;
  name: string;
  keywords?: string;
};

type ProductEntity = {
  id: string;
  name: string;
  category?: { id?: string; name?: string };
  country?: { id?: string; name?: string };
  tags?: string;
};

const AddFavoriteOverlay: React.FC<AddFavoriteOverlayProps> = ({
  isOpen,
  onClose,
  activeTab
}) => {
  const { t } = useTranslation();
  const router = useRouter();
  const {
    countries,
    categories,
    products,
    shippingTerms,
    shippingContainers,
    loadingPorts,
    destinationPorts,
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
    addFavoriteProduct,
    addFavoriteFreight,
  } = useSite();

  const [selectedValues, setSelectedValues] = useState<{ [key: string]: string }>({});
  const [isAdding, setIsAdding] = useState(false);
  const [categoriesWithProducts, setCategoriesWithProducts] = useState<Set<string>>(new Set());
  const [countriesWithProducts, setCountriesWithProducts] = useState<Set<string>>(new Set());
  const [isBecomeMemberModalOpen, setIsBecomeMemberModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Prevent body scroll when overlay is open
  useEffect(() => {
    if (isOpen) {
      const scrollY = window.scrollY;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%'; 
      document.body.style.overflow = 'hidden';
    } else {
      const scrollY = document.body.style.top;
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      document.body.style.overflow = '';
      if (scrollY) {
        window.scrollTo(0, parseInt(scrollY || '0') * -1);
      }
    }
    return () => {
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Initial data loading
  useEffect(() => {
    if (isOpen) {
      getCountries();
      getCategories();
      getAllProducts();
      getShippingTerms();
      getShippingContainers();
    }
  }, [isOpen, getCountries, getCategories, getAllProducts, getShippingTerms, getShippingContainers]);

  // Reset state when tab changes
  useEffect(() => {
    setSelectedValues({});
    clearLoadingPorts();
    clearDestinationPorts();
    clearShippingContainers();
    if (isOpen) getShippingContainers();
  }, [activeTab, isOpen, clearLoadingPorts, clearDestinationPorts, clearShippingContainers, getShippingContainers]);

  // Logic from Table.tsx
  useEffect(() => {
    const categorySet = new Set<string>();
    const countrySet = new Set<string>();

    if (Array.isArray(products)) {
      products.forEach((product: any) => {
        const catId = product.category?.id || product.category_id || (typeof product.category === 'string' ? product.category : null);
        if (catId) categorySet.add(catId);
        
        const countId = product.country?.id || product.country_id || (typeof product.country === 'string' ? product.country : null);
        if (countId) countrySet.add(countId);
      });
    }

    setCategoriesWithProducts(categorySet);
    setCountriesWithProducts(countrySet);
  }, [products]);

  useEffect(() => {
    if (activeTab === 'product') {
      if (selectedValues.product && selectedValues.shipBy && selectedValues.incoterm) {
        getLoadingPorts(selectedValues.product, selectedValues.shipBy, selectedValues.incoterm);
      } else {
        clearLoadingPorts();
      }
    } else {
      if (selectedValues.shipBy) {
        getLoadingPorts('0', selectedValues.shipBy, '0');
      } else {
        clearLoadingPorts();
      }
    }
  }, [activeTab, selectedValues.product, selectedValues.shipBy, selectedValues.incoterm, getLoadingPorts, clearLoadingPorts]);

  useEffect(() => {
    if (activeTab === 'product') {
      if (selectedValues.product && selectedValues.shipBy && selectedValues.port) {
        getDestinationPorts(selectedValues.product, selectedValues.shipBy, selectedValues.port);
      } else {
        clearDestinationPorts();
      }
    } else {
      if (selectedValues.shipBy && selectedValues.port) {
        getDestinationPorts('0', selectedValues.shipBy, selectedValues.port);
      } else {
        clearDestinationPorts();
      }
    }
  }, [activeTab, selectedValues.product, selectedValues.shipBy, selectedValues.port, getDestinationPorts, clearDestinationPorts]);

  const selectedIncoterm = useMemo(() => shippingTerms.find((term) => term.id === selectedValues.incoterm), [shippingTerms, selectedValues.incoterm]);
  const requiresDestinationPort = selectedIncoterm?.title?.toLowerCase() !== 'fob';

  const filteredCategoryOptions = useMemo<DropdownEntity[]>(() => {
    if (!categories || categories.length === 0) return [];
    let base = categories;
    if (categoriesWithProducts.size > 0) {
      base = categories.filter((category) => categoriesWithProducts.has(category.id));
      if (base.length === 0) base = categories;
    }
    if (!selectedValues.country) return base;

    const validCategoryIds = new Set(
      products
        .filter((product: any) => (product.country?.id || product.country_id) === selectedValues.country)
        .map((product: any) => product.category?.id || product.category_id || '')
        .filter(Boolean)
    );
    const filtered = base.filter((category) => validCategoryIds.has(category.id));
    return filtered.length > 0 ? filtered : base;
  }, [categories, categoriesWithProducts, products, selectedValues.country]);

  const filteredCountryOptions = useMemo<DropdownEntity[]>(() => {
    if (!countries || countries.length === 0) return [];
    let base = countries;
    if (countriesWithProducts.size > 0) {
      base = countries.filter((country) => countriesWithProducts.has(country.id));
      if (base.length === 0) base = countries;
    }
    if (!selectedValues.category) return base;

    const validCountryIds = new Set(
      products
        .filter((product: any) => (product.category?.id || product.category_id) === selectedValues.category)
        .map((product: any) => product.country?.id || product.country_id || '')
        .filter(Boolean)
    );
    const filtered = base.filter((country) => validCountryIds.has(country.id));
    return filtered.length > 0 ? filtered : base;
  }, [countries, countriesWithProducts, products, selectedValues.category]);

  const filteredProductOptions = useMemo<ProductEntity[]>(() => {
    if (!products || products.length === 0) return [];
    let options = products;
    if (selectedValues.category) {
      options = options.filter((product: any) => (product.category?.id || product.category_id) === selectedValues.category);
    }
    if (selectedValues.country) {
      options = options.filter((product: any) => (product.country?.id || product.country_id) === selectedValues.country);
    }
    return options;
  }, [products, selectedValues.category, selectedValues.country]);

  const handleFilterChange = useCallback((key: string, value: string) => {
    if (key === 'category') {
      setSelectedValues((prev) => ({
        ...prev,
        category: value,
        country: '',
        product: '',
        shipBy: '',
        incoterm: '',
        port: '',
        destinationPort: ''
      }));
      clearShippingContainers();
      clearLoadingPorts();
      clearDestinationPorts();
      return;
    }

    if (key === 'country') {
      setSelectedValues((prev) => ({
        ...prev,
        country: value,
        product: '',
        shipBy: '',
        incoterm: '',
        port: '',
        destinationPort: ''
      }));
      clearShippingContainers();
      clearLoadingPorts();
      clearDestinationPorts();
      return;
    }

    if (key === 'product') {
      const matchedProduct = products.find((product) => product.id === value);
      setSelectedValues((prev) => ({
        ...prev,
        product: value,
        category: matchedProduct?.category?.id || (matchedProduct as any).category_id || prev.category || '',
        country: matchedProduct?.country?.id || (matchedProduct as any).country_id || prev.country || '',
        shipBy: '',
        incoterm: '',
        port: '',
        destinationPort: ''
      }));
      clearShippingContainers();
      clearLoadingPorts();
      clearDestinationPorts();
      if (value) getShippingContainers(value);
      else getShippingContainers();
      return;
    }

    if (key === 'shipBy') {
      setSelectedValues((prev) => ({
        ...prev,
        shipBy: value,
        incoterm: '',
        port: '',
        destinationPort: ''
      }));
      clearLoadingPorts();
      clearDestinationPorts();
      return;
    }

    if (key === 'incoterm') {
      setSelectedValues((prev) => ({
        ...prev,
        incoterm: value,
        port: '',
        destinationPort: ''
      }));
      clearLoadingPorts();
      clearDestinationPorts();
      return;
    }

    if (key === 'port') {
      setSelectedValues((prev) => ({
        ...prev,
        port: value,
        destinationPort: ''
      }));
      clearDestinationPorts();
      return;
    }

    setSelectedValues((prev) => ({ ...prev, [key]: value }));
  }, [products, clearShippingContainers, clearLoadingPorts, clearDestinationPorts, getShippingContainers]);

  // Auto-selection Effect
  useEffect(() => {
    if (!isOpen) return;

    if (activeTab === 'product') {
      // Category & Country are independent but filter each other. 
      // If only one category exists total, select it.
      if (!selectedValues.category && filteredCategoryOptions.length === 1) {
        handleFilterChange('category', filteredCategoryOptions[0].id);
      }
      // If only one country exists total, select it.
      else if (!selectedValues.country && filteredCountryOptions.length === 1) {
        handleFilterChange('country', filteredCountryOptions[0].id);
      }
      // Product: if category and country selected, and only one product
      else if (selectedValues.category && selectedValues.country && !selectedValues.product && filteredProductOptions.length === 1) {
        handleFilterChange('product', filteredProductOptions[0].id);
      }
      // ShipBy
      else if (selectedValues.product && !selectedValues.shipBy && shippingContainers.length === 1) {
        handleFilterChange('shipBy', shippingContainers[0].id);
      }
      // Incoterm
      else if (selectedValues.shipBy && !selectedValues.incoterm && shippingTerms.length === 1) {
        handleFilterChange('incoterm', shippingTerms[0].id);
      }
      // Port
      else if (selectedValues.incoterm && !selectedValues.port && loadingPorts.length === 1) {
        handleFilterChange('port', loadingPorts[0].id);
      }
      // Destination Port
      else if (selectedValues.port && requiresDestinationPort && !selectedValues.destinationPort && destinationPorts.length === 1) {
        handleFilterChange('destinationPort', destinationPorts[0].id);
      }
    } else {
      // Freight tab auto-selection
      if (!selectedValues.shipBy && shippingContainers.length === 1) {
        handleFilterChange('shipBy', shippingContainers[0].id);
      } else if (selectedValues.shipBy && !selectedValues.port && loadingPorts.length === 1) {
        handleFilterChange('port', loadingPorts[0].id);
      } else if (selectedValues.port && !selectedValues.destinationPort && destinationPorts.length === 1) {
        handleFilterChange('destinationPort', destinationPorts[0].id);
      }
    }
  }, [
    isOpen,
    activeTab, 
    selectedValues, 
    filteredCategoryOptions, 
    filteredCountryOptions, 
    filteredProductOptions, 
    shippingContainers, 
    shippingTerms, 
    loadingPorts, 
    destinationPorts, 
    requiresDestinationPort,
    handleFilterChange
  ]);

  const isProductAddReady =
    !!selectedValues.category &&
    !!selectedValues.country &&
    !!selectedValues.product &&
    !!selectedValues.shipBy &&
    !!selectedValues.incoterm &&
    !!selectedValues.port &&
    (!requiresDestinationPort || !!selectedValues.destinationPort);

  const isFreightAddReady =
    !!selectedValues.shipBy &&
    !!selectedValues.port &&
    !!selectedValues.destinationPort;

  const handleAddAction = async () => {
    try {
      setIsAdding(true);
      let res;
      if (activeTab === 'product') {
        res = await addFavoriteProduct(selectedValues);
      } else {
        res = await addFavoriteFreight(selectedValues);
      }

      const isBecomeMember = 
        res?.response_indication === 'BECOME_A_MEMBER' || 
        res?.can_create === false ||
        res?.data?.response_indication === 'BECOME_A_MEMBER' ||
        res?.data?.can_create === false;

      if (isBecomeMember) {
        setModalMessage(res?.message || t('limit_reached_generic', 'You have reached your feature limit. Please become a member to add more favorites.'));
        setIsBecomeMemberModalOpen(true);
      } else {
        toast.success(t(activeTab === 'product' ? 'product_added_success' : 'freight_added_success'));
        setSelectedValues({});
        onClose();
      }
    } catch (error: any) {
      console.error('Failed to add:', error);
      toast.error(error?.message || t('failed_to_add'));
    } finally {
      setIsAdding(false);
    }
  };

  const dropdownEnabledMap = useMemo(() => {
    if (activeTab === 'freight') {
      return {
        shipBy: true,
        port: Boolean(selectedValues.shipBy),
        destinationPort: Boolean(selectedValues.port)
      };
    }
    return {
      category: true,
      country: true,
      product: true,
      shipBy: Boolean(selectedValues.product),
      incoterm: Boolean(selectedValues.shipBy),
      port: Boolean(selectedValues.incoterm),
      destinationPort: Boolean(selectedValues.port) && requiresDestinationPort
    };
  }, [activeTab, selectedValues, requiresDestinationPort]);

  if (!isOpen || !mounted) return null;

  const content = (
    <div className="fixed inset-0 z-[10000] bg-card flex flex-col h-[100dvh] w-full">
      {/* Header */}
      <div className="flex items-center h-[60px] sm:h-[70px] px-4 border-b border-gray-100 dark:border-white/10 bg-card shrink-0 relative">
        <button 
          onClick={onClose}
          className="z-10 flex items-center gap-2 text-gray-800 dark:text-white hover:text-agri-blue transition-all group"
        >
          <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full border border-gray-800 dark:border-white flex items-center justify-center group-hover:border-agri-blue transition-colors">
            <i className="fa-solid fa-chevron-left text-[10px] sm:text-xs"></i>
          </div>
          <span className="font-bold text-sm sm:text-base">{t('back', 'Back')}</span>
        </button>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <h2 className="text-lg sm:text-2xl font-black tracking-wider bg-custom-gradient bg-clip-text text-transparent"
              style={{
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}>
            {activeTab === 'product' ? t('add_product', 'Add Product') : t('add_freight', 'Add Freight')}
          </h2>
        </div>
      </div>

      {/* Main Form Content */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 hide-scrollbar bg-card">
        {activeTab === 'product' ? (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-600 dark:text-gray-400 uppercase tracking-[0.05em] ml-1">{t('category', 'Category')}</label>
              <DropdownFilter bgVariant="card"
                options={filteredCategoryOptions.map(c => ({ label: c.name, value: c.id }))}
                value={selectedValues.category || ''}
                onChange={(val) => handleFilterChange('category', val)}
                placeholder={t('select_category', 'Select Category')}
                isSearchable={true}
                isDisabled={!dropdownEnabledMap.category}
                className="h-[38px] sm:h-[42px]"
                zIndex={90}
                onClearSelection={() => handleFilterChange('category', '')}
                isActive={!selectedValues.category && dropdownEnabledMap.category}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-600 dark:text-gray-400 uppercase tracking-[0.05em] ml-1">{t('country', 'Origin')}</label>
              <DropdownFilter bgVariant="card"
                options={filteredCountryOptions.map(c => ({ label: c.name, value: c.id }))}
                value={selectedValues.country || ''}
                onChange={(val) => handleFilterChange('country', val)}
                placeholder={t('select_country', 'Select Country')}
                isSearchable={true}
                isDisabled={!dropdownEnabledMap.country}
                className="h-[38px] sm:h-[42px]"
                zIndex={80}
                onClearSelection={() => handleFilterChange('country', '')}
                isActive={!selectedValues.country && dropdownEnabledMap.country}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-600 dark:text-gray-400 uppercase tracking-[0.05em] ml-1">{t('product', 'Product Name')}</label>
              <DropdownFilter bgVariant="card"
                options={filteredProductOptions.map(p => ({ label: p.name, value: p.id }))}
                value={selectedValues.product || ''}
                onChange={(val) => handleFilterChange('product', val)}
                placeholder={t('select_product', 'Select Product')}
                isSearchable={true}
                isDisabled={!dropdownEnabledMap.product}
                className="h-[38px] sm:h-[42px]"
                zIndex={70}
                onClearSelection={() => handleFilterChange('product', '')}
                isActive={!selectedValues.product && dropdownEnabledMap.product}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-600 dark:text-gray-400 uppercase tracking-[0.05em] ml-1">{t('container', 'Logistics Type')}</label>
              <DropdownFilter bgVariant="card"
                options={shippingContainers.map(s => ({ label: s.title, value: s.id }))}
                value={selectedValues.shipBy || ''}
                onChange={(val) => handleFilterChange('shipBy', val)}
                placeholder={t('select_container', 'Select Container')}
                isDisabled={!dropdownEnabledMap.shipBy}
                className="h-[38px] sm:h-[42px]"
                zIndex={60}
                onClearSelection={() => handleFilterChange('shipBy', '')}
                isActive={!selectedValues.shipBy && dropdownEnabledMap.shipBy}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-600 dark:text-gray-400 uppercase tracking-[0.05em] ml-1">{t('incoterm', 'Shipping Term')}</label>
              <DropdownFilter bgVariant="card"
                options={shippingTerms.map(s => ({ label: s.title, value: s.id }))}
                value={selectedValues.incoterm || ''}
                onChange={(val) => handleFilterChange('incoterm', val)}
                placeholder={t('select_term', 'Select Incoterm')}
                isDisabled={!dropdownEnabledMap.incoterm}
                className="h-[38px] sm:h-[42px]"
                zIndex={50}
                onClearSelection={() => handleFilterChange('incoterm', '')}
                isActive={!selectedValues.incoterm && dropdownEnabledMap.incoterm}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-600 dark:text-gray-400 uppercase tracking-[0.05em] ml-1">{t('port_of_loading', 'Loading Port')}</label>
              <DropdownFilter bgVariant="card"
                options={loadingPorts.map(p => ({ label: p.name, value: p.id }))}
                value={selectedValues.port || ''}
                onChange={(val) => handleFilterChange('port', val)}
                placeholder={t('select_port', 'Select Port')}
                isSearchable={true}
                isDisabled={!dropdownEnabledMap.port}
                className="h-[38px] sm:h-[42px]"
                zIndex={40}
                onClearSelection={() => handleFilterChange('port', '')}
                isActive={!selectedValues.port && dropdownEnabledMap.port}
              />
            </div>

            {requiresDestinationPort && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-600 dark:text-gray-400 uppercase tracking-[0.05em] ml-1">{t('destination_port', 'Discharge Port')}</label>
                <DropdownFilter bgVariant="card"
                  options={destinationPorts.map(p => ({ label: p.name, value: p.id }))}
                  value={selectedValues.destinationPort || ''}
                  onChange={(val) => handleFilterChange('destinationPort', val)}
                  placeholder={t('select_destination', 'Select Port')}
                  isSearchable={true}
                  isDisabled={!dropdownEnabledMap.destinationPort}
                  className="h-[38px] sm:h-[42px]"
                  zIndex={30}
                  onClearSelection={() => handleFilterChange('destinationPort', '')}
                  isActive={!selectedValues.destinationPort && dropdownEnabledMap.destinationPort}
                />
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-600 dark:text-gray-400 uppercase tracking-[0.05em] ml-1">{t('container', 'Logistics Type')}</label>
              <DropdownFilter bgVariant="card"
                options={shippingContainers.map(s => ({ label: s.title, value: s.id }))}
                value={selectedValues.shipBy || ''}
                onChange={(val) => handleFilterChange('shipBy', val)}
                placeholder={t('select_container', 'Select Container')}
                isDisabled={!dropdownEnabledMap.shipBy}
                className="h-[38px] sm:h-[42px]"
                zIndex={60}
                onClearSelection={() => handleFilterChange('shipBy', '')}
                isActive={!selectedValues.shipBy && dropdownEnabledMap.shipBy}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-600 dark:text-gray-400 uppercase tracking-[0.05em] ml-1">{t('loading_port', 'Loading Port')}</label>
              <DropdownFilter bgVariant="card"
                options={loadingPorts.map(p => ({ label: p.name, value: p.id }))}
                value={selectedValues.port || ''}
                onChange={(val) => handleFilterChange('port', val)}
                placeholder={t('select_port', 'Select Loading Port')}
                isSearchable={true}
                isDisabled={!dropdownEnabledMap.port}
                className="h-[38px] sm:h-[42px]"
                zIndex={50}
                onClearSelection={() => handleFilterChange('port', '')}
                isActive={!selectedValues.port && dropdownEnabledMap.port}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-600 dark:text-gray-400 uppercase tracking-[0.05em] ml-1">{t('destination_port', 'Destination Port')}</label>
              <DropdownFilter bgVariant="card"
                options={destinationPorts.map(p => ({ label: p.name, value: p.id }))}
                value={selectedValues.destinationPort || ''}
                onChange={(val) => handleFilterChange('destinationPort', val)}
                placeholder={t('select_destination', 'Select Destination Port')}
                isSearchable={true}
                isDisabled={!dropdownEnabledMap.destinationPort}
                className="h-[38px] sm:h-[42px]"
                zIndex={40}
                onClearSelection={() => handleFilterChange('destinationPort', '')}
                isActive={!selectedValues.destinationPort && dropdownEnabledMap.destinationPort}
              />
            </div>
          </div>
        )}

        {/* Action Button and Disclaimer */}
        <div className="pt-2 space-y-4">
          <button
            disabled={isAdding || (activeTab === 'product' ? !isProductAddReady : !isFreightAddReady)}
            onClick={handleAddAction}
            className={cn(
              "w-full h-12 rounded-xl font-black flex items-center justify-center gap-3 transition-all active:scale-[0.98] uppercase tracking-[0.1em] text-[13px]",
              isProductAddReady || isFreightAddReady
                ? "bg-gradient-to-r from-[#002E52] to-[#2AAF85] text-white shadow-lg shadow-agri-blue/10 hover:shadow-agri-blue/20"
                : "bg-background dark:bg-background/60 text-[#A1A1AA] dark:text-gray-500 cursor-not-allowed border border-[#E4E4E7] dark:border-white/5 opacity-80"
            )}
          >
            {isAdding ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <i className="fa-solid fa-plus-circle text-lg"></i>
                {activeTab === 'product' ? t('add_product', 'Add Product') : t('add_freight', 'Add Freight')}
              </>
            )}
          </button>

          <div className="text-center px-4">
             <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 leading-relaxed uppercase tracking-wider">
               {t('add_favorite_disclaimer', 'By adding this to your favorites, you will receive real-time updates and notifications for any price changes or market movements related to this selection.')}
             </p>
          </div>
        </div>
      </div>

      <BecomeMemberModal 
        isOpen={isBecomeMemberModalOpen}
        onClose={() => setIsBecomeMemberModalOpen(false)}
        message={modalMessage}
        onBecomeMember={() => {
          setIsBecomeMemberModalOpen(false);
          router.push('/become-member');
        }}
      />
    </div>
  );

  return createPortal(content, document.body);
};

export default AddFavoriteOverlay;
