import type { Metadata, Viewport } from "next";
import "./globals.css";
import "@/assets/css/all.css"; // Import FontAwesome
import "@/i18n/I18"; // Initialize i18n

import { SITE_CONFIG } from "@/constants/config";
import MainLayout from "@/components/layout/MainLayout";
import { ThemeProvider } from "@/context/ThemeContext";
import { SiteProvider } from "@/context/SiteContext";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import { Toaster } from "sonner";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  title: {
    default: SITE_CONFIG.name,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.description,
  metadataBase: new URL(SITE_CONFIG.url),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={cn("font-sans", geist.variable)}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const savedTheme = localStorage.getItem('theme');
                const theme = savedTheme || 'system';
                let resolvedTheme = 'light';
                
                if (theme === 'system') {
                  resolvedTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                } else {
                  resolvedTheme = theme;
                }
                
                if (resolvedTheme === 'dark') {
                  document.documentElement.classList.add('dark');
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body
        className={`antialiased`}
      >
        <ThemeProvider>
          <SiteProvider>
            <MainLayout>
              {children}
            </MainLayout>
            <Toaster position="top-right" duration={3000} closeButton richColors expand={true} />
          </SiteProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
