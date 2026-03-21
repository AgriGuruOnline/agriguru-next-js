import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

export interface Country {
  id?: string;
  name: string;
  code: string;
  dialCode: string;
  flag: string;
  iso3?: string;
  translations?: { name: string; lang_code: string }[];
}

const cachedCountries: { [lang: string]: Country[] } = {};

const IMAGE_BASE_URL = 'https://assets.agriguruonline.com/';

export function useCountries(langOverride?: string) {
  const { i18n } = useTranslation();
  const lang = langOverride || i18n.language || 'en';
  const [countries, setCountries] = useState<Country[]>(cachedCountries[lang] || []);
  const [loading, setLoading] = useState(!cachedCountries[lang]);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (cachedCountries[lang] && cachedCountries[lang].length > 0) {
      setLoading(false);
      return;
    }

    type CountryApiResponse = {
      id: string;
      name: string;
      iso2?: string;
      iso3?: string;
      phone_code?: string;
      flag?: string;
    };

    async function fetchCountries() {
      try {
        const response = await fetch(`/api/countries?lang_code=${lang}`);
        if (!response.ok) {
          throw new Error('Failed to fetch countries');
        }
        const apiData = await response.json();
        
        // Map API data to the structure used in the app if necessary
        // The app expects: { name, code, dialCode, flag }
        const mappedCountries = (apiData as CountryApiResponse[]).map((c) => {
          let name = c.name;
          const code = (c.iso2 || '').toUpperCase();
          let dialCode = c.phone_code || '';

          // 1. Sanitize dial codes (e.g., "+1-809 and 1-829" -> "+1-809")
          if (dialCode.includes('and')) {
            dialCode = dialCode.split('and')[0].trim();
          }

          // 2. Fix known translation errors from API
          const brokenTranslations: Record<string, string> = {
            'OM': 'Oman',
            'PW': 'Palau',
            'TO': 'Tonga',
            'JE': 'Jersey'
          };
          
          if (brokenTranslations[code]) {
            const suspiciousNames = ['My', 'Mon', 'بلدي', '我的', 'Palace', 'Palais', 'القصر', '宫殿', 'Arrived', 'Arrivé', 'وصلت', '已到达', 'Maillot'];
            if (suspiciousNames.includes(name)) {
               name = brokenTranslations[code];
            }
          }

          return {
            id: c.id,
            name: name,
            code: code,
            dialCode: dialCode,
            flag: c.flag ? (c.flag.startsWith('http') ? c.flag : `${IMAGE_BASE_URL}${c.flag.startsWith('/') ? c.flag.substring(1) : c.flag}`) : '',
            iso3: c.iso3
          };
        });

        cachedCountries[lang] = mappedCountries;
        setCountries(mappedCountries);
      } catch (err) {
        console.error('Error fetching countries:', err);
        setError(err instanceof Error ? err : new Error('Unknown error'));
      } finally {
        setLoading(false);
      }
    }

    fetchCountries();
  }, [lang]);

  return { countries, loading, error };
}
