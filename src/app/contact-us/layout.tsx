import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us | AgriGuru Online",
  description: "Get in touch with AgriGuru Online. Contact us for inquiries about agricultural commodities, trading platform support, and business partnerships.",
  keywords: ["contact", "support", "agricultural commodities", "trading platform", "customer service"],
  openGraph: {
    title: "Contact Us | AgriGuru Online",
    description: "Reach out to AgriGuru Online for all your agricultural commodity trading needs and support.",
    type: "website",
  },
};

export default function ContactUsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}