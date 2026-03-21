'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/utils/cn';
import { useTranslation } from 'react-i18next';

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  details?: {
    commodity: string;
    price: number | string;
    change: number;
    unit: string;
    location: string;
    category?: string;
    incoterm?: string;
    flag?: string;
    pol?: string;
    polFlag?: string;
    pod?: string;
    podFlag?: string;
  };
  onOptionClick?: (option: 'view_chart' | 'create_alert' | 'ai_predict' | 'inquiry_offer' | 'delete') => void;
}

const BottomSheet: React.FC<BottomSheetProps> = ({
  isOpen,
  onClose,
  title,
  details,
  onOptionClick,
}) => {
  const { t } = useTranslation();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Prevent body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const isPositive = (details?.change || 0) >= 0;

  type OptionId = 'view_chart' | 'create_alert' | 'ai_predict' | 'inquiry_offer' | 'delete';

  const options: { id: OptionId; label: string; icon: string; color: string; bg: string }[] = [
    {
      id: 'view_chart',
      label: t('view_chart', 'View Chart'),
      icon: 'fa-solid fa-chart-line',
      color: 'text-blue-500',
      bg: 'bg-blue-500/10',
    },
    {
      id: 'create_alert',
      label: t('create_alert', 'Create Alert'),
      icon: 'fa-solid fa-bell',
      color: 'text-orange-500',
      bg: 'bg-orange-500/10',
    },
    {
      id: 'ai_predict',
      label: t('ai_predict', 'AI Predict'),
      icon: 'fa-solid fa-wand-magic-sparkles',
      color: 'text-purple-500',
      bg: 'bg-purple-500/10',
    },
      {
        id: 'inquiry_offer',
        label: t('inquiry_offer', 'Inquiry/Offer'),
        icon: 'fa-solid fa-handshake',
        color: 'text-agri-blue',
        bg: 'bg-agri-blue/10',
      },
      {
        id: 'delete',
        label: t('delete', 'Delete'),
        icon: 'fa-solid fa-trash-can',
        color: 'text-[#B91C1C]',
        bg: 'bg-[#B91C1C]/10',
      },
    ];

  const handleAction = (id: OptionId) => {
    if (onOptionClick) {
      onOptionClick(id);
    }
    onClose();
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence mode="wait">
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 dark:bg-black/80 backdrop-blur-[2px] z-[9998]"
          />

          {/* Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed bottom-0 left-0 right-0 z-[9999]"
          >
            <div className="bg-card border-t border-border/50 rounded-t-[32px] shadow-[0_-8px_30px_rgb(0,0,0,0.12)] dark:shadow-[0_-8px_30px_rgb(0,0,0,0.3)] pb-safe">
              {/* Handle */}
              <div className="w-full flex justify-center pt-2 pb-0.5">
                <div className="w-10 h-1 bg-gray-200 dark:bg-gray-800 rounded-full" />
              </div>

              {/* Enhanced Product Details Header */}
              <div className="px-5 py-3 border-b border-border/10">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    {/* Location & Category Row */}
                    <div className="flex items-center gap-2 mb-1 overflow-hidden">
                      {details?.flag && (
                        <img src={details.flag} alt="" className="w-4 h-2.5 object-cover rounded-[1px] flex-shrink-0" />
                      )}
                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest truncate">
                        {details?.location} {details?.category}
                      </span>
                    </div>
                    
                    {/* Commodity Name & Trend Row */}
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h3 className="text-[16px] font-black text-foreground uppercase tracking-tight truncate">
                        {details?.commodity || title}
                      </h3>
                      <div className={cn(
                        "flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest bg-background dark:bg-background/40 shrink-0 shadow-sm border border-border/10",
                        isPositive ? "text-agri-success" : "text-agri-error"
                      )}>
                        <i className={cn("fa-solid text-[7px]", isPositive ? "fa-caret-up" : "fa-caret-down")}></i>
                        <span>{isPositive ? '+' : ''}{details?.change}$</span>
                      </div>
                    </div>

                    {/* Logistics Row (Incoterm, Price, POL, POD) - Adjusted for wrapping and slightly larger text */}
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-black text-muted-foreground/90 uppercase tracking-widest leading-none">
                      <div className="flex items-center gap-1 text-foreground shrink-0 mb-0.5">
                        <span className="opacity-40 text-[9px] uppercase">{details?.incoterm}:</span>
                        <span className="text-[11px]">${details?.price}</span>
                      </div>

                      <span className="opacity-20 text-[10px] mb-0.5">|</span>

                      <div className="flex items-center gap-1.5 shrink-0 mb-0.5">
                        <span className="opacity-40 text-[9px]">POL:</span>
                        <span className="text-[11px]">{details?.pol || details?.location}</span>
                        {details?.polFlag && (
                          <img src={details.polFlag} alt="" className="w-4 h-2.5 object-cover rounded-[1px] opacity-80" />
                        )}
                      </div>

                      {((details?.incoterm === 'CIF' || details?.incoterm === 'CNF') && details?.pod) && (
                        <>
                          <i className="fa-solid fa-arrow-right text-[8px] opacity-20 mx-0.5 mb-0.5"></i>
                          <div className="flex items-center gap-1.5 shrink-0 mb-0.5">
                            <span className="opacity-40 text-[9px]">POD:</span>
                            <span className="text-[11px]">{details.pod}</span>
                            {details.podFlag && (
                              <img src={details.podFlag} alt="" className="w-4 h-2.5 object-cover rounded-[1px] opacity-80" />
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                  
                  {/* Close Button - Reduced to save space */}
                  <button 
                    onClick={onClose}
                    className="w-8 h-8 flex items-center justify-center rounded-full bg-background/50 text-foreground/50 hover:text-foreground active:scale-90 transition-all shrink-0 mt-0.5 ml-1"
                  >
                    <i className="fa-solid fa-xmark text-base"></i>
                  </button>
                </div>
              </div>

              {/* Options Section */}
              <div className="p-3 sm:p-5 pb-10">
                <div className="flex flex-col sm:grid sm:grid-cols-2 gap-1.5 sm:gap-3">
                  {options.map((option) => (
                    <button
                      key={option.id}
                      onClick={() => handleAction(option.id)}
                      className={cn(
                        "flex items-center sm:flex-col sm:justify-center gap-3 sm:gap-2 p-3 sm:p-4 rounded-[16px] sm:rounded-[22px]",
                        "bg-background/80 dark:bg-background/40 border border-border/50",
                        "hover:border-agri-blue/50 hover:bg-agri-blue/5 transition-all duration-300",
                        "active:scale-[0.98] sm:active:scale-95 group shadow-sm"
                      )}
                    >
                      <div className={cn(
                        "w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center rounded-xl sm:rounded-2xl text-lg sm:text-xl",
                        option.bg, option.color,
                        "group-hover:scale-110 transition-transform duration-500 shadow-inner shrink-0"
                      )}>
                        <i className={option.icon}></i>
                      </div>
                      <div className="flex flex-col items-start sm:items-center">
                        <span className="text-[12px] font-black text-foreground uppercase tracking-tight">
                          {option.label}
                        </span>
                      </div>
                      
                      <div className="ml-auto sm:hidden text-foreground/10 group-hover:text-agri-blue/50 transition-colors">
                        <i className="fa-solid fa-chevron-right text-[10px]"></i>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default BottomSheet;
