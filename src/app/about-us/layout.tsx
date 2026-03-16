import { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us | AgriGuru Online",
  description: "Learn about AgriGuru Online - the digital platform revolutionizing agricultural commodity trading with real-time prices, freight rates, and smart documentation solutions.",
  keywords: ["agricultural commodities", "trading platform", "product prices", "freight rates", "smart docs", "agri business"],
  openGraph: {
    title: "About Us | AgriGuru Online",
    description: "Discover how AgriGuru Online transforms global agri-commodity trading with innovative digital solutions.",
    type: "website",
  },
};

export default function AboutUsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}