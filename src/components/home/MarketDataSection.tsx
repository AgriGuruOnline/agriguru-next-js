'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/utils/cn';
import { useSite } from '@/context/SiteContext';
import SectionTitle from '../common/SectionTitle';
import Button from '../common/Button';
import Table, { TableRow } from '../common/Table';
import MarketRateCard from '../common/MarketRateCard';
import AddFavoriteOverlay from '../common/AddFavoriteOverlay';
import { toast } from 'sonner';
import { TriangleAlert } from 'lucide-react';
import ConfirmationDialog from '../common/ConfirmationDialog';

type TabType = 'product' | 'freight';

interface MarketData {
  id?: string;
  commodity: string;
  price: number;
  change: number;
  unit: string;
  location: string;
  date: string;
  flag?: string;
  loadingPortFlag?: string;
  destinationPortFlag?: string;
}

interface MarketDataSectionProps {
  marketData: MarketData[];
  isLoading?: boolean;
}

type MobileEntry = MarketData | TableRow;

const MarketDataSection: React.FC<MarketDataSectionProps> = React.memo(({
  marketData,
  isLoading = false
}) => {
  const { t } = useTranslation();
  const { favoriteProducts, favoriteFreights, getFavoriteProducts, getFavoriteFreights, deleteFavoriteProduct, deleteFavoriteFreight } = useSite();
  const [activeTab, setActiveTab] = useState<TabType>('product');
  const [showWarningPopup, setShowWarningPopup] = useState(false);
  const [popupDirection, setPopupDirection] = useState<'up' | 'down'>('up');
  const [isAddOverlayOpen, setIsAddOverlayOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const warningTriggerRef = React.useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Load favorite products and freights - fetch slightly more to determine if "View More" should show
    getFavoriteProducts({ page: 1, limit: 10 });
    getFavoriteFreights({ page: 1, limit: 10 });
  }, [getFavoriteProducts, getFavoriteFreights]);

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
  };

  const tableHeaders = useMemo(() => {
    if (activeTab === 'product') {
      return [
        { label: t('category'), key: 'category' },
        { label: t('country'), key: 'country' },
        { label: t('product'), key: 'product' },
        { label: t('shipBy'), key: 'shipBy' },
        { label: t('incoterm'), key: 'incoterm' },
        { label: t('pol'), key: 'port' },
        { label: t('pod'), key: 'destinationPort' },
        { label: t('pricePmt'), key: 'price' },
        { label: t('change'), key: 'change' },
        { label: t('chart'), key: 'chart' },
        { label: '', key: '' }
      ];
    } else {
      return [
        { label: t('shipBy'), key: 'shipBy' },
        { label: t('loading_port'), key: 'port' },
        { label: t('destination_port'), key: 'destinationPort' },
        { label: t('freight'), key: 'price' },
        { label: t('freightPMT'), key: 'freightPMT' },
        { label: t('change'), key: 'change' },
        { label: t('chart'), key: 'chart' },
        { label: '', key: '' }
      ];
    }
  }, [activeTab, t]);

  // Table data based on active tab - always limit to 4 for home screen
  const tableData = useMemo<TableRow[]>(() => {
    if (activeTab === 'product') {
      return favoriteProducts.slice(0, 4).map((item) => ({
        ...item,
        showChart: true
      })) as TableRow[];
    } else {
      return favoriteFreights.slice(0, 4).map((item) => ({
        ...item,
        showChart: true
      })) as TableRow[];
    }
  }, [activeTab, favoriteProducts, favoriteFreights]);

  // Determine if we should show the View More button
  const showViewMore = useMemo(() => {
    if (activeTab === 'product') {
      return favoriteProducts.length > 4;
    } else {
      return favoriteFreights.length > 4;
    }
  }, [activeTab, favoriteProducts, favoriteFreights]);

  const handleDelete = (id: string) => {
    setItemToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    
    try {
      if (activeTab === 'product') {
        await deleteFavoriteProduct(itemToDelete);
        toast.success(t('product_deleted_success', 'Product removed from favorites.'));
      } else {
        await deleteFavoriteFreight(itemToDelete);
        toast.success(t('freight_deleted_success', 'Freight removed from favorites.'));
      }
    } catch (error: any) {
      console.error('Failed to delete favorite:', error);
      toast.error(error?.message || t('failed_to_delete', 'Failed to remove. Please try again.'));
    } finally {
      setItemToDelete(null);
      setIsDeleteDialogOpen(false);
    }
  };

  const handleNext = (row: TableRow) => {
    console.log('Handle inquiry:', row);
    // Handle inquiry logic
  };

  const handleChart = (row: TableRow) => {
    console.log('Show chart for:', row);
    // Handle chart logic
  };

  const handleWarningToggle = () => {
    setPopupDirection('down');
    setShowWarningPopup(!showWarningPopup);
  };

  // Memoize mobile cards - fallback to tableData if marketData is empty
  const mobileCards = useMemo(() => {
    const dataToDisplay: MobileEntry[] = marketData.length > 0 ? marketData : tableData;
    return dataToDisplay.map((item, idx) => {
      const getVal = (obj: any, keys: string[]) => {
        for (const key of keys) {
          if (obj[key] !== undefined) return obj[key];
        }
        return '';
      };

      const price = typeof item.price === 'string'
        ? parseFloat(item.price.replace(/[^0-9.]/g, ''))
        : typeof item.price === 'number'
          ? item.price
          : 0;

      const change = typeof item.change === 'string'
        ? parseFloat(item.change.replace(/[^0-9.]/g, ''))
        : typeof item.change === 'number'
          ? item.change
          : 0;

      return (
        <MarketRateCard
          key={(item as any).id || `${getVal(item, ['commodity', 'product', 'name', 'loadingPort'])}-${idx}`}
          onDelete={handleDelete}
          rate={{
            id: (item as any).id,
            commodity: String(getVal(item, ['commodity', 'product', 'name', 'loadingPort'])),
            price: price,
            change: change,
            unit: String(getVal(item, ['unit', 'freightPMT']) || 'USD'),
            location: String(getVal(item, ['country', 'location', 'port'])),
            flag: String((item as any).flag || (item as any).countryFlag || (item as any).loadingPortFlag || ''),
            category: String(getVal(item, ['category'])),
            shipBy: String(getVal(item, ['shipBy'])),
            incoterm: String(getVal(item, ['incoterm']) || (activeTab === 'freight' ? 'RATE' : 'CIF')),
            pol: String(getVal(item, ['port', 'loadingPort'])),
            pod: String(getVal(item, ['destinationPort'])),
            polFlag: String((item as any).loadingPortFlag || ''),
            podFlag: String((item as any).destinationPortFlag || '')
          }}
        />
      );
    });
  }, [marketData, tableData]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-agri-blue/20 rounded-full"></div>
          <div className="w-16 h-16 border-4 border-agri-blue border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-0.5 sm:py-1 w-full relative group">
      {/* Decorative background elements - made more subtle */}
      <div className="absolute top-0 right-1/4 -z-10 w-[400px] h-[400px] bg-agri-blue/5 blur-[120px] rounded-full pointer-events-none transition-colors duration-1000"></div>
      <div className="absolute bottom-0 left-1/4 -z-10 w-[350px] h-[350px] bg-agri-success/5 blur-[120px] rounded-full pointer-events-none transition-colors duration-1000"></div>      

      <div className="w-full flex flex-col items-center">
        {/* Added Section Title for a more proper 'First Section' feel */}
        <div className="mb-2 sm:mb-4 lg:mb-2 w-full max-w-4xl px-3 text-center">
          <SectionTitle 
            title={t('agriguru_online', 'AgriGuru Online')}
            highlightedWords={['AgriGuru Online', 'AgriGuru', 'Online', t('agriguru_online', 'AgriGuru Online')]}
            align="center"
          />
        </div>

        {/* Simplified Tab Switcher - Following layering logic Layer 1 on Layer 0 */}
        <div className="flex w-full bg-card rounded-xl sm:rounded-2xl p-1.5 sm:p-1 mb-3 sm:mb-6 border border-white/20 dark:border-white/5 transition-all duration-500 shadow-sm overflow-hidden">
          <button
            onClick={() => handleTabChange('product')}
            className={cn(
              "flex-1 px-2 py-3 sm:py-3.5 rounded-lg sm:rounded-xl text-[12px] sm:text-[15px] font-bold transition-all duration-300 flex items-center justify-center gap-1.5 sm:gap-3 uppercase tracking-wider whitespace-nowrap",
              activeTab === 'product'
                ? "bg-agri-blue text-white shadow-lg shadow-agri-blue/20"
                : "text-gray-500 dark:text-gray-400 bg-background/50 dark:bg-background/20 lg:bg-background lg:dark:bg-background hover:bg-background dark:hover:bg-background/40"
            )}
          >
            <i className={cn("fa-solid fa-box-open text-[11px] sm:text-sm", activeTab === 'product' && "animate-pulse")}></i>
            <span className="truncate">{t('product_price', 'Product Price')}</span>
          </button>
          <button
            onClick={() => handleTabChange('freight')}
            className={cn(
              "flex-1 px-2 py-3 sm:py-3.5 rounded-lg sm:rounded-xl text-[12px] sm:text-[15px] font-bold transition-all duration-300 flex items-center justify-center gap-1.5 sm:gap-3 uppercase tracking-wider whitespace-nowrap",
              activeTab === 'freight'
                ? "bg-agri-blue text-white shadow-lg shadow-agri-blue/20"
                : "text-gray-500 dark:text-gray-400 bg-background/50 dark:bg-background/20 lg:bg-background lg:dark:bg-background hover:bg-background dark:hover:bg-background/40"
            )}
          >
            <i className={cn("fa-solid fa-ship text-[11px] sm:text-sm", activeTab === 'freight' && "animate-pulse")}></i>
            <span className="truncate">{t('freight_rate', 'Freight Rate')}</span>
          </button>
        </div>

        {/* Main Content Area */}
        <div className="w-full transition-all duration-500">
          {/* Mobile Card View */}
          <div className="block lg:hidden mb-6">
            {mobileCards.length > 0 ? (
              <div className="flex flex-col gap-1.5 sm:gap-2 px-0">
                {mobileCards}
              </div>
            ) : (
              <div className="w-full py-12 flex flex-col items-center justify-center gap-2 bg-card rounded-[32px] border border-gray-100 dark:border-white/5 shadow-sm">
                <i className={cn(
                  "fa-solid text-agri-blue/20 text-4xl mb-2",
                  activeTab === 'product' ? "fa-box-open" : "fa-ship"
                )}></i>
                <p className="text-gray-400 font-bold text-sm uppercase tracking-widest">
                  {activeTab === 'product' 
                    ? t('no_favorite_products', 'No Favorite Products')
                    : t('no_favorite_freights', 'No Favorite Freights')
                  }
                </p>
              </div>
            )}
          </div>

          {/* Desktop Table Container */}
          <div className="hidden lg:block relative group/table px-0">
            <div className="absolute inset-0 bg-agri-blue/5 blur-[100px] rounded-full opacity-0 group-hover/table:opacity-100 transition-opacity duration-1000 -z-10"></div>
            <Table
              activePFTab={activeTab}
              tableHeaders={tableHeaders}
              tableData={tableData}
              onDelete={handleDelete}
              onNext={handleNext}
              handleChart={handleChart}
            />
          </div>

          {/* Bottom Controls - Responsive Layout */}
          <div className="mt-6 sm:mt-8 w-full">
            {/* Mobile/Tablet Layout (up to lg) - Fixed order as per user request */}
            <div className="lg:hidden flex items-center justify-center w-full gap-1 sm:gap-4 px-0">
              {/* Left: Inquiry Button */}
              <Button
                variant="primary"
                onClick={() => console.log(activeTab === 'product' ? 'Inquiry_Offer clicked' : 'Freight inquiry clicked')}
                className="flex-1 min-w-0 h-10 rounded-xl font-bold text-[11px] sm:text-[14px] uppercase tracking-tighter sm:tracking-wider flex items-center justify-center shadow-lg shadow-agri-blue/10 whitespace-nowrap pl-0"
              >
                {/* Icon removed for professional look & to prevent wrapping */}
                <span className="truncate">
                  {activeTab === 'product' ? t('Inquiry_Offer', 'Inquiry/Offer') : t('freight_inquiry', 'Inquiry')}
                </span>
              </Button>

              {/* Center: Triangle Icon */}
              <div className="flex items-center justify-center flex-shrink-0 self-center">
                <button 
                  onClick={handleWarningToggle}
                  className="flex items-center justify-center text-gray-900 dark:text-white transition-transform active:scale-90 px-0.5 hover:text-agri-blue"
                  title="Market Rate Disclaimer"
                >
                  <TriangleAlert className="w-6 h-6 sm:w-7 sm:h-7 stroke-[1.5]" />
                </button>

                {/* Mobile Warning Popup */}
                {showWarningPopup && (
                  <div className="fixed inset-x-4 bottom-24 z-[100] animate-in fade-in zoom-in-95 slide-in-from-bottom-5 duration-300">
                    <div className="relative bg-card border border-gray-100 dark:border-white/10 rounded-[24px] p-5 shadow-2xl backdrop-blur-xl max-w-[320px] mx-auto">
                      <div className="flex flex-col items-center text-center">
                        <div className="w-10 h-10 rounded-full bg-agri-blue/10 flex items-center justify-center mb-3">
                          <TriangleAlert className="w-5 h-5 stroke-[1.5] text-agri-blue" />
                        </div>
                        <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-1.5">{t('standard_market_rate')}</h3>
                        <p className="text-gray-500 dark:text-gray-400 text-[13px] leading-relaxed mb-5 font-medium">{t('standard_market_rate_disclaimer')}</p>
                        <button onClick={() => setShowWarningPopup(false)} className="w-full bg-agri-blue text-white text-[13px] font-bold py-2.5 rounded-xl shadow-lg hover:brightness-110 active:scale-95 transition-all uppercase tracking-widest">
                          {t('got_it')}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Right: Add Product Button */}
              <Button
                variant="gradient"
                onClick={() => setIsAddOverlayOpen(true)}
                className="flex-1 min-w-0 h-10 rounded-xl font-bold text-[11px] sm:text-[14px] uppercase tracking-tighter sm:tracking-wider flex items-center justify-center gap-0.5 sm:gap-2 shadow-lg shadow-agri-blue/10 whitespace-nowrap pr-0"
              >
                <i className="fa-solid fa-plus-circle text-xs sm:text-sm"></i>
                <span className="truncate">
                  {activeTab === 'product' ? t('add_product', 'Add Product') : t('add_freight', 'Add Freight')}
                </span>
              </Button>
            </div>

            {/* Laptop/Desktop Layout (lg and above) */}
            <div className="hidden lg:flex items-center justify-between w-full gap-4 px-0">
              {/* Left side: Inquiry/Offer */}
              <div className="flex-1 flex justify-start">
                <Button
                  variant="outline"
                  onClick={() => console.log('Inquiry/Offer clicked')}
                  className="min-w-[180px] xl:min-w-[220px] h-12 rounded-xl bg-card text-gray-900 dark:text-white border border-gray-100 dark:border-white/5 font-bold text-sm uppercase tracking-widest hover:border-agri-blue hover:text-agri-blue transition-all duration-300 flex items-center justify-center gap-2 shadow-sm whitespace-nowrap"
                >
                  {t('Inquiry_Offer', 'Inquiry/Offer')}
                </Button>
              </div>

              {/* Center: Warning Triangle */}
              <div className="flex-shrink-0 flex justify-center">
                <div className="relative group/warning">
                  <button 
                    ref={warningTriggerRef}
                    onClick={handleWarningToggle}
                    className="flex items-center justify-center text-gray-900 dark:text-white hover:text-agri-blue transition-all duration-300 active:scale-95 px-4"
                    title="Market Rate Disclaimer"
                  >
                    <TriangleAlert className="w-8 h-8 stroke-[1.2] opacity-80" />
                  </button>

                  {/* Desktop Warning Popup */}
                  {showWarningPopup && (
                    <div className="absolute left-1/2 -translate-x-1/2 bottom-[calc(100%+20px)] z-[100] w-[320px] animate-in fade-in zoom-in-95 slide-in-from-bottom-5 duration-300">
                      <div className="relative bg-card border border-gray-100 dark:border-white/10 rounded-[24px] p-5 shadow-2xl backdrop-blur-xl">
                        <div className="absolute left-1/2 -translate-x-1/2 -bottom-2 w-4 h-4 bg-card rotate-45 border-r border-b border-gray-100 dark:border-white/10" />
                        <div className="flex flex-col items-center text-center">
                          <div className="w-10 h-10 rounded-full bg-agri-blue/10 flex items-center justify-center mb-3">
                            <TriangleAlert className="w-5 h-5 stroke-[1.5] text-agri-blue" />
                          </div>
                          <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-1.5">{t('standard_market_rate')}</h3>
                          <p className="text-gray-500 dark:text-gray-400 text-[13px] leading-relaxed mb-5 font-medium">{t('standard_market_rate_disclaimer')}</p>
                          <button onClick={() => setShowWarningPopup(false)} className="w-full bg-agri-blue text-white text-[13px] font-bold py-2.5 rounded-xl shadow-lg hover:brightness-110 active:scale-95 transition-all uppercase tracking-widest">
                            {t('got_it')}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right side: Freight Inquiry & Optional View All */}
              <div className="flex-1 flex justify-end items-center gap-3">
                {showViewMore && (
                  <Button
                    variant="outline"
                    onClick={() => console.log('View all clicked')}
                    className="min-w-[170px] xl:min-w-[200px] h-12 rounded-xl bg-card text-gray-900 dark:text-white border border-gray-100 dark:border-white/5 font-bold text-sm uppercase tracking-widest hover:border-agri-blue hover:text-agri-blue transition-all duration-300 flex items-center justify-center gap-2 shadow-sm whitespace-nowrap"
                  >
                    <i className="fa-solid fa-expand text-agri-blue text-xs"></i>
                    {t('view_all', 'Explore All')}
                  </Button>
                )}

                <Button
                  variant="outline"
                  onClick={() => console.log('Freight inquiry clicked')}
                  className="min-w-[180px] xl:min-w-[220px] h-12 rounded-xl bg-card text-gray-900 dark:text-white border border-gray-100 dark:border-white/5 font-bold text-sm uppercase tracking-widest hover:border-agri-blue hover:text-agri-blue transition-all duration-300 flex items-center justify-center gap-2 shadow-sm whitespace-nowrap"
                >
                  <i className="fa-solid fa-magnifying-glass-chart text-agri-blue text-xs"></i>
                  {t('freight_inquiry', 'Freight Inquiry')}
                </Button>
              </div>
            </div>
          </div>

        </div>
      </div>

      <AddFavoriteOverlay
        isOpen={isAddOverlayOpen}
        onClose={() => setIsAddOverlayOpen(false)}
        activeTab={activeTab}
      />

      <ConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={confirmDelete}
        title={t('confirm_delete', 'Wait! Are you sure?')}
        description={t('delete_confirmation_desc', `This item will be permanently removed from your favorites. High-quality data takes effort to curate!`)}
        confirmLabel={t('delete_anyway', 'Yes, Delete')}
        cancelLabel={t('keep_it', 'No, Keep it')}
        isDestructive={true}
      />
    </div>
  );
});

MarketDataSection.displayName = 'MarketDataSection';

export default MarketDataSection;
