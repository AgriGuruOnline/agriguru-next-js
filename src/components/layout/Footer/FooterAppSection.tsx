'use client';

import React from 'react';
import Image from 'next/image';
import Container from '@/components/common/Container';
import { useSite } from '@/context/SiteContext';
import { cn } from '@/utils/cn';

import { useTranslation } from 'react-i18next';

interface SocialMediaIcon {
  type: string;
  url: string;
  icon: string;
  color: string;
}

const FooterAppSection = ({ socialMediaIcons = [] }: { socialMediaIcons?: SocialMediaIcon[] }) => {
  const { t } = useTranslation();
  const { siteSettings } = useSite();
  const footerSettings = siteSettings?.footer_settings;
  const siteLogo = siteSettings?.site_info?.site_logo;
  const imageBaseUrl = 'https://assets.agriguruonline.com/';

  const handleDownload = (link?: string) => {
    if (link) window.open(link, '_blank');
  };

  return (
    <div className="w-full bg-white dark:bg-[#1A1919] py-10 md:py-16 overflow-hidden">
      <Container>
        {/* Header Tagline & Title */}
        <div className="flex flex-col items-center gap-3 text-center mb-10 md:mb-16">
          <p className="text-[16px] sm:text-[20px] md:text-[24px] bg-gradient-to-r from-[#1B84FF] via-[#10B981] to-[#1B84FF] bg-clip-text text-transparent font-semibold italic">
            &ldquo;{t('your_app_your_way')}&rdquo;
          </p>
          <h2 className="text-[24px] sm:text-[30px] md:text-[36px] lg:text-[42px] font-extrabold text-gray-900 dark:text-white leading-tight tracking-tight">
            {t('download_agriguru_online_today')}
          </h2>
        </div>

        {/* Main Section: Side columns hidden on mobile, flanking logo on Tablet+ */}
        <div className="flex flex-col sm:flex-row justify-center sm:justify-between items-center w-full gap-10 md:gap-8 lg:gap-12 max-w-6xl mx-auto">
          
          {/* Apple Store Column - Hidden on Mobile, Left on Tablet+ */}
          <div className="hidden sm:flex flex-col items-center gap-4 md:gap-6 lg:w-[200px]">
            <div 
              className="relative w-[130px] md:w-[150px] lg:w-[160px] aspect-[3/1] transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-sm hover:shadow-xl rounded-xl overflow-hidden"
              onClick={() => handleDownload(footerSettings?.app_store_link)}
            >
              <Image src="/media/app/download-apple.svg" alt="App Store" fill className="object-contain" />
            </div>
            <div className="group relative w-[100px] md:w-[120px] lg:w-[140px] aspect-square border border-gray-100 dark:border-white/5 p-3 rounded-2xl bg-white shadow-sm hover:shadow-2xl transition-all duration-500 hover:-rotate-2">
              <Image src="/media/app/apple-qr.svg" alt="App Store QR" fill className="object-contain p-2" />
              <div className="absolute inset-0 bg-blue-500/[0.02] opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity pointer-events-none" />
            </div>
          </div>

          {/* Center Column: Logo and Social Media - Always Visible */}
          <div className="flex flex-col items-center gap-8 md:gap-10">
            {/* Logo Section */}
            <div className="relative group">
              <div className="absolute -inset-6 bg-gradient-to-r from-blue-500/10 to-green-500/10 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
              <div className="relative w-[140px] sm:w-[130px] md:w-[170px] lg:w-[200px] aspect-square transform transition-all duration-700 group-hover:scale-105">
                <Image 
                  src={siteLogo ? `${imageBaseUrl}${siteLogo}` : '/media/app/agriguru-logo-circle.svg'} 
                  alt="AgriGuru" 
                  fill 
                  className="object-contain dark:hidden filter drop-shadow-xl" 
                  priority
                />
                <Image 
                  src={siteLogo ? `${imageBaseUrl}${siteLogo}` : '/media/app/agriguru-logo-circle-dark.svg'} 
                  alt="AgriGuru" 
                  fill 
                  className="object-contain hidden dark:block filter drop-shadow-xl" 
                  priority
                />
              </div>
            </div>
            
            {/* Social Media Section - Unified below logo */}
            <div className="flex items-center justify-center flex-wrap gap-4 sm:gap-3 md:gap-4 lg:gap-6">
              {socialMediaIcons.map((social) => (
                <a 
                  key={social.type} 
                  href={social.url} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className={cn(
                    "relative group flex items-center justify-center transition-all duration-500 hover:-translate-y-2 active:scale-95 shadow-lg rounded-full overflow-hidden",
                    // Dynamic Sizing Path: Small on mobile -> Even smaller on small tablet -> Medium on tablet -> Large on desktop
                    "w-9 h-9 sm:w-8 sm:h-8 md:w-10 md:h-10 lg:w-11 lg:h-11"
                  )}
                  style={{ backgroundColor: social.color }}
                >
                  <div className="relative w-4 h-4 sm:w-4 sm:h-4 md:w-5 md:h-5 lg:w-6 lg:h-6 z-10 transition-transform duration-500 group-hover:scale-125">
                    <Image 
                      src={social.icon} 
                      alt={social.type} 
                      fill 
                      className="object-contain brightness-0 invert" 
                    />
                  </div>
                  {/* Glossy Overlay */}
                  <div className="absolute top-0 left-0 w-full h-[35%] bg-white/10 group-hover:bg-white/20 transition-all" />
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 bg-white/10 transition-opacity duration-300" />
                </a>
              ))}
            </div>
          </div>

          {/* Google Play Column - Hidden on Mobile, Right on Tablet+ */}
          <div className="hidden sm:flex flex-col items-center gap-4 md:gap-6 lg:w-[200px]">
            <div 
              className="relative w-[130px] md:w-[150px] lg:w-[160px] aspect-[3/1] transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-sm hover:shadow-xl rounded-xl overflow-hidden"
              onClick={() => handleDownload(footerSettings?.play_store_link)}
            >
              <Image src="/media/app/download-android.svg" alt="Play Store" fill className="object-contain" />
            </div>
            <div className="group relative w-[100px] md:w-[120px] lg:w-[140px] aspect-square border border-gray-100 dark:border-white/5 p-3 rounded-2xl bg-white shadow-sm hover:shadow-2xl transition-all duration-500 hover:rotate-2">
              <Image src="/media/app/android-qr.svg" alt="Play Store QR" fill className="object-contain p-2" />
              <div className="absolute inset-0 bg-green-500/[0.02] opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity pointer-events-none" />
            </div>
          </div>

        </div>
      </Container>
    </div>
  );
};

export default FooterAppSection;

