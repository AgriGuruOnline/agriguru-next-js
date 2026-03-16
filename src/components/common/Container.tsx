import { ReactNode } from 'react';
import { cn } from '@/utils/cn';

/**
 * CONTAINER COMPONENT
 * -----------------------------------------
 * Matches the original project's standard horizontal padding and max-widths.
 * xl max-width is 1280px.
 */

interface ContainerProps {
  children: ReactNode;
  className?: string;
}

const Container = ({ children, className }: ContainerProps) => {
  return (
    <div 
      className={cn(
        'mx-auto w-full px-5 md:px-[30px]', // Standard px from the original project
        'xl:max-w-[1280px]',
        '2xl:max-w-[1440px]',
        '3xl:max-w-[1536px]',
        className
      )}
    >
      {children}
    </div>
  );
};

export default Container;
