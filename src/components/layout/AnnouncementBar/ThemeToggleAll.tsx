'use client';

import React from 'react';
import { useTheme } from '@/context/ThemeContext';
import { cn } from '@/utils/cn';

/**
 * THEME TOGGLE COMPONENT (PIXEL PERFECT REPLICA)
 * -----------------------------------------
 * Matches the look and feel of agriguru-website theme switcher.
 */

const ThemeToggleAll = () => {
  const { theme, setTheme } = useTheme();
  
  const handleThemeChange = (newTheme: 'system' | 'light' | 'dark') => {
    setTheme(newTheme);
  };

  return (
    <div className="flex items-center justify-center">
      <div className="bg-transparent rounded-full p-1 flex gap-1">
        
        {/* System Theme */}
        <button
          onClick={() => handleThemeChange('system')}
          className={cn(
            "flex items-center justify-center rounded-full transition-all p-1.5 sm:p-[2px]",
            theme === 'system' ? "bg-white shadow-sm" : "hover:bg-white/10"
          )}
          title="System theme"
        >
          <i className={cn(
            "fa-solid fa-computer text-[16px]",
            theme === 'system' ? "text-gray-800" : "text-white"
          )}></i>
        </button>

        {/* Light Theme */}
        <button
          onClick={() => handleThemeChange('light')}
          className={cn(
            "flex items-center justify-center rounded-full transition-all p-1.5 sm:p-[2px]",
            theme === 'light' ? "bg-white shadow-sm" : "hover:bg-white/10"
          )}
          title="Light theme"
        >
          <i className={cn(
            "fa-solid fa-sun-bright text-[16px]",
            theme === 'light' ? "text-gray-800" : "text-white"
          )}></i>
        </button>

        {/* Dark Theme */}
        <button
          onClick={() => handleThemeChange('dark')}
          className={cn(
            "flex items-center justify-center rounded-full transition-all p-1.5 sm:p-[2px]",
            theme === 'dark' ? "bg-white shadow-sm" : "hover:bg-white/10"
          )}
          title="Dark theme"
        >
          <i className={cn(
            "fa-solid fa-moon text-[16px]",
            theme === 'dark' ? "text-gray-800" : "text-white"
          )}></i>
        </button>

      </div>
    </div>
  );
};

export default ThemeToggleAll;

