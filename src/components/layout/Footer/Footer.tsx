'use client';

import React from 'react';
import Container from '@/components/common/Container';
import FooterAppSection from './FooterAppSection';
import FooterMenus from './FooterMenus';
import { useSite } from '@/context/SiteContext';
import { cn } from '@/utils/cn';

import { useTranslation } from 'react-i18next';

const Footer = () => {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();
  const { siteSettings } = useSite();
  const s = siteSettings?.footer_settings;

  const socialMediaIcons = [
    { type: 'facebook', url: s?.facebook_link, color: '#1877F2', icon: '/media/app/facebook.svg' },
    { type: 'instagram', url: s?.instagram_link, color: '#E4405F', icon: '/media/app/instagram.svg' },
    { type: 'x', url: s?.twitter_link, color: '#000000', icon: '/media/app/x-white.svg' },
    { type: 'youtube', url: s?.youtube_link, color: '#FF0000', icon: '/media/app/youtube.svg' },
    { type: 'linkedin', url: s?.linkedin_link, color: '#0A66C2', icon: '/media/app/linkedin.svg' },
    { type: 'whatsapp', url: `https://wa.me/918980131000`, color: '#25D366', icon: '/media/app/whatsapp.svg' },
  ];

  return (
    <footer className="footer dark:bg-[#1A1919] bg-white pb-20 sm:pb-0">
      {/* App Download Section (includes Logo and Socials) */}
      <FooterAppSection socialMediaIcons={socialMediaIcons} />

      {/* Main Menus */}
      <div className="bg-[#EAEAEA] dark:bg-[#211F1F]">
        <Container className="py-6">
          <FooterMenus />
        </Container>
      </div>

      {/* Copyright Info */}
      <div className="bg-[#EAEAEA] dark:bg-[#211F1F] border-t border-gray-border/10">
        <div className="container-fixed flex flex-row justify-center items-center">
            <div className="pt-2 pb-2 lg:p-5">
              <div className="flex gap-2 font-normal text-[12px] sm:text-[20px] whitespace-nowrap text-gray-800 dark:text-white/90">
                {t('copyrightWord')} &copy; {currentYear} AgriGuru. {t('all_rights_reserved')}.
              </div>
            </div>
        </div>
      </div>

      {/* Decorative Bottom Bar */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#002E52] to-[#2AAF85]"></div>
    </footer>
  );
};

export default Footer;

