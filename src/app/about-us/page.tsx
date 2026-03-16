'use client';

import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import Container from "@/components/common/Container";
import PageHeader from "@/components/common/PageHeader";
import { solutions, features } from "./data";

// Lazy load heavy components
const FloatingButtons = dynamic(() => import("./FloatingButtons"), {
  loading: () => null,
  ssr: false
});

export default function AboutUsPage() {

  return (
    <main className="min-h-screen bg-white dark:bg-bg-dark-primary font-sans overflow-x-hidden relative">
      <PageHeader title="About Us" />

      {/* Hero Section */}
      <section className="py-12 md:py-20 bg-white dark:bg-bg-dark-primary">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="text-4xl md:text-6xl font-black leading-none tracking-tight text-gray-800 dark:text-white">
                AgriGuru Online
              </h2>
              <div className="space-y-4 text-gray-800 dark:text-gray-200 text-lg md:text-xl font-medium leading-relaxed text-justify">
                <p>
                  AgriGuru Online is a digital mobile app and web platform designed to facilitate transparent and efficient buying and selling of agri-commodities such as Rice, Sugar, Grains, Pulses, and Spices from different origins worldwide. It helps users like buyers, sellers, importers, exporters, and traders globally by offering a reliable space for business with multiple integrated solutions.
                </p>
                <p>
                  AgriGuru Online is a reliable and trustworthy platform for all its buyers and sellers. It actively serves as a digital trading platform that helps and unifies the global agri-commodity market all at your fingertips with new technologies and innovations.
                </p>
              </div>
            </div>
            <div className="flex justify-center lg:justify-end">
              <div className="relative w-full max-w-xl">
                <Image
                  src="/media/app/aboutUs1.svg"
                  alt="AgriGuru Online"
                  width={600}
                  height={400}
                  className="w-full h-auto rounded-2xl object-cover"
                  priority
                  sizes="(max-width: 1024px) 100vw, 600px"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Solutions Section */}
      <section className="py-24 bg-white dark:bg-bg-dark-primary">
        <Container>
          <h2 className="text-3xl md:text-5xl font-black text-center text-gray-800 dark:text-white mb-20 tracking-tight">
            Three Global Trade Problems Solutions by AgriGuru Online
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {solutions.map((sol) => (
              <div key={sol.id} className="group bg-gray-50 dark:bg-bg-dark-secondary text-gray-800 dark:text-white p-10 flex flex-col items-center text-center hover:shadow-lg transition-all duration-300 rounded-2xl border border-gray-100 dark:border-white/5">
                <div className="space-y-1 mb-8">
                   <h3 className="text-2xl font-black text-gray-800 dark:text-white uppercase">{sol.title}</h3>
                   <p className="text-agri-border dark:text-gray-300 font-bold text-sm tracking-widest">{sol.subtitle}</p>
                </div>
                <div className="relative w-full aspect-[4/3] mb-4">
                  <Image src={sol.image} alt={sol.title} fill className="object-contain" sizes="(max-width: 768px) 100vw, 33vw" loading="lazy" />
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-gray-50 dark:bg-bg-dark-tertiary">
        <Container>
          <div className="text-center mb-20 space-y-6">
            <h2 className="text-3xl md:text-5xl font-black text-gray-800 dark:text-white tracking-tight">
              AgriGuru Online Mobile App & Web Platform Features
            </h2>
            <p className="text-gray-800 dark:text-gray-200 max-w-3xl mx-auto text-lg md:text-xl font-semibold">
              AgriGuru Online offers a comprehensive range of features, providing significant benefits to exporters and importers in the agricultural business globally, as outlined below:
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {features.map((feature) => (
              <div key={feature.id} className="bg-white dark:bg-bg-dark-primary p-6 rounded-2xl flex items-center gap-6 shadow-sm border border-gray-100 dark:border-white/5">
                <div className="w-16 h-16 relative flex-shrink-0 p-2 bg-gray-100 dark:bg-white/5 rounded-xl border border-gray-100 dark:border-white/5">
                  <Image src={feature.image} alt={feature.title} fill className="object-contain p-2" sizes="64px" loading="lazy" />
                </div>
                <div>
                  <h4 className="text-gray-800 dark:text-white font-black text-lg mb-1">{feature.title}</h4>
                  <p className="text-agri-border dark:text-gray-300 text-sm font-medium leading-tight">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Services Section */}
      <section className="py-24 bg-white dark:bg-[#1A1919]">
        <Container>
          <div className="flex flex-col lg:flex-row items-center gap-20">
            <div className="lg:w-1/2">
              <h2 className="text-3xl md:text-5xl font-black text-gray-800 dark:text-white tracking-tight mb-8">
                AgriGuru Online Services
              </h2>
              <Image
                src="/media/about-us/ag-online-services.svg"
                alt="AgriGuru Online Services"
                width={600}
                height={600}
                className="w-full rounded-2xl"
                sizes="(max-width: 1024px) 100vw, 600px"
                loading="lazy"
              />
            </div>
            <div className="lg:w-1/2 space-y-8">
              <div className="space-y-6 text-gray-800 dark:text-gray-200 text-lg md:text-xl font-medium leading-relaxed text-justify">
                <p>
                  AgriGuru is designed to automate the entire process of buying and selling international agri-commodities from pre-trade to post-trade which is currently often done over phone calls or through emails. With AgriGuru Online, potential clients and users gain access to a one-stop solution for all their agri-commodity needs, including product pricing, freight rates, inquiries, negotiations, contracts, and documentation.
                </p>
                <p>
                  The most substantial advantages of digitalisation are that it decreases the time taken to accomplish the trading task within a few seconds, it does streamline the process, Higher Productivity, Reduce Operational Costs, Increase Transparency, Less Human Error, and Better Decisions Making with transparency.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Download Section */}
      <section className="py-24 bg-gray-50 dark:bg-[#121212] border-t border-gray-100 dark:border-white/5">
        <Container>
          <div className="flex flex-col md:flex-row justify-center items-center gap-12 w-full">
            <div className="flex flex-col items-center">
              <span className="text-gray-800 dark:text-white text-[28px] md:text-lg lg:text-[32px] font-bold mb-8 lg:mb-12">
                Product Price Update
              </span>
              <Image src="/media/about-us/product-price-update.svg" alt="Product Price Update" width={280} height={560} sizes="280px" loading="lazy" />
            </div>
            <div className="flex flex-col items-center">
              <span className="text-gray-800 dark:text-white text-[28px] md:text-lg lg:text-[32px] font-bold mb-8 lg:mb-16">
                Download Mobile App
              </span>
              <Image src="/media/about-us/mobile-app.svg" alt="Download Mobile App" width={320} height={640} sizes="320px" loading="lazy" />
            </div>
            <div className="flex flex-col items-center">
              <span className="text-gray-800 dark:text-white text-[28px] md:text-lg lg:text-[32px] font-bold mb-8 lg:mb-12">
                Freight Rate Update
              </span>
              <Image src="/media/about-us/freight-price-update.svg" alt="Freight Rate Update" width={280} height={560} sizes="280px" loading="lazy" />
            </div>
          </div>
        </Container>
      </section>

      {/* Floating Buttons */}
      <FloatingButtons />

    </main>
  );
}
