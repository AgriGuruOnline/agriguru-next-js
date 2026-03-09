/**
 * Global application configuration.
 * Centralizing constants makes the project easier to maintain at scale.
 */
export const SITE_CONFIG = {
  name: 'AgriGuru Online',
  description: 'The ultimate platform for agricultural commodity insights and prices.',
  url: process.env.NEXT_PUBLIC_APP_URL || 'https://agriguruonline.com',
  ogImage: 'https://agriguruonline.com/og.jpg',
  links: {
    twitter: 'https://twitter.com/agriguru',
    facebook: 'https://facebook.com/agriguru',
  },
};

export const API_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api',
  timeout: 10000,
};

export const REVALIDATION_TIMES = {
  SHORT: 30, // 30 seconds
  MEDIUM: 3600, // 1 hour
  LONG: 86400, // 24 hours
};
