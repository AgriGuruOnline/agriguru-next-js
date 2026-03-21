'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { cn } from '@/utils/cn';

interface BecomeMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  message?: string;
  onBecomeMember?: () => void;
}

const BecomeMemberModal: React.FC<BecomeMemberModalProps> = ({
  isOpen,
  onClose,
  message,
  onBecomeMember,
}) => {
  const { t } = useTranslation();
  const [isRendered, setIsRendered] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setIsRendered(true);
      document.body.style.overflow = 'hidden';
    } else {
      const timer = setTimeout(() => {
        setIsRendered(false);
        document.body.style.overflow = 'auto';
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!mounted) return null;
  if (!isRendered && !isOpen) return null;

  const modalContent = (
    <div
      className={cn(
        "fixed inset-0 z-[10000] flex items-center justify-center p-4 transition-all duration-500 backdrop-blur-md bg-black/60",
        isOpen ? "opacity-100" : "opacity-0"
      )}
      onClick={onClose}
    >
      <div
        className={cn(
          "relative w-full max-w-[380px] flex flex-col bg-card dark:bg-[#1A1A1A] rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.3)] overflow-hidden transition-all duration-500 transform border border-white/20 dark:border-white/5",
          isOpen ? "scale-100 translate-y-0 opacity-100" : "scale-95 translate-y-8 opacity-0"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Animated Background Highlights */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10 bg-card">
          <div className="absolute top-[-20%] right-[-20%] w-[60%] h-[60%] bg-agri-blue/15 blur-[80px] rounded-full animate-pulse"></div>
          <div className="absolute bottom-[-20%] left-[-20%] w-[60%] h-[60%] bg-agri-success/15 blur-[80px] rounded-full animate-pulse" style={{ animationDelay: '2s' }}></div>
        </div>

        {/* Top Badge Section */}
        <div className="relative pt-12 pb-2 flex flex-col items-center shrink-0">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-gradient-to-r from-yellow-400 via-amber-500 to-yellow-400 text-black px-6 py-1.5 rounded-b-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-lg flex items-center gap-2 z-10 whitespace-nowrap">
            <i className="fa-solid fa-star text-[7px] animate-pulse"></i>
            {t('exclusive_offer', 'Exclusive Premium Offer')}
            <i className="fa-solid fa-star text-[7px] animate-pulse"></i>
          </div>

          <button
            onClick={onClose}
            className="absolute top-5 right-6 w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-all z-20 border border-gray-200 dark:border-white/10"
          >
            <i className="fa-solid fa-xmark text-lg"></i>
          </button>

          {/* Premium Icon */}
          <div className="relative mb-6">
            <div className="relative w-24 h-24 bg-gradient-to-br from-agri-blue to-agri-success rounded-3xl flex items-center justify-center shadow-[0_10px_30px_rgba(29,146,235,0.3)] transform rotate-6 hover:rotate-0 transition-all duration-500 group">
              <i className="fa-solid fa-crown text-white text-4xl group-hover:scale-110 transition-transform"></i>
            </div>
            {/* Limit notification badge */}
            <div className="absolute -top-2 -right-2 bg-red-500 text-white w-9 h-9 rounded-full flex items-center justify-center text-lg font-black border-4 border-card shadow-lg animate-bounce">
              !
            </div>
          </div>

          <h3 className="text-3xl font-black text-gray-900 dark:text-white mb-2 uppercase tracking-tighter text-center px-6 leading-none">
            {t('feature_limit_reached', 'Limit Reached')}
          </h3>
          
          <p className="text-gray-500 dark:text-gray-400 font-bold text-sm mb-6 max-w-[320px] text-center px-8 leading-relaxed">
            {message || t('become_member_message', 'You\'ve reached your standard limit. Upgrade to continue exploring with AgriGuru.')}
          </p>

          {/* 90 Days Trial Highlight */}
          <div className="w-[85%] bg-gradient-to-r from-agri-blue/10 to-agri-success/10 border border-agri-blue/20 rounded-2xl p-4 mb-8 relative overflow-hidden group">
            <div className="relative z-10 flex flex-col items-center text-center">
              <span className="text-agri-blue dark:text-agri-blue font-black text-xl uppercase tracking-widest leading-none mb-1">90 Days Free Trial</span>
              <span className="text-gray-600 dark:text-gray-300 text-[10px] font-black uppercase tracking-[0.1em]">Experience Complete Premium Power!</span>
            </div>
            <div className="absolute top-0 left-0 w-full h-full bg-white dark:bg-white opacity-[0.03] group-hover:opacity-[0.08] transition-opacity duration-500"></div>
          </div>

          {/* Action Button - Simplified */}
          <div className="w-full px-8 mb-8">
            <button
                onClick={onBecomeMember}
                className="w-full relative group h-14 bg-agri-gradient rounded-2xl flex items-center justify-center gap-3 shadow-[0_10px_30px_rgba(29,146,235,0.3)] hover:brightness-110 active:scale-[0.98] transition-all duration-300"
            >
                <span className="text-white font-black uppercase tracking-[0.15em] text-[13px]">{t('become_a_member', 'Become a Member')}</span>
                <i className="fa-solid fa-arrow-right text-white text-[10px] group-hover:translate-x-1 transition-transform"></i>
            </button>
          </div>
          
          {/* Footer Option */}
          <button 
            onClick={onClose}
            className="mb-10 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-[10px] font-black uppercase tracking-widest transition-colors opacity-70 hover:opacity-100"
          >
            {t('maybe_later', 'Maybe Later')}
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default BecomeMemberModal;
