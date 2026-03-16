import axios from 'axios';

const CMS_API_URL = process.env.NEXT_PUBLIC_CMS_URL || 'https://cms-api.agriguruonline.cloud';
const TRED_API_URL = process.env.NEXT_PUBLIC_TRADING_URL || 'https://trading-api.agriguruonline.cloud';
const USER_API_URL = process.env.NEXT_PUBLIC_USER_URL || 'https://user-api.agriguruonline.cloud';

export const cmsApi = axios.create({
  baseURL: CMS_API_URL,
});

export const tredApi = axios.create({
  baseURL: TRED_API_URL,
});

export const userApi = axios.create({
  baseURL: USER_API_URL,
});

export const ENDPOINTS = {
  SITE_SETTINGS: '/sitesettings',
  HOME: '/dashboard?is_active=true',
};
