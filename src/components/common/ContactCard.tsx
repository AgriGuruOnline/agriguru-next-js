'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';

import Image from 'next/image';

const ContactCard: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="bg-white dark:bg-bg-dark-secondary rounded-2xl border border-gray-100 dark:border-white/5 shadow-sm p-6 md:p-8 space-y-8 h-full">
      {/* Branch Info */}
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-gray-50 dark:bg-bg-dark-primary rounded-xl flex items-center justify-center shrink-0 border border-gray-100 dark:border-white/5 overflow-hidden">
          <Image 
            src="/media/flags/india.svg" 
            alt="India Flag" 
            width={24} 
            height={18}
            className="rounded-sm"
          />
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            {t('india', 'India HQ')}
          </h3>
          <p className="text-xs text-agri-blue font-bold uppercase tracking-wider">
            Headquarters
          </p>
        </div>
      </div>

      {/* Address */}
      <div className="space-y-4">
        <div className="pb-4 border-b border-gray-50 dark:border-white/5">
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">Company Name</p>
          <h4 className="text-base font-bold text-gray-800 dark:text-gray-200">
            AgriGuru Online Trade Pvt Ltd
          </h4>
        </div>

        <div>
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2">Office Address</p>
          <p className="text-[14px] text-gray-600 dark:text-gray-400 font-medium leading-relaxed">
            Block: A, Office No 503 & 1107, Mondeal Height, <br />
            SG Highway, Jivraj Park, Ahmedabad City, <br />
            Ahmedabad - 380051, Gujarat, India.
          </p>
        </div>
      </div>

      {/* Contact Links */}
      <div className="grid grid-cols-1 gap-4 pt-4">
        <a href="mailto:contact@agriguruonline.com" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-lg bg-gray-50 dark:bg-bg-dark-primary flex items-center justify-center text-gray-400 group-hover:text-agri-blue group-hover:bg-agri-blue/10 transition-all">
            <i className="fa-solid fa-envelope text-sm"></i>
          </div>
          <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 group-hover:text-agri-blue transition-colors">contact@agriguruonline.com</span>
        </a>
        
        <a href="tel:+918980131000" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-lg bg-gray-50 dark:bg-bg-dark-primary flex items-center justify-center text-gray-400 group-hover:text-agri-blue group-hover:bg-agri-blue/10 transition-all">
            <i className="fa-solid fa-phone-volume text-sm"></i>
          </div>
          <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 group-hover:text-agri-blue transition-colors">+91 89801 31000</span>
        </a>

        <a href="https://www.agriguruonline.com" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-lg bg-gray-50 dark:bg-bg-dark-primary flex items-center justify-center text-gray-400 group-hover:text-agri-blue group-hover:bg-agri-blue/10 transition-all">
            <i className="fa-solid fa-globe text-sm"></i>
          </div>
          <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 group-hover:text-agri-blue transition-colors">www.agriguruonline.com</span>
        </a>
      </div>
    </div>
  );
};

export default ContactCard;