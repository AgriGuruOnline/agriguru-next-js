import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useSite } from '@/context/SiteContext';
import { cn } from '@/utils/cn';
import DropdownFilter from './DropdownFilter';
import BecomeMemberModal from './BecomeMemberModal';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface TableHeader {
  label: string;
  key: string;
}

type TableCellValue = string | number | boolean | null | undefined;

export interface TableRow {
  id?: string | number;
  country?: string;
  flag?: string;
  category?: string;
  product?: string;
  shipBy?: string;
  incoterm?: string;
  port?: string;
  destinationPort?: string;
  price?: TableCellValue;
  freightPMT?: string;
  change?: TableCellValue;
  unit?: string;
  loadingPortFlag?: string | null;
  destinationPortFlag?: string | null;
  showChart?: boolean;
  [key: string]: TableCellValue;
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

interface DropdownOption {
  label: string;
  value: string;
  keywords?: string;
}

interface TableProps {
  tableHeaders: TableHeader[];
  tableData: TableRow[];
  activePFTab: 'product' | 'freight';
  onDelete: (id: string) => void;
  onNext: (row: TableRow) => void;
  handleChart: (row: TableRow) => void;
}

const Table: React.FC<TableProps> = ({
  tableHeaders,
  tableData,
  activePFTab,
  onDelete,
  onNext,
  handleChart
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
    deleteFavoriteProduct,
    addFavoriteFreight,
    deleteFavoriteFreight
  } = useSite();
  const [selectedValues, setSelectedValues] = useState<{ [key: string]: string }>({});
  const [isAdding, setIsAdding] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [categoriesWithProducts, setCategoriesWithProducts] = useState<Set<string>>(new Set());
  const [countriesWithProducts, setCountriesWithProducts] = useState<Set<string>>(new Set());
  const [isBecomeMemberModalOpen, setIsBecomeMemberModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState('');

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth-token') : null;
    setIsLoggedIn(!!token);
  }, []);

  useEffect(() => {
    getCountries();
    getCategories();
    getAllProducts();
    getShippingTerms();
  }, [getCountries, getCategories, getAllProducts, getShippingTerms]);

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
    setSelectedValues({});
    clearLoadingPorts();
    clearDestinationPorts();
    clearShippingContainers();
    getShippingContainers();
  }, [activePFTab, clearLoadingPorts, clearDestinationPorts, clearShippingContainers, getShippingContainers]);

  useEffect(() => {
    if (activePFTab === 'product') {
      if (selectedValues.product && selectedValues.shipBy && selectedValues.incoterm) {
        getLoadingPorts(selectedValues.product, selectedValues.shipBy, selectedValues.incoterm);
      } else {
        clearLoadingPorts();
      }
    } else {
      // For freight, product and incoterm are not used, pass '0' or appropriate dummy
      if (selectedValues.shipBy) {
        getLoadingPorts('0', selectedValues.shipBy, '0');
      } else {
        clearLoadingPorts();
      }
    }
  }, [activePFTab, selectedValues.product, selectedValues.shipBy, selectedValues.incoterm, getLoadingPorts, clearLoadingPorts]);

  useEffect(() => {
    if (activePFTab === 'product') {
      if (selectedValues.product && selectedValues.shipBy && selectedValues.port) {
        getDestinationPorts(selectedValues.product, selectedValues.shipBy, selectedValues.port);
      } else {
        clearDestinationPorts();
      }
    } else {
      // For freight, product is not used
      if (selectedValues.shipBy && selectedValues.port) {
        getDestinationPorts('0', selectedValues.shipBy, selectedValues.port);
      } else {
        clearDestinationPorts();
      }
    }
  }, [activePFTab, selectedValues.product, selectedValues.shipBy, selectedValues.port, getDestinationPorts, clearDestinationPorts]);

  useEffect(() => {
    const selectedTerm = shippingTerms.find((term) => term.id === selectedValues.incoterm);
    if (
      selectedTerm?.title?.toLowerCase() === 'fob' &&
      selectedValues.destinationPort
    ) {
      setSelectedValues((prev) => ({ ...prev, destinationPort: '' }));
      // Do not clear loading ports or destination ports here as it might affect the dropdown options
    }
  }, [selectedValues.destinationPort, selectedValues.incoterm, shippingTerms]);

  const filteredCategoryOptions = useMemo<DropdownEntity[]>(() => {
    if (!categories || categories.length === 0) return [];
    
    let base = categories;
    if (categoriesWithProducts.size > 0) {
      base = categories.filter((category) => categoriesWithProducts.has(category.id));
      // Fallback if filtering results in nothing but we have categories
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
      // Fallback if filtering results in nothing but we have countries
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
    
    // Fallback to all products if specific filters result in nothing (unless we really want strict filtering)
    if (options.length === 0 && (selectedValues.category || selectedValues.country)) {
       // Only fallback if the user is not actively trying to find something specific that doesn't exist
       // Actually, for adding new favorite, showing everything when filter returns nothing might be confusing,
       // but "no data" is worse. However, let's keep it strict for products but not for categories/countries.
    }
    
    return options;
  }, [products, selectedValues.category, selectedValues.country]);

  const categoryDropdownOptions = useMemo(() => {
    return (filteredCategoryOptions || []).map((category: any) => ({
      label: category.name || category.title || category.label || '',
      value: String(category.id || category._id || category.value || ''),
      keywords: category.keywords || category.slug || ''
    })).filter(opt => opt.value);
  }, [filteredCategoryOptions]);

  const countryDropdownOptions = useMemo(() => {
    return (filteredCountryOptions || []).map((country: any) => ({
      label: country.name || country.title || country.label || '',
      value: String(country.id || country._id || country.value || '')
    })).filter(opt => opt.value);
  }, [filteredCountryOptions]);

  const productDropdownOptions = useMemo(() => {
    return (filteredProductOptions || []).map((product: any) => ({
      label: product.name || product.title || product.label || '',
      value: String(product.id || product._id || product.value || ''),
      keywords: product.tags || ''
    })).filter(opt => opt.value);
  }, [filteredProductOptions]);

  const shippingContainerOptions = useMemo(() => {
    return (shippingContainers || []).map((item: any) => ({ 
      label: item.title || item.name || item.label || '', 
      value: String(item.id || item._id || item.value || '') 
    })).filter(opt => opt.value);
  }, [shippingContainers]);

  const shippingTermOptions = useMemo(() => {
    return (shippingTerms || []).map((item: any) => ({ 
      label: item.title || item.name || item.label || '', 
      value: String(item.id || item._id || item.value || '') 
    })).filter(opt => opt.value);
  }, [shippingTerms]);

  const loadingPortOptions = useMemo(() => {
    return (loadingPorts || []).map((item: any) => ({ 
      label: item.name || item.title || item.label || '', 
      value: String(item.id || item._id || item.value || ''), 
      keywords: item.keywords 
    })).filter(opt => opt.value);
  }, [loadingPorts]);

  const destinationPortOptions = useMemo(() => {
    return (destinationPorts || []).map((item: any) => ({
      label: item.name || item.title || item.label || '',
      value: String(item.id || item._id || item.value || ''),
      keywords: item.keywords
    })).filter(opt => opt.value);
  }, [destinationPorts]);

  const dropdownOptionsMap: { [key: string]: { label: string; value: string; keywords?: string }[] } = useMemo(() => {
    return {
      category: categoryDropdownOptions,
      country: countryDropdownOptions,
      product: productDropdownOptions,
      shipBy: shippingContainerOptions,
      incoterm: shippingTermOptions,
      port: loadingPortOptions,
      destinationPort: destinationPortOptions
    };
  }, [
    categoryDropdownOptions,
    countryDropdownOptions,
    productDropdownOptions,
    shippingContainerOptions,
    shippingTermOptions,
    loadingPortOptions,
    destinationPortOptions
  ]);

  const dropdownEnabledMap = useMemo<Record<string, boolean>>(() => {
    if (activePFTab === 'freight') {
      return {
        category: false,
        country: false,
        product: false,
        shipBy: true,
        incoterm: false,
        port: Boolean(selectedValues.shipBy),
        destinationPort: Boolean(selectedValues.port)
      };
    }

    const selectedIncoterm = shippingTerms.find((term) => term.id === selectedValues.incoterm);
    const requiresDestinationPort = selectedIncoterm?.title?.toLowerCase() !== 'fob';

    return {
      category: true,
      country: true,
      product: true,
      shipBy: Boolean(selectedValues.product),
      incoterm: Boolean(selectedValues.shipBy),
      port: Boolean(selectedValues.incoterm),
      destinationPort: Boolean(selectedValues.port) && requiresDestinationPort
    };
  }, [
    activePFTab,
    selectedValues.product,
    selectedValues.shipBy,
    selectedValues.incoterm,
    selectedValues.port
  ]);

  // We should NOT filter the table data based on the "add new" dropdown values.
  // The dropdowns in the header are for selecting parameters for a NEW favorite,
  // not for filtering existing ones.
  const filteredData = tableData;

  const handleFilterChange = useCallback(
    (key: string, value: string) => {
      if (key === 'category') {
        const validCountryIds = new Set(
          products
            .filter((product) => (product.category?.id || (product as any).category_id) === value)
            .map((product) => product.country?.id || (product as any).country_id || '')
            .filter(Boolean)
        );
        setSelectedValues((prev) => {
          const nextCountry = validCountryIds.has(prev.country) ? prev.country : '';
          return {
            ...prev,
            category: value,
            country: nextCountry,
            product: '',
            shipBy: '',
            incoterm: '',
            port: '',
            destinationPort: ''
          };
        });
        clearShippingContainers();
        clearLoadingPorts();
        clearDestinationPorts();
        return;
      }

      if (key === 'country') {
        const validCategoryIds = new Set(
          products
            .filter((product) => (product.country?.id || (product as any).country_id) === value)
            .map((product) => product.category?.id || (product as any).category_id || '')
            .filter(Boolean)
        );
        setSelectedValues((prev) => {
          const nextCategory = validCategoryIds.has(prev.category) ? prev.category : '';
          return {
            ...prev,
            country: value,
            category: nextCategory,
            product: '',
            shipBy: '',
            incoterm: '',
            port: '',
            destinationPort: ''
          };
        });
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
        if (value) {
          getShippingContainers(value);
        } else {
          getShippingContainers();
        }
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
    },
    [products, clearShippingContainers, clearLoadingPorts, clearDestinationPorts, getShippingContainers]
  );

  useEffect(() => {
    Object.entries(dropdownOptionsMap).forEach(([key, options]) => {
      if (!dropdownEnabledMap[key]) return;
      if (options.length !== 1) return;
      const singleValue = options[0].value;
      if (singleValue && selectedValues[key] !== singleValue) {
        handleFilterChange(key, singleValue);
      }
    });
  }, [dropdownOptionsMap, dropdownEnabledMap, selectedValues, handleFilterChange]);

  const selectedIncoterm = shippingTerms.find((term) => term.id === selectedValues.incoterm);
  const requiresDestinationPort = selectedIncoterm?.title?.toLowerCase() !== 'fob';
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

  return (
    <div className="w-full relative">
      <div className="w-full">
        <table className="w-full border-separate border-spacing-y-1.5 table-fixed">
          {/* Table Headers with Dropdowns */}
          <thead className="text-[14px] xl:text-[16px] text-gray-500 dark:text-gray-400 font-bold relative z-20">
            <tr className="h-8">
              {tableHeaders
                .map((header, index) => {
                  const dropdownKey = header.key;
                  const dropdownEnabled = Boolean(dropdownEnabledMap[dropdownKey]);
                  const dropdownValue = selectedValues[dropdownKey] || '';

                  return (
                    <th
                      key={index}
                      className={cn(
                        "text-left font-semibold first:pl-0 last:pr-0 px-0.5 pb-2 transition-all duration-300",
                        header.key === 'category' && "w-[95px] xl:w-[110px]",
                        header.key === 'country' && "w-[90px] xl:w-[105px]",
                        header.key === 'product' && "w-[130px] xl:w-[150px]",
                        header.key === 'shipBy' && "w-[85px] xl:w-[95px]",
                        header.key === 'incoterm' && "w-[80px] xl:w-[90px]",
                        header.key === 'port' && "w-[115px] xl:w-[135px]",
                        header.key === 'destinationPort' && "w-[115px] xl:w-[135px]",
                        (header.key === 'price' || header.key === 'freightPMT') && "w-[75px] xl:w-[85px]",
                        header.key === 'change' && "w-[75px] xl:w-[85px]",
                        header.key === 'chart' && "w-[45px] xl:w-[55px]",
                        header.key === '' && "w-[95px] xl:w-[120px]"
                      )}
                    >
                      <div className="relative">
                        {/* Static headers for price, change, chart */}
                        {['price', 'change', 'chart', 'freightPMT'].includes(header.key) ? (
                          <div className="flex items-center justify-center w-full h-[42px] lg:h-[48px] px-1 bg-card border border-white/20 dark:border-white/5 rounded-md transition-all duration-500">
                            <span className="text-gray-500 dark:text-gray-400 font-bold uppercase tracking-tighter text-[14px] xl:text-[15px]">
                              {header.label}
                            </span>
                          </div>
                        ) : header.key === '' ? (
                          // Add button
                          <div className="flex justify-center w-full">
                            <button
                              className="w-full h-[38px] lg:h-[42px] bg-gradient-to-r from-[#002E52] to-[#2AAF85] text-white font-black rounded-lg flex items-center justify-center gap-1 shadow-md shadow-[#2AAF85]/10 hover:brightness-110 active:scale-95 transition-all duration-300 disabled:opacity-40 cursor-pointer"
                              disabled={isAdding || (activePFTab === 'product' ? !isProductAddReady : !isFreightAddReady)}
                              onClick={async () => {
                                  try {
                                    setIsAdding(true);
                                    let res;
                                    if (activePFTab === 'product') {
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
                                      if (activePFTab === 'product') {
                                        toast.success(t('product_added_success', 'Product added to favorites successfully!'));
                                      } else {
                                        toast.success(t('freight_added_success', 'Freight added to favorites successfully!'));
                                      }
                                      setSelectedValues({});
                                      clearShippingContainers();
                                      clearLoadingPorts();
                                      clearDestinationPorts();
                                      getShippingContainers();
                                    }
                                  } catch (error: any) {
                                  console.error('Failed to add favorite:', error);
                                  // Extract message from error
                                  const errorMsg = error?.message || t('failed_to_add', 'Failed to add. Please try again.');
                                  toast.error(errorMsg, {
                                    duration: 5000,
                                  });
                                } finally {
                                  setIsAdding(false);
                                }
                              }}
                            >
                              {isAdding ? (
                                <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                              ) : (
                                <span className="text-[14px] uppercase tracking-tighter">
                                  {activePFTab === 'freight' ? t('add', 'Add') : t('add', 'Add')}
                                </span>
                              )}
                            </button>
                          </div>
                        ) : (
                          <DropdownFilter
                            options={dropdownOptionsMap[dropdownKey] || []}
                            value={dropdownValue}
                            onChange={(value) => handleFilterChange(dropdownKey, value)}
                            placeholder={header.label}
                            isSearchable={true}
                            className={cn(
                              "w-full h-[42px] lg:h-[48px] appearance-none"
                            )}
                            isDisabled={!dropdownEnabled}
                            onClearSelection={() => handleFilterChange(dropdownKey, '')}
                          />
                        )}
                      </div>
                    </th>
                  );
                })}
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="">
            {filteredData.length > 0 ? (
              filteredData.map((row, rowIndex) => (
                <tr
                  key={row.id || rowIndex}
                  className="group relative bg-card border-none transition-all duration-500 cursor-pointer h-[50px] lg:h-[60px] hover:bg-card/80 active:scale-[0.995] active:bg-card/90 shadow-sm"
                  onClick={() => handleChart(row)}
                >
                  {tableHeaders
                    .map((header, colIndex, filteredHeaders) => {
                      const cellValue = row[header.key];
                      const displayTitle = (header.key && !['chart', ''].includes(header.key)) ? String(cellValue || '-') : undefined;

                      return (
                      <td
                        key={colIndex}
                        title={displayTitle}
                        className={cn(
                          "px-1 xl:px-2 py-1.5 text-center transition-all duration-200 relative",
                          colIndex === 0 && "rounded-l-xl pl-1 xl:pl-2",
                          colIndex === filteredHeaders.length - 1 && "rounded-r-xl pr-1 xl:pr-2",
                          (header.key === 'country' || header.key === 'product' || header.key === 'port' || header.key === 'destinationPort') && "text-left"
                        )}
                      >

                        {/* Hover Accent Line */}
                        {colIndex === 0 && (
                          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[4px] h-0 group-hover:h-3/4 bg-agri-blue transition-all duration-300 rounded-r-full" />
                        )}

                        {header.key === 'change' ? (
                          <div className={cn(
                            "inline-flex items-center gap-1.5 font-bold tabular-nums text-[14px]",
                            String(row[header.key]).includes('-')
                              ? "text-red-500"
                              : "text-emerald-500"
                          )}>
                            <i className={cn(
                              "fa-solid text-[10px]",
                              String(row[header.key]).includes('-') ? "fa-caret-down" : "fa-caret-up"
                            )}></i>
                            {String(row[header.key]).includes('-') ? '-' : '+'}${Math.round(parseFloat(String(row[header.key]).replace(/[^0-9.]/g, '')) || 0)}
                          </div>
                        ) : header.key === 'price' || header.key === 'freightPMT' ? (
                          <span className="font-bold text-gray-900 dark:text-white text-[14px] xl:text-[16px] tracking-tight tabular-nums">
                            ${Math.round(parseFloat(String(row[header.key]).replace(/[^0-9.]/g, '')) || 0)}
                          </span>
                        ) : header.key === 'chart' ? (
                          <div className="flex justify-center">
                            <button
                              className="text-agri-blue hover:scale-110 transition-all duration-300"
                              onClick={(e) => { e.stopPropagation(); handleChart(row); }}
                            >
                              <i className="fa-solid fa-chart-line text-[12px] xl:text-[14px]"></i>
                            </button>
                          </div>
                        ) : header.key === '' ? (
                          <div className="flex gap-1 xl:gap-2 justify-center items-center">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onNext(row);
                              }}
                              className="bg-[#eaeaea] dark:bg-[#000000] text-gray-900 dark:text-white px-2 xl:px-3 py-1.5 rounded-full font-black text-[11px] xl:text-[14px] hover:shadow-md hover:scale-105 active:scale-95 transition-all shadow-sm whitespace-nowrap uppercase tracking-tight border border-gray-200 dark:border-white/10"
                            >
                              {isLoggedIn ? t('sell', 'Sell') : t('buy_sell', 'Buy/Sell')}
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onDelete(String(row.id || rowIndex));
                              }}
                              className="w-6 h-6 flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-background rounded-full transition-all duration-300"
                              title={t('delete', 'Delete')}
                            >
                              <i className="fa-regular fa-trash-can text-[12px]"></i>
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 xl:gap-1.5 max-w-full">
                            {header.key === 'country' && row.flag && (
                              <div className="w-3 h-2 xl:w-3.5 xl:h-2.5 overflow-hidden rounded-[1px] flex-shrink-0">
                                <img src={String(row.flag)} className="w-full h-full object-cover" alt="" />
                              </div>
                            )}
                            {header.key === 'port' && row.loadingPortFlag && (
                              <div className="w-3 h-2 xl:w-3.5 xl:h-2.5 overflow-hidden rounded-[1px] flex-shrink-0">
                                <img src={String(row.loadingPortFlag)} className="w-full h-full object-cover" alt="" />
                              </div>
                            )}
                            {header.key === 'destinationPort' && row.destinationPortFlag && (
                              <div className="w-3 h-2 xl:w-3.5 xl:h-2.5 overflow-hidden rounded-[1px] flex-shrink-0">
                                <img src={String(row.destinationPortFlag)} className="w-full h-full object-cover" alt="" />
                              </div>
                            )}
                            <span 
                              className="truncate block font-bold text-gray-700 dark:text-gray-300 text-[14px] uppercase tracking-tight"
                            >
                              {row[header.key] || '-'}
                            </span>
                          </div>
                        )}
                      </td>
                    )})}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={tableHeaders.length} className="py-2 px-0 text-center">
                  <div className="w-full flex flex-col items-center justify-center py-2 opacity-60">
                    <i className={cn(
                      "fa-solid text-agri-blue/40 text-xl mb-1",
                       activePFTab === 'product' ? "fa-box-open" : "fa-ship"
                     )}></i>
                     <p className="text-gray-900 dark:text-white font-bold text-[14px] uppercase tracking-widest mb-1">
                        {activePFTab === 'product' 
                          ? t('no_favorite_products', 'No Favorite Products')
                          : t('no_favorite_freights', 'No Favorite Freights')
                        }
                     </p>
                     <p className="text-gray-500 dark:text-gray-400 font-medium text-[12px]">
                        {activePFTab === 'product' 
                          ? t('add_product_instruction', 'Select filters above to add products')
                          : t('add_freight_instruction', 'Select filters above to add freight routes')
                        }
                     </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
      <BecomeMemberModal 
        isOpen={isBecomeMemberModalOpen}
        onClose={() => setIsBecomeMemberModalOpen(false)}
        message={modalMessage}
        onBecomeMember={() => {
          setIsBecomeMemberModalOpen(false);
          router.push('/become-member');
        }}
        onCheckout={(plan) => {
          setIsBecomeMemberModalOpen(false);
          router.push(`/become-member?plan=silver&billing=${plan}`);
        }}
        onViewPlans={() => {
          setIsBecomeMemberModalOpen(false);
          router.push('/become-member#plans');
        }}
      />
    </div>
  );
};

export default Table;
