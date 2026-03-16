import React from 'react';
import Image from 'next/image';

type ContactInfoProps = {
  variant?: 'call' | 'email' | 'website' | 'location' | 'date' | 'flag';
  contact?: string;
  className?: string;
  flagUrl?: string;
  flagTitle?: string;
  classNameFlag?: string;
  websiteTitle?: string;
  websiteGapClass?: string;
};

const ContactInfo: React.FC<ContactInfoProps> = ({
  variant,
  contact,
  className = 'text-lg font-medium',
  flagUrl,
  classNameFlag,
  flagTitle,
  websiteTitle,
  websiteGapClass
}) => {
  return (
    <div className="flex items-center space-x-3 text-gray-800 dark:text-gray-200">
      {variant === 'call' && (
        <div className="flex items-center">
          <i className="fa-solid fa-phone-volume text-[16px] text-gray-600 dark:text-gray-400"></i>
        </div>
      )}
      {variant === 'email' && (
        <div className="flex items-center"> {/* Added flex items-center for alignment */}
          <i className="fa-solid fa-envelope text-[16px] text-gray-600 dark:text-gray-400"></i>
        </div>
      )}
      {variant === 'website' && (
        <div className={`flex flex-row justify-center items-center ${websiteGapClass || ''}`}>
          <i className="fa-solid fa-globe text-[16px] sm:text-[20px] text-gray-600 dark:text-gray-400"></i>
          <a
            className={`${className} cursor-pointer text-agri-blue hover:text-agri-blue/80 hover:underline`}
            href={websiteTitle}
            target="_blank"
            rel="noopener noreferrer"
          >
            {websiteTitle}
          </a>
        </div>
      )}
      {variant === 'location' && (
        <div className="flex items-center"> {/* Added flex items-center for alignment */}
          <i className="fa-sharp fa-solid fa-location-dot text-[16px] text-gray-600 dark:text-gray-400"></i>
        </div>
      )}
      {variant === 'date' && (
        <i className="fa-solid fa-calendar-days text-[16px] md:text-[24px] mr-3 text-gray-600 dark:text-gray-400"></i>
      )}
      {variant === 'flag' && (
        <div className="flex flex-col justify-center">
          <Image
            src={flagUrl || ''}
            width={56}
            height={36}
            className="mb-2 sm:mb-3 max-h-[36px] max-w-[56px] md:max-h-[46px] md:max-w-[65px] xl:max-h-[65px] xl:max-w-[84px]"
            alt=""
          />
          <span className={`${classNameFlag}`}>{flagTitle}</span>
        </div>
      )}
      <span className={`${className}`}>{contact}</span>
    </div>
  );
};

export default ContactInfo;