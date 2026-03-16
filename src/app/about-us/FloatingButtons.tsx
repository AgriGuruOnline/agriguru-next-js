'use client';

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";

interface FloatingButton {
  id: string;
  href?: string;
  onClick?: () => void;
  icon: string;
  alt: string;
  bgColor: string;
  shadow: string;
  size?: string;
}

interface FloatingButtonsProps {
  buttons?: FloatingButton[];
}

const defaultButtons: FloatingButton[] = [
  {
    id: 'whatsapp',
    href: '#',
    icon: '/media/app/whatsapp-white.svg',
    alt: 'WhatsApp',
    bgColor: 'bg-whatsapp-green',
    shadow: 'shadow-whatsapp',
  },
];

export default function FloatingButtons({ buttons = defaultButtons }: FloatingButtonsProps) {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 100);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const allButtons = [
    ...buttons,
    ...(showScrollTop ? [{
      id: 'scroll-top',
      onClick: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
      icon: 'scroll-up',
      alt: 'Scroll to top',
      bgColor: 'bg-white dark:bg-gray-800',
      shadow: 'shadow-dark-light dark:shadow-dark-heavy',
      size: 'w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8',
    }] : []),
  ];

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 md:bottom-10 md:right-10 flex flex-col gap-3 sm:gap-4 z-50">
      {allButtons.map((button) => (
        button.href ? (
          <Link
            key={button.id}
            href={button.href}
            className={`w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 ${button.bgColor} text-white rounded-full flex items-center justify-center ${button.shadow} hover:scale-110 transition-all group`}
          >
            {button.icon === 'scroll-up' ? (
              <svg className={`${button.size} text-gray-800 dark:text-white group-hover:-translate-y-1 transition-transform`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 15l7-7 7 7" />
              </svg>
            ) : (
              <Image src={button.icon} alt={button.alt} width={40} height={40} className="w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10" />
            )}
          </Link>
        ) : (
          <button
            key={button.id}
            onClick={button.onClick}
            className={`w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 ${button.bgColor} rounded-full flex items-center justify-center ${button.shadow} hover:scale-110 transition-all group border-2 border-gray-800 dark:border-white`}
          >
            <svg className={`${button.size} text-gray-800 dark:text-white group-hover:-translate-y-1 transition-transform`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 15l7-7 7 7" />
            </svg>
          </button>
        )
      ))}
    </div>
  );
}