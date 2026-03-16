'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GoogleReCaptchaProvider } from 'react-google-recaptcha-v3';
import PageHeader from "@/components/common/PageHeader";
import ContactCard from "@/components/common/ContactCard";
import ContactUsForm from "@/components/common/ContactUsForm";
import MapCard from "@/components/common/MapCard";
import Container from "@/components/common/Container";

type ContactFormData = {
  fullName: string;
  email: string;
  phone: string;
  country: string;
  message: string;
  source?: string;
};

export default function ContactUsPage() {
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (result.success) {
        alert(result.message);
      } else {
        throw new Error(result.message);
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      alert('There was an error sending your message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <GoogleReCaptchaProvider 
      reCaptchaKey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || ""}
      scriptProps={{
        async: false,
        defer: false,
        appendTo: "head",
        nonce: undefined,
      }}
    >
      <main className="min-h-screen bg-gray-50 dark:bg-bg-dark-primary font-sans pb-20">
      <PageHeader title="Contact Us" />

      <Container className="pt-12">


        {/* Layout Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Details & Map */}
          <div className="lg:col-span-12 xl:col-span-5 flex flex-col gap-8">
            <ContactCard />
            <MapCard />
          </div>

          {/* Right Column: Form */}
          <div className="lg:col-span-12 xl:col-span-7">
             <ContactUsForm onSubmit={handleSubmit} isSubmitting={isSubmitting} />
          </div>
        </div>
      </Container>
    </main>
    </GoogleReCaptchaProvider>
  );
}