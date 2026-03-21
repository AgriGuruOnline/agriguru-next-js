import React from 'react';
import { cn } from '@/utils/cn';

/**
 * BUTTON COMPONENT
 * -----------------------------------------
 * A highly customizable and optimized button component.
 * Supports various variants, icons, and states with 
 * a focus on pixel-perfect alignment.
 */

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'gradient' | 'danger' | 'success' | 'tableTabBtn' | 'simple';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  isLoading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', leftIcon, rightIcon, isLoading, children, disabled, ...props }, ref) => {
    
    // Base styles
    const baseStyles = "inline-flex items-center justify-center rounded-md font-medium transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]";
    
    // Variant styles
    const variants = {
      primary: "bg-agri-blue text-white shadow hover:opacity-90",
      secondary: "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
      outline: "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
      ghost: "hover:bg-accent hover:text-accent-foreground",
      gradient: "bg-gradient-to-r from-[#002E52] to-[#2AAF85] text-white border-0.5 border-gray-border hover:opacity-90",
      danger: "bg-danger text-white shadow-sm hover:bg-danger/90",
      success: "bg-success text-white shadow-sm hover:bg-success/90",
      tableTabBtn: "w-full h-[47px] md:h-[57px] lg:h-[72px] rounded-[10px] text-gray-900 dark:text-gray-100 bg-white dark:bg-bg-dark-primary",
      simple: "text-gray-900 dark:text-gray-100 bg-white dark:bg-bg-dark-primary max-w-full h-[30px] sm:h-[45px] px-2 md:px-4 lg:px-6 py-3 gap-2 rounded-md border-0.5 border-gray-border",
    };

    // Size styles
    const sizes = {
      sm: "h-8 px-3 text-xs",
      md: "h-[38px] px-4 py-2 text-2sm",
      lg: "h-11 px-8 text-base",
      icon: "h-9 w-9",
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && (
          <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        )}
        {!isLoading && leftIcon && <span className="mr-2">{leftIcon}</span>}
        {children}
        {!isLoading && rightIcon && <span className="ml-2">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
