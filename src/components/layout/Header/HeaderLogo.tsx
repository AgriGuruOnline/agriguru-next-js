'use client';

import Link from 'next/link';
import Image from 'next/image';
import { cn } from '@/utils/cn';
import { useSite } from '@/context/SiteContext';

interface HeaderLogoProps {
  className?: string;
  isMobile?: boolean;
}

const HeaderLogo = ({ className, isMobile }: HeaderLogoProps) => {
  const { siteSettings } = useSite();
  const siteLogo = siteSettings?.site_info?.site_logo;
  const imageBaseUrl = 'https://assets.agriguruonline.com/'; // Based on .env

  const lightLogoSrc = siteLogo ? `${imageBaseUrl}${siteLogo}` : '/media/app/agriguru-logo-circle.svg';
  const darkLogoSrc = siteLogo ? `${imageBaseUrl}${siteLogo}` : '/media/app/agriguru-logo-circle-dark.svg';

  return (
    <div className={cn("flex items-center", className)}>
      <Link href="/" className="relative flex items-center gap-2 group">
        <div className="relative h-[38px] w-[38px] md:h-[58px] md:w-[58px] lg:h-[80px] lg:w-[80px] transition-transform duration-300 group-hover:scale-105">
          {/* Light Mode Logo */}
          <div className="dark:hidden relative w-full h-full">
            <Image
              src={lightLogoSrc}
              alt="AgriGuru Logo"
              fill
              className="object-contain"
              priority
            />
          </div>
          {/* Dark Mode Logo */}
          <div className="hidden dark:block relative w-full h-full">
            <Image
              src={darkLogoSrc}
              alt="AgriGuru Logo Dark"
              fill
              className="object-contain"
              priority
            />
          </div>
        </div>
      </Link>
    </div>
  );
};

export default HeaderLogo;
