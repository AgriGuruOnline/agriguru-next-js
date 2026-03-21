'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Country } from '@/hooks/useCountries';
import { ChevronDown, Search, Check } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface CountrySelectProps {
  value: string;
  onChange: (value: string) => void;
  countries: Country[];
  error?: boolean;
  onBlur?: () => void;
  placeholder?: string;
  className?: string;
}

const CountrySelect: React.FC<CountrySelectProps> = ({
  value,
  onChange,
  countries,
  error,
  onBlur,
  placeholder = 'Select Country',
  className
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedCountry = countries.find(c => c.name === value);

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

  const filteredCountries = countries.filter(country =>
    country.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    country.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelect = (country: Country) => {
    onChange(country.name);
    setIsOpen(false);
  };

  return (
    <div className={cn("relative w-full", className)} ref={dropdownRef}>
      <button
        type="button"
      onClick={() => {
        if (!isOpen) {
          setSearchTerm('');
        }
        setIsOpen((prev) => !prev);
      }}
        onBlur={onBlur}
        className={cn(
          "w-full px-4 py-3 bg-background border rounded-xl flex items-center justify-between transition-all text-sm font-medium",
          error
            ? "border-agri-error ring-2 ring-agri-error/20"
            : "border-gray-200 dark:border-white/10 focus:ring-2 focus:ring-agri-blue/20 focus:border-agri-blue",
          !value ? "text-gray-400" : "text-gray-900 dark:text-white"
        )}
      >
        <div className="flex items-center gap-2 overflow-hidden">
          {selectedCountry ? (
            <>
              {selectedCountry.flag?.startsWith('http') || selectedCountry.flag?.startsWith('/') ? (
                <img 
                  src={selectedCountry.flag} 
                  alt="" 
                  className="w-5 h-3.5 object-cover rounded-sm shrink-0 shadow-sm"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
              ) : (
                <span className="text-lg shrink-0">{selectedCountry.flag}</span>
              )}
              <span className="truncate">{selectedCountry.name}</span>
            </>
          ) : (
            <span>{placeholder}</span>
          )}
        </div>
        <ChevronDown className={cn("w-4 h-4 text-gray-400 transition-transform shrink-0", isOpen && "rotate-180")} />
      </button>

      {isOpen && (
        <div className="absolute z-50 top-full left-0 mt-2 w-full bg-card border border-gray-200 dark:border-white/10 rounded-xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 max-h-[400px] flex flex-col">
          <div className="p-2 border-b border-gray-100 dark:border-white/10 bg-card sticky top-0">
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

          <div className="overflow-y-auto custom-scrollbar flex-1 min-h-0">
            {filteredCountries.length > 0 ? (
              filteredCountries.map((country) => (
                <button
                  key={country.code}
                  type="button"
                  onClick={() => handleSelect(country)}
                  className={cn(
                    "flex items-center gap-3 w-full px-4 py-3 text-left hover:bg-background transition-colors group",
                    value === country.name && "bg-agri-blue/5 dark:bg-agri-blue/10"
                  )}
                >
                  {country.flag?.startsWith('http') || country.flag?.startsWith('/') ? (
                    <img 
                      src={country.flag} 
                      alt="" 
                      className="w-5 h-3.5 object-cover rounded-sm shadow-sm"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <span className="text-lg">{country.flag}</span>
                  )}
                  <span className="flex-1 text-sm font-medium text-gray-900 dark:text-white truncate">
                    {country.name}
                  </span>
                  {value === country.name && (
                    <Check className="w-4 h-4 text-agri-blue" />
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

export default CountrySelect;
