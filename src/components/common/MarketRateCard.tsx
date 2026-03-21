import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { cn } from '@/utils/cn';
import { motion, AnimatePresence } from "motion/react";
import BottomSheet from "./BottomSheet";

export interface MarketRate {
  id: string;
  commodity: string;
  price: number;
  change: number;
  unit: string;
  location: string;
  flag?: string;
  category?: string;
  shipBy?: string;
  incoterm?: string;
  pol?: string;
  pod?: string;
  polFlag?: string;
  podFlag?: string;
}

interface MarketRateCardProps {
  rate: MarketRate;
  onDelete?: (id: string) => void;
}

export default function MarketRateCard({ rate, onDelete }: MarketRateCardProps) {
  const { t } = useTranslation();
  const [showBottomSheet, setShowBottomSheet] = useState(false);
  const [isSwiped, setIsSwiped] = useState(false);

  // Formatting price change
  const isPositive = rate.change >= 0;
  
  return (
    <div className="relative group overflow-hidden rounded-xl sm:rounded-2xl bg-card">
      {/* Swipe Delete Action (Behind Card) */}
      <div className="absolute inset-[1px] bg-[#B91C1C] flex items-center justify-end pr-8 rounded-xl sm:rounded-2xl">
        <button 
          onClick={(e) => {
            e.stopPropagation();
            if (onDelete) onDelete(rate.id);
          }}
          className="flex flex-col items-center gap-1 text-white active:scale-95 transition-transform"
        >
          <i className="fa-regular fa-trash-can text-xl"></i>
          <span className="text-[10px] font-bold uppercase tracking-widest">{t('delete', 'Delete')}</span>
        </button>
      </div>

      {/* Main Card Content */}
      <motion.div 
        drag="x"
        dragConstraints={{ left: -100, right: 0 }}
        dragElastic={0.05}
        onDragEnd={(event, info) => {
          if (info.offset.x < -40) {
            setIsSwiped(true);
          } else {
            setIsSwiped(false);
          }
        }}
        animate={{ x: isSwiped ? -100 : 0 }}
        className="relative z-10 bg-card p-2.5 px-3.5 sm:p-4 pr-10 border border-border rounded-xl sm:rounded-2xl hover:border-agri-blue/30 dark:hover:border-agri-blue/30 transition-colors duration-500 shadow-xl cursor-default"
      >
        {/* Row 1: Country/Category and POD */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5 overflow-hidden mr-2">
            {rate.flag && (
              <img 
                src={rate.flag} 
                alt="" 
                className="w-4 h-2.5 object-cover rounded-[1px] flex-shrink-0" 
              />
            )}
            <span className="text-[11px] sm:text-[12px] font-bold text-muted-foreground tracking-wider truncate uppercase">
              {rate.location} {rate.category}
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0 text-[11px] sm:text-[12px] font-bold text-muted-foreground tracking-wider uppercase">
            {rate.incoterm === 'FOB' && rate.pol ? (
              <>
                <span className="tracking-wider">
                  POL: {rate.pol}
                </span>
                {rate.polFlag && (
                  <img src={rate.polFlag} alt="" className="w-4 h-2.5 object-cover rounded-[1px] opacity-80" />
                )}
              </>
            ) : rate.pod ? (
              <>
                <span className="tracking-wider">
                  POD: {rate.pod}
                </span>
                {rate.podFlag && (
                  <img src={rate.podFlag} alt="" className="w-4 h-2.5 object-cover rounded-[1px] opacity-80" />
                )}
              </>
            ) : null}
          </div>
        </div>

        {/* Row 2: Commodity Name and Price/Incoterm */}
        <div className="flex items-center justify-between mb-2 relative gap-2">
          <h3 className="flex-1 min-w-0 text-[15px] sm:text-[17px] font-black text-foreground tracking-tight truncate uppercase">
            {rate.commodity}
          </h3>

          <div className="flex items-baseline gap-1 flex-shrink-0">
            <span className="text-[12px] sm:text-[15px] font-black text-foreground uppercase opacity-70">
              {rate.incoterm || 'CIF'}:
            </span>
            <span className="text-[15px] sm:text-[18px] font-black text-foreground">
              ${Math.round(rate.price)}
            </span>
          </div>
        </div>

        {/* Row 3: POL and Unit/Change */}
        <div className="flex items-center justify-between mt-auto gap-2 text-[10px] sm:text-[12px]">
          <div className="flex-1 min-w-0 flex items-center gap-1.5 overflow-hidden">
            <span className="font-bold text-muted-foreground tracking-wide truncate uppercase">
              POL: {rate.pol || rate.location}
            </span>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0 font-bold min-w-fit">
            <span className="text-[10px] sm:text-[11px] text-muted-foreground tracking-tight uppercase">
              {rate.unit === 'USD' ? '(20FT FCL - PMT)' : `(${rate.unit})`}
            </span>
            <div className={cn(
              "flex items-center gap-0.5 text-[11px] sm:text-[13px]",
              isPositive ? "text-agri-success" : "text-agri-error"
            )}>
              <i className={cn(
                "fa-solid text-[9px]",
                isPositive ? "fa-caret-up" : "fa-caret-down"
              )}></i>
              <span>{isPositive ? '+' : ''}{rate.change}$</span>
            </div>
          </div>
        </div>

        {/* Options Ellipsis - Positioned absolutely to not spoil alignment */}
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center justify-center">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setShowBottomSheet(true);
              }}
              className="p-2 text-muted-foreground hover:text-foreground transition-colors active:scale-90"
              title="Options"
            >
              <i className="fa-solid fa-ellipsis-vertical text-lg"></i>
            </button>

            <BottomSheet 
                isOpen={showBottomSheet}
                onClose={() => setShowBottomSheet(false)}
                title={rate.commodity}
                details={{
                  commodity: rate.commodity,
                  price: Math.round(rate.price),
                  change: rate.change,
                  unit: rate.unit,
                  location: rate.location,
                  category: rate.category,
                  incoterm: rate.incoterm,
                  flag: rate.flag,
                  pol: rate.pol,
                  polFlag: rate.polFlag,
                  pod: rate.pod,
                  podFlag: rate.podFlag
                }}
                onOptionClick={(option) => {
                  console.log(`Option clicked: ${option} for commodity: ${rate.commodity}`);
                  if (option === 'delete' && onDelete) {
                    onDelete(rate.id);
                  }
                }}
            />
        </div>
      </motion.div>
    </div>
  );
}