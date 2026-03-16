import { useTranslation } from "react-i18next";
import { cn } from '@/utils/cn';

interface MarketRate {
  commodity: string;
  price: number;
  change: number;
  unit: string;
  location: string;
  date: string;
}

interface MarketRateCardProps {
  rate: MarketRate;
}

export default function MarketRateCard({ rate }: MarketRateCardProps) {
  const { t } = useTranslation();

  return (
    <div className="bg-gray-50 dark:bg-bg-dark-secondary p-6 rounded-[32px] border border-gray-100 dark:border-white/5 hover:shadow-2xl transition-all group hover:-translate-y-2 cursor-pointer shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <span className="text-[14px] font-black text-[#504F4F] dark:text-gray-400 uppercase tracking-widest">{rate.commodity}</span>
        <span className={cn(
          "text-[12px] font-black px-3 py-1 rounded-full",
          rate.change > 0 ? "bg-agri-success/10 text-agri-success" : "bg-agri-error/10 text-agri-error"
        )}>
          {rate.change > 0 ? '↑' : '↓'} {Math.abs(rate.change)}%
        </span>
      </div>
      <div className="text-3xl font-black text-gray-900 dark:text-white mb-2 tracking-tight">
        {rate.price} <span className="text-lg font-bold text-gray-400">/{rate.unit}</span>
      </div>
      <div className="text-[14px] text-gray-400 font-bold tracking-wide uppercase">
        {rate.location} • {rate.date}
      </div>
    </div>
  );
}