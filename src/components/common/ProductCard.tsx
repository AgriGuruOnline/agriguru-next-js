import Image from "next/image";
import { useTranslation } from "react-i18next";

interface Product {
  id: string;
  name: string;
  image?: string;
  category_name?: string;
  // add other fields as needed
}

interface ProductCardProps {
  product: Product;
  index: number;
}

export default function ProductCard({ product, index }: ProductCardProps) {
  const { t } = useTranslation();

  return (
    <div className="bg-white dark:bg-bg-dark-primary rounded-[40px] overflow-hidden shadow-sm hover:shadow-2xl transition-all border border-gray-100 dark:border-white/5 group cursor-pointer hover:-translate-y-2">
      <div className="h-48 md:h-64 bg-gray-100 dark:bg-white/5 relative overflow-hidden">
        {product.image ? (
          <Image
            src={`https://assets.agriguruonline.com/${product.image}`}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-110 transition-transform duration-700"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            priority={index < 5}
            loading={index < 5 ? "eager" : "lazy"}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 font-bold">{t('product_image')}</div>
        )}
        <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
      </div>
      <div className="p-6 text-center">
        <h3 className="font-black text-[#002E52] dark:text-white text-lg md:text-xl group-hover:text-agri-blue transition-colors line-clamp-1 mb-1">
          {product.name}
        </h3>
        <p className="text-xs md:text-sm text-gray-400 font-black uppercase tracking-widest">
          {product.category_name || t('featured_product')}
        </p>
      </div>
    </div>
  );
}