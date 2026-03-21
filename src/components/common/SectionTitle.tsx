import React from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Props for the SectionTitle component.
 * @property {string} title - The full title string to be displayed.
 * @property {string[]} highlightedWords - An array of words in the title that should be highlighted.
 * @property {string} [heightClass] - Tailwind class for height (e.g., "h-20", "h-auto").
 * @property {string} [widthClass] - Tailwind class for width (e.g., "w-full", "w-1/2").
 * @property {"center" | "left"} [align] - Text alignment for the title (default: "center").
 */
interface SectionTitleProps {
  title: string;
  highlightedWords: string[];
  heightClass?: string;
  widthClass?: string;
  align?: 'center' | 'left';
  showBackButton?: boolean;
  handleBackClick?: () => void;
  titleClassName?: string;
  isPx?: boolean;
  BackbuttonClassName?: string;
  showOnMobile?: boolean;
}

/**
 * A reusable title component that highlights specific words in a title with a fixed gradient
 * and ensures highlighted words are always uppercase.
 *
 * @param {SectionTitleProps} props - The properties passed to the component.
 * @returns {JSX.Element} The rendered SectionTitle component.
 */
const SectionTitle: React.FC<SectionTitleProps> = ({
  title,
  highlightedWords,
  heightClass = '',
  widthClass = '',
  align = 'center',
  showBackButton = false,
  handleBackClick,
  titleClassName,
  BackbuttonClassName,
  isPx = true,
  showOnMobile
}) => {
  const { t } = useTranslation();

  const alignmentClass = align === 'left' ? 'justify-start text-left' : 'justify-center text-center';

  // Function to render title with highlighted parts
  const renderTitle = () => {
    if (!highlightedWords || highlightedWords.length === 0) return title;

    // Create a regex to match any of the highlighted words, case-insensitively
    // We sort by length descending to match longer phrases first
    const sortedHighlights = [...highlightedWords].sort((a, b) => b.length - a.length);
    const regex = new RegExp(`(${sortedHighlights.map(hw => hw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
    
    const parts = title.split(regex);
    
    return parts
      .filter(part => part !== '')
      .map((part, index) => {
        const isHighlighted = highlightedWords.some(hw => hw.toLowerCase() === part.toLowerCase());
        
        if (isHighlighted) {
          return (
            <span 
              key={index} 
              className="bg-custom-gradient bg-clip-text text-transparent inline-block transition-all duration-300"
              style={{ 
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundImage: 'linear-gradient(to right, #3b82f6, #10b981)'
              }}
            >
              {part}
            </span>
          );
        }
        return <span key={index} className="inline-block">{part}</span>;
      });
  };

  return (
    <div className={`flex my-1 sm:my-2 lg:my-[2px] w-full ${heightClass} ${widthClass} ${alignmentClass}`}>
      <div className="flex w-full relative items-center justify-center">
        <div className={`absolute left-0 ${isPx ? '!px-2' : 'px-0'}`} style={{ minWidth: 80 }}>
          {showBackButton ? (
            <button
              onClick={handleBackClick}
              className={`flex items-center gap-1 px-2 py-1 text-gray-600 hover:text-gray-800 transition-colors ${showOnMobile ? 'inline-flex' : 'hidden sm:inline-flex'} ${BackbuttonClassName}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="font-medium text-lg">{t('back')}</span>
            </button>
          ) : null}
        </div>
        {title && (
          <h1
            className={`text-2xl sm:text-3xl font-[900] flex flex-wrap gap-x-1 p-1 sm:p-2 lg:p-2 leading-tight tracking-tight ${alignmentClass} ${titleClassName}`}
          >
            {renderTitle()}
          </h1>
        )}
      </div>
    </div>
  );
};

export default SectionTitle;
