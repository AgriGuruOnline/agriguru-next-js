'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { cn } from '@/utils/cn';
import { motion, AnimatePresence } from 'motion/react';
import { Trash2, AlertTriangle, X } from 'lucide-react';

interface ConfirmationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isDestructive?: boolean;
}

const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  cancelLabel,
  isDestructive = true,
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

  if (!mounted) return null;

  const content = (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 dark:bg-black/80 backdrop-blur-md z-[10000]"
          />

          {/* Dialog Container */}
          <div className="fixed inset-0 z-[10001] flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 30 }}
              transition={{ type: 'spring', damping: 20, stiffness: 250 }}
              className="pointer-events-auto relative w-full max-w-[min(380px,calc(100vw-2rem))] bg-card dark:bg-[#1A1A1A] rounded-[2.5rem] shadow-[0_25px_60px_rgba(0,0,0,0.4)] overflow-hidden border border-white/20 dark:border-white/5"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Advanced Decorative background elements */}
              <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10 bg-card">
                <div className={cn(
                  "absolute top-[-10%] right-[-10%] w-[80%] h-[80%] blur-[100px] rounded-full opacity-30 animate-pulse",
                  isDestructive ? "bg-[#B91C1C]" : "bg-agri-blue"
                )} style={{ animationDuration: '4s' }}></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-[80%] h-[80%] bg-agri-success/10 blur-[100px] rounded-full opacity-30"></div>
                {/* Subtle glass texture overlay */}
                <div className="absolute inset-0 bg-white/[0.02] dark:bg-black/[0.05] backdrop-blur-[1px]"></div>
              </div>

              {/* Top Accent Line/Glow */}
              <div className={cn(
                "absolute top-0 left-0 w-full h-[4px]",
                isDestructive ? "bg-gradient-to-r from-transparent via-[#B91C1C] to-transparent shadow-[0_4px_12px_rgba(185,28,28,0.5)]" : "bg-gradient-to-r from-transparent via-agri-blue to-transparent shadow-[0_4px_12px_rgba(0,46,82,0.5)]"
              )}></div>

              {/* Close Button */}
              <button
                onClick={onClose}
                className="absolute top-5 right-6 w-10 h-10 flex items-center justify-center rounded-full bg-background/40 backdrop-blur-md text-muted-foreground hover:text-foreground active:scale-90 transition-all z-20 border border-border/40 shadow-sm"
              >
                <X size={18} />
              </button>

              <div className="pt-14 pb-10 px-6 flex flex-col items-center">
                {/* Visual Highlight Section */}
                <div className="relative mb-10">
                  {/* Multi-layered Animated Rings */}
                  <div className={cn(
                    "absolute inset-0 rounded-[2.5rem] animate-ping opacity-20",
                    isDestructive ? "bg-[#B91C1C]" : "bg-agri-blue"
                  )} style={{ animationDuration: '3.5s' }}></div>
                  <div className={cn(
                    "absolute -inset-4 rounded-[3rem] animate-pulse opacity-10",
                    isDestructive ? "bg-[#B91C1C]" : "bg-agri-blue"
                  )} style={{ animationDuration: '2.5s' }}></div>
                  
                  <div className={cn(
                    "relative w-24 h-24 rounded-[36px] flex items-center justify-center shadow-2xl transform rotate-3 hover:rotate-0 transition-all duration-700 group overflow-hidden border-2",
                    isDestructive 
                      ? "bg-gradient-to-br from-[#B91C1C] via-[#E11D48] to-[#991B1B] shadow-red-600/40 border-white/20" 
                      : "bg-gradient-to-br from-agri-blue via-[#004276] to-[#001c32] shadow-agri-blue/40 border-white/20"
                  )}>
                    <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    {/* Inner Glow */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent"></div>
                    
                    {isDestructive ? (
                      <i className="fa-solid fa-trash-can text-white text-5xl drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)] animate-bounce-subtle"></i>
                    ) : (
                      <i className="fa-solid fa-triangle-exclamation text-white text-5xl drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]"></i>
                    )}
                  </div>
                  
                  {/* Floating Warning Badge */}
                  <motion.div 
                    animate={{ y: [0, -4, 0] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="absolute -top-3 -right-3 bg-white dark:bg-[#1A1A1A] text-[#800000] w-10 h-10 rounded-full flex items-center justify-center text-xl font-black shadow-[0_8px_16px_rgba(0,0,0,0.2)] border-2 border-[#800000]/30 z-10"
                  >
                    !
                  </motion.div>
                </div>

                {/* Content Section */}
                <div className="text-center w-full px-2">
                  <h3 className="text-3xl sm:text-4xl font-black text-foreground mb-3 uppercase tracking-tighter leading-none">
                    {title}
                  </h3>
                  <p className="text-muted-foreground font-bold text-sm sm:text-base mb-10 leading-relaxed text-center opacity-80 max-w-[280px] mx-auto">
                    {description}
                  </p>
                </div>

                {/* High-Impact Actions */}
                <div className="flex flex-col w-full gap-4 px-2">
                  <button
                    onClick={() => {
                      onConfirm();
                      onClose();
                    }}
                    className={cn(
                      "h-16 sm:h-18 w-full rounded-[20px] flex items-center justify-center font-black uppercase tracking-[0.15em] text-[14px] sm:text-[15px] shadow-[0_12px_24px_-8px_rgba(185,28,28,0.5)] transition-all duration-500 active:scale-[0.96] hover:scale-[1.02] hover:brightness-110 relative overflow-hidden group",
                      isDestructive 
                        ? "bg-gradient-to-br from-[#B91C1C] to-[#E11D48] text-white" 
                        : "bg-gradient-to-br from-agri-blue to-[#004e8d] text-white shadow-[0_12px_24px_-8px_rgba(0,46,82,0.5)]"
                    )}
                  >
                    {/* Glossy overlay effect for button */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <span className="relative z-10">{confirmLabel || t('confirm', 'Confirm')}</span>
                  </button>
                  <button
                    onClick={onClose}
                    className="h-14 sm:h-16 w-full rounded-[20px] flex items-center justify-center font-black uppercase tracking-[0.25em] text-[11px] sm:text-[12px] text-muted-foreground/60 hover:text-foreground hover:bg-background border border-border/60 transition-all duration-500 active:scale-[0.96] hover:border-foreground/20"
                  >
                    {cancelLabel || t('cancel', 'Cancel')}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );

  return createPortal(content, document.body);
};

export default ConfirmationDialog;
