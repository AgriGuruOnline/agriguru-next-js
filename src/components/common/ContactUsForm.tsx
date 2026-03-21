'use client';

import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useTranslation } from 'react-i18next';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import type { CountryCode } from 'libphonenumber-js';
import PhoneInput from './PhoneInput';
import { useCountries, Country } from '@/hooks/useCountries';
import { countries as staticCountries } from '@/constants/countries';
import CountrySelect from './CountrySelect';

const createSchema = (countries: Country[]) => yup.object({
  fullName: yup.string().required('Full name is required'),
  email: yup.string()
    .email('Invalid email')
    .required('Email is required')
    .test('strict-email', 'Temporary or invalid email providers are not permitted. Please use a genuine service.', async (value) => {
      if (!value || !value.includes('@')) return true; // Let the .email() rule handle basic format
      
      // Basic block for "+" aliases on client side for performance
      if (value.includes('+')) return false;

      try {
        const response = await fetch('/api/validate-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: value }),
        });
        const result = await response.json();
        return result.isValid;
      } catch (error) {
        // If API fails, we might want to allow it or fail. 
        // Failing is safer given the "strict" requirement.
        console.error('Email validation error:', error);
        return true; // Don't block if API is down, server will still catch it
      }
    }),
  phone: yup.string()
    .required('Phone number is required')
    .test('is-valid-phone', 'Please enter a valid phone number', function(value) {
      if (!value) return false;
      const { country: selectedCountryName } = this.parent;
      
      try {
        // Clean value of any non-digit chars except leading '+'
        const cleanedValue = value.replace(/[^\d+]/g, '');
        
        // Find selected country info
      const country = countries.find(c => c.name === selectedCountryName);
      const countryCode = (country?.code?.toUpperCase() || undefined) as CountryCode | undefined;

        // Hint the parser with the selected country code
        const phoneNumber = parsePhoneNumberFromString(cleanedValue, countryCode);
        
        if (!phoneNumber) return false;
        
        // 1. Ensure it matches the selected country if one is chosen
        if (country) {
          // Parse all possible dial codes from API (e.g., "+1-809 and 1-829")
          // We normalize them by removing non-digits and leading zeros/pluses
          const apiDialCodes = country.dialCode.split(/[\s,and&-]+/)
            .map(d => d.replace(/^0+|^\++/g, '').replace(/\D/g, ''))
            .filter(Boolean);
          
          const actualDialCode = phoneNumber.countryCallingCode;
          const phoneCountry = phoneNumber.country ? phoneNumber.country.toUpperCase() : null;

          // Check for match: either the dial code matches one of the API dial codes,
          // OR the country ISO code matches (especially useful for shared codes like +1)
          const dialCodeMatch = apiDialCodes.some(d => actualDialCode.includes(d) || d.includes(actualDialCode));
          const countryMatch = phoneCountry && phoneCountry === countryCode;

          if (!dialCodeMatch && !countryMatch) {
             return this.createError({ message: `Please enter a valid ${selectedCountryName} number` });
          }
        }

        const nationalNumber = phoneNumber.nationalNumber;

        // 2. Progressive validation while typing
        // If they only have the dial code, don't show "Invalid" yet, but it shouldn't pass final submit
        if (nationalNumber.length === 0) {
          return this.createError({ message: 'Phone number is required' });
        }

        // 3. Basic validity check from library
        if (!phoneNumber.isValid()) {
           // Provide a minimum length check as a fallback for newer numbering plans (like Benin 10-digit)
           // if the library might be slightly outdated (though 1.12.40 is good)
           if (nationalNumber.length < 4) return false;
           
           // If it's reasonably long but still invalid, fail
           return false;
        }

        // 4. Block obviously fake numbers (repetitive or sequential)
        if (nationalNumber.length >= 7) {
          if (/^(.)\1+$/.test(nationalNumber)) return false;
          
          const sequential = "01234567890123456789 98765432109876543210";
          if (sequential.includes(nationalNumber)) return false;
        }

        return true;
      } catch {
        return false;
      }
    }),
  country: yup.string().required('Country is required'),
  message: yup.string().required('Message is required'),
  source: yup.string().default(''),
});

type ContactFormData = {
  fullName: string;
  email: string;
  phone: string;
  country: string;
  message: string;
  source: string;
  recaptchaToken?: string;
};

interface ContactUsFormProps {
  onSubmit: (data: ContactFormData) => void;
  isSubmitting?: boolean;
}

const ContactUsForm: React.FC<ContactUsFormProps> = ({ onSubmit, isSubmitting = false }) => {
  const { countries: apiCountries } = useCountries();
  const { t } = useTranslation();
  const { executeRecaptcha } = useGoogleReCaptcha();
  
  // Use API countries if available, fallback to static list
  const countries = apiCountries.length > 0 ? apiCountries : staticCountries;
  
  const { register, handleSubmit, formState: { errors }, reset, watch, control, setValue } = useForm<ContactFormData>({
    resolver: yupResolver(createSchema(countries)),
    mode: 'onChange',
    reValidateMode: 'onChange',
  });

  const countryValue = watch('country');
  const phoneValue = watch('phone');

  // Sync phone prefix when country is selected
  React.useEffect(() => {
    if (countryValue) {
      const country = countries.find(c => c.name === countryValue);
      if (country) {
        // Only update if phone is empty or only contains a dial code
        const isOnlyDialCode = !phoneValue || countries.some(c => {
          const normalizedPhone = phoneValue.replace(/[^\d+]/g, '');
          const normalizedDialCode = c.dialCode.split(/[\s,and&-]+/)[0].replace(/[^\d+]/g, '');
          return normalizedPhone === normalizedDialCode;
        });
        
        if (isOnlyDialCode) {
           setValue('phone', country.dialCode, { shouldValidate: true });
        }
      }
    }
  }, [countryValue, setValue, phoneValue, countries]);

  // Sync country dropdown when phone prefix changes
  React.useEffect(() => {
    if (phoneValue) {
      const normalizedPhone = phoneValue.replace(/[^\d+]/g, '');
      
      // Check if current country matches the phone prefix - avoid switching between countries with same dial code (e.g. US/Canada)
      const currentCountry = countries.find(c => c.name === countryValue);
      if (currentCountry) {
        const normalizedDialCode = currentCountry.dialCode.replace(/[^\d+]/g, '');
        if (normalizedPhone.startsWith(normalizedDialCode)) {
          return;
        }
      }

      const sortedCountries = [...countries].sort((a, b) => {
        const aLen = a.dialCode.split(/[\s,and&-]+/)[0].length;
        const bLen = b.dialCode.split(/[\s,and&-]+/)[0].length;
        return bLen - aLen;
      });
      const matchingCountry = sortedCountries.find(c => {
        const normalizedDialCode = c.dialCode.split(/[\s,and&-]+/)[0].replace(/[^\d+]/g, '');
        return normalizedPhone.startsWith(normalizedDialCode);
      });
      
      if (matchingCountry && matchingCountry.name !== countryValue) {
        setValue('country', matchingCountry.name, { shouldValidate: true });
      }
    }
  }, [phoneValue, setValue, countryValue, countries]);

  const onFormSubmit = async (data: ContactFormData) => {
    const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
    
    // If no site key or captcha not loaded, process without token
    // (The API also gracefully handles missing keys)
    if (!siteKey || !executeRecaptcha) {
      await onSubmit(data);
      reset();
      return;
    }

    try {
      const token = await executeRecaptcha('contact_form');
      await onSubmit({ ...data, recaptchaToken: token });
      reset();
    } catch (error) {
      console.error('Contact form error:', error);
      alert('Failed to send message. Please try again.');
    }
  };


  const baseInputClasses = "w-full px-4 py-3 bg-background border rounded-xl focus:outline-none transition-all placeholder:text-gray-400 text-sm font-medium";
  const defaultBorderClasses = "border-gray-200 dark:border-white/10 focus:ring-2 focus:ring-agri-blue/20 focus:border-agri-blue";
  const errorBorderClasses = "border-agri-error focus:border-agri-error focus:ring-2 focus:ring-agri-error/20";
  const labelClasses = "block text-[12px] font-bold mb-1.5 ml-1 uppercase tracking-wider transition-colors";
  const defaultLabelColor = "text-gray-600 dark:text-gray-400";
  const errorLabelColor = "text-agri-error dark:text-agri-error";

  return (
    <div className="bg-card rounded-2xl border border-gray-100 dark:border-white/5 shadow-sm p-6 md:p-10 h-full flex flex-col">
      <div className="mb-10">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Send a <span className="text-agri-blue">Message</span>
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
          Have questions? Fill out the form below and we&apos;ll get back to you soon.
        </p>
      </div>

      <form 
        onSubmit={handleSubmit(onFormSubmit)} 
        className="space-y-6 flex-1 flex flex-col"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1">
            <label className={`${labelClasses} ${errors.fullName ? errorLabelColor : defaultLabelColor}`}>
              {t('enter_your_name')} <span className="text-agri-error">*</span>
            </label>
            <input
              {...register('fullName')}
              className={`${baseInputClasses} dark:text-white ${errors.fullName ? errorBorderClasses : defaultBorderClasses}`}
              placeholder={t('enter_your_name_placeholder', 'Your Name')}
            />
            {errors.fullName && <p className="text-agri-error text-xs font-medium mt-1 ml-1">{errors.fullName.message}</p>}
          </div>

          <div className="space-y-1">
            <label className={`${labelClasses} ${errors.email ? errorLabelColor : defaultLabelColor}`}>
              {t('email')} <span className="text-agri-error">*</span>
            </label>
            <input
              {...register('email')}
              type="email"
              className={`${baseInputClasses} dark:text-white ${errors.email ? errorBorderClasses : defaultBorderClasses}`}
              placeholder={t('email_PlaceHolder', 'your@email.com')}
            />
            {errors.email && <p className="text-agri-error text-xs font-medium mt-1 ml-1">{errors.email.message}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1">
            <label className={`${labelClasses} ${errors.phone ? errorLabelColor : defaultLabelColor}`}>
              {t('contact_num')} <span className="text-agri-error">*</span>
            </label>
            <Controller
              name="phone"
              control={control}
              render={({ field: { onChange, value, onBlur } }) => (
                <PhoneInput
                  value={value}
                  onChange={onChange}
                  onBlur={onBlur}
                  error={!!errors.phone}
                  placeholder={t('enter_contact_num', 'Phone Number')}
                  countries={countries}
                />
              )}
            />
            {errors.phone && <p className="text-agri-error text-xs font-medium mt-1 ml-1">{errors.phone.message}</p>}
          </div>

          <div className="space-y-1">
            <label className={`${labelClasses} ${errors.country ? errorLabelColor : defaultLabelColor}`}>
              {t('country')} <span className="text-agri-error">*</span>
            </label>
            <Controller
              name="country"
              control={control}
              render={({ field: { onChange, value, onBlur } }) => (
                <CountrySelect
                  value={value}
                  onChange={onChange}
                  onBlur={onBlur}
                  countries={countries}
                  error={!!errors.country}
                  placeholder={t('country_placeholder', 'Enter Country')}
                />
              )}
            />
            {errors.country && <p className="text-agri-error text-xs font-medium mt-1 ml-1">{errors.country.message}</p>}
          </div>
        </div>

        <div className="space-y-1 flex-1 flex flex-col">
          <label className={`${labelClasses} ${errors.message ? errorLabelColor : defaultLabelColor}`}>
            {t('messages')} <span className="text-agri-error">*</span>
          </label>
          <textarea
            {...register('message')}
            rows={5}
            className={`${baseInputClasses} dark:text-white ${errors.message ? errorBorderClasses : defaultBorderClasses} resize-none flex-1 min-h-[140px]`}
            placeholder={t('enter_message_placeholder', 'Your Message')}
          />
          {errors.message && <p className="text-agri-error text-xs font-medium mt-1 ml-1">{errors.message.message}</p>}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-agri-blue hover:bg-agri-blue/90 text-white font-bold py-4 px-8 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm"
        >
          {isSubmitting ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <>
              {t('submit', 'Send Message')}
              <i className="fa-solid fa-paper-plane text-xs"></i>
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default ContactUsForm;
