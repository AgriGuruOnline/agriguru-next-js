'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { countries, Country } from '@/constants/countries';
import { ChevronDown, Search, Check } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  error?: boolean;
  onBlur?: () => void;
  placeholder?: string;
  countries?: Country[];
}

const PhoneInput: React.FC<PhoneInputProps> = ({ 
  value, 
  onChange, 
  error, 
  onBlur,
  placeholder = 'Phone Number',
  countries: propCountries
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const countryList = propCountries || countries;

  const normalizedValue = (value || '').trim().replace(/[^0-9+]/g, '');

  const { selectedCountry, phoneNumber } = useMemo(() => {
    const sortedCountries = [...countryList].sort((a, b) => b.dialCode.length - a.dialCode.length);
    const matchingCountry = sortedCountries.find((country) => normalizedValue.startsWith(country.dialCode));
    if (matchingCountry) {
      return {
        selectedCountry: matchingCountry,
        phoneNumber: normalizedValue.slice(matchingCountry.dialCode.length)
      };
    }

    return {
      selectedCountry: countryList[0],
      phoneNumber: normalizedValue || ''
    };
  }, [normalizedValue, countryList]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      searchInputRef.current?.focus();
    }, 0);

    return () => clearTimeout(timer);
  }, [isOpen]);

  const filteredCountries = countryList.filter((country) => 
    country.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    country.dialCode.includes(searchTerm) ||
    country.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCountrySelect = (country: Country) => {
    setIsOpen(false);
    onChange(`${country.dialCode}${phoneNumber || ''}`);
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, '');
    if (!selectedCountry) return;
    onChange(`${selectedCountry.dialCode}${digits}`);
  };

  const isEmoji = (str: string) => /[\uD800-\uDBFF][\uDC00-\uDFFF]/.test(str);

  const renderFlag = (flag?: string) => {
    if (!flag) {
      return <div className="w-5 h-3.5 bg-gray-200 rounded-sm" />;
    }

    if (isEmoji(flag)) {
      return <span className="text-lg">{flag}</span>;
    }

    return (
      <img 
        src={flag} 
        alt="flag" 
        className="w-5 h-3.5 object-cover rounded-sm shadow-sm" 
        onError={(e) => {
          (e.target as HTMLImageElement).style.display = 'none';
        }}
      />
    );
  };

  const toggleDropdown = () => {
    if (!isOpen) {
      setSearchTerm('');
    }
    setIsOpen((prev) => !prev);
  };

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <div className={cn(
        "flex w-full bg-background border rounded-xl transition-all overflow-hidden",
        error 
          ? "border-agri-error ring-2 ring-agri-error/20" 
          : "border-gray-200 dark:border-white/10 focus-within:ring-2 focus-within:ring-agri-blue/20 focus-within:border-agri-blue"
      )}>
        <button
          type="button"
          onClick={toggleDropdown}
          className="flex items-center gap-2 px-3 hover:bg-card border-r border-gray-200 dark:border-white/10 transition-colors shrink-0"
        >
          {renderFlag(selectedCountry?.flag)}
          <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{selectedCountry?.dialCode}</span>
          <ChevronDown className={cn("w-3 h-3 text-gray-400 transition-transform", isOpen && "rotate-180")} />
        </button>

        <input
          type="tel"
          value={phoneNumber}
          onChange={handlePhoneChange}
          onBlur={onBlur}
          placeholder={placeholder}
          className="flex-1 bg-transparent px-4 py-3 text-sm font-medium text-gray-900 dark:text-white focus:outline-none placeholder:text-gray-400"
        />
      </div>

      {isOpen && (
        <div className="absolute z-50 top-full left-0 mt-2 w-72 bg-card border border-gray-200 dark:border-white/10 rounded-xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="p-2 border-b border-gray-100 dark:border-white/10 sticky top-0 bg-card z-10">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search country..."
                className="w-full pl-9 pr-4 py-2 text-sm bg-background border border-transparent focus:border-agri-blue/30 rounded-lg focus:outline-none transition-all dark:text-white dark:placeholder:text-gray-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          
          <div className="max-h-64 overflow-y-auto custom-scrollbar">
            {filteredCountries.length > 0 ? (
              filteredCountries.map((country) => (
                <button
                  key={`${country.code}-${country.dialCode}`}
                  type="button"
                  onClick={() => handleCountrySelect(country)}
                  className={cn(
                    "flex items-center gap-3 w-full px-4 py-3 text-left hover:bg-background transition-colors",
                    selectedCountry?.code === country.code && "bg-agri-blue/5 dark:bg-agri-blue/10"
                  )}
                >
                  {renderFlag(country.flag)}
                  <span className="flex-1 text-sm font-medium text-gray-900 dark:text-white truncate">{country.name}</span>
                  <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 mr-1">{country.dialCode}</span>
                  {selectedCountry?.code === country.code && (
                    <Check className="w-4 h-4 text-agri-blue shrink-0" />
                  )}
                </button>
              ))
            ) : (
              <div className="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                No countries found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PhoneInput;
