import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/utils/cn';

interface DropdownFilterOption {
  label: string;
  value: string;
  keywords?: string;
}

interface DropdownFilterProps {
  options: DropdownFilterOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  isSearchable?: boolean;
  className?: string;
  isDisabled?: boolean;
  onClearSelection?: () => void;
  zIndex?: number;
  isActive?: boolean;
  bgVariant?: 'card' | 'background';
}

const DropdownFilter: React.FC<DropdownFilterProps> = ({
  options,
  value,
  onChange,
  placeholder = 'Select...',
  isSearchable = false,
  className = '',
  isDisabled = false,
  onClearSelection,
  zIndex,
  isActive = false,
  bgVariant = 'card'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const selectedOption = options.find((opt) => opt.value === value);

  const filteredOptions = isSearchable
    ? options.filter(
        (option) =>
          option.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
          option.keywords?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : options;

  const handleToggle = () => {
    if (isDisabled) return;
    setIsOpen((prev) => {
      if (!prev) setSearchTerm('');
      return !prev;
    });
  };

  const handleOptionSelect = (option: DropdownFilterOption) => {
    onChange(option.value);
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleClearSelection = (
    event: React.MouseEvent<HTMLSpanElement> | React.KeyboardEvent<HTMLSpanElement>
  ) => {
    event.preventDefault();
    event.stopPropagation();
    onClearSelection?.();
    setIsOpen(false);
  };

  const isSelected = Boolean(value);

  const buttonClasses = cn(
    'w-full px-4 h-full text-left border transition-all duration-300 flex items-center justify-between group focus:outline-none rounded-xl',
    isDisabled 
      ? 'bg-background dark:bg-background/60 border-gray-100 dark:border-white/5 opacity-50 cursor-not-allowed text-gray-400' 
      : cn(
          // Background logic
          isSelected 
            ? 'bg-agri-blue' // Proper solid blue background
            : bgVariant === 'card' 
              ? 'bg-background dark:bg-background' 
              : 'bg-card dark:bg-card',
          
          // Border logic - "blue border on enabled dropdowns"
          'border-agri-blue', 
          (isActive || isOpen) && 'shadow-[0_0_0_1px_rgba(29,146,235,1)]',
          
          'transition-all duration-200'
        )
  );

  return (
    <div 
      className={cn('relative w-full', className)} 
      style={zIndex ? { zIndex } : { zIndex: 40 }}
      ref={dropdownRef}
    >
      <button
        onClick={handleToggle}
        className={buttonClasses}
        disabled={isDisabled}
      >
        <span
          className={cn(
            'truncate font-bold text-[14px]',
            isSelected ? 'text-white' : 'text-gray-900 dark:text-gray-100'
          )}
        >
          {selectedOption?.label || placeholder}
        </span>
        {isSelected ? (
          <span
            role="button"
            tabIndex={0}
            aria-label="Clear selection"
            onClick={handleClearSelection}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                handleClearSelection(event);
              }
            }}
            className="transition-colors duration-150 flex items-center justify-center text-white/80 hover:text-white"
          >
            <i className="fa-solid fa-xmark text-[14px]"></i>
          </span>
        ) : (
          <i
            className={cn(
              'fa-solid fa-chevron-down text-[10px] transition-transform duration-300',
              isOpen && 'rotate-180',
              'text-agri-blue'
            )}
          ></i>
        )}
      </button>

      {isOpen && (
        <div className={cn(
          "absolute left-0 top-[calc(100%+4px)] z-[100] w-full min-w-[200px] border border-white/20 dark:border-white/10 rounded-2xl overflow-hidden shadow-xl animate-in zoom-in-95 duration-200 origin-top",
          bgVariant === 'card' ? 'bg-card' : 'bg-background'
        )}>
          {isSearchable && (
            <div className={cn(
              "p-2 border-b border-gray-100 dark:border-white/10 sticky top-0 z-10",
              bgVariant === 'card' ? 'bg-card' : 'bg-background'
            )}>
              <div className="relative">
                <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-[10px]"></i>
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-[14px] bg-background border border-gray-200 dark:border-white/10 rounded focus:outline-none focus:border-agri-blue text-gray-900 dark:text-white font-bold"
                  onClick={(e) => e.stopPropagation()}
                  autoFocus
                />
              </div>
            </div>
          )}
          <ul className={cn(
            "py-1 max-h-[200px] overflow-y-auto custom-scrollbar",
            bgVariant === 'card' ? 'bg-card' : 'bg-background'
          )}>
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => (
                <li
                  key={option.value}
                  className={cn(
                    'px-4 py-2 text-[14px] transition-colors cursor-pointer flex items-center justify-between group font-bold',
                    value === option.value
                      ? 'bg-agri-blue text-white'
                      : 'text-gray-700 dark:text-gray-200 hover:bg-agri-blue/10 hover:text-agri-blue'
                  )}
                  onClick={() => handleOptionSelect(option)}
                >
                  <span className="truncate">{option.label}</span>
                  {value === option.value && <i className="fa-solid fa-check text-[10px] text-white"></i>}
                </li>
              ))
            ) : (
              <li className="px-4 py-6 text-center text-gray-500 dark:text-gray-400 font-medium">
                <span className="text-[14px]">No options</span>
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

export default DropdownFilter;
