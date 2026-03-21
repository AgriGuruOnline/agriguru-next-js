import Image from "next/image";
import { useTranslation } from "react-i18next";

interface Product {
  id: string;
  name?: string;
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
    <div className="bg-card rounded-xl overflow-hidden transition-all group cursor-pointer hover:-translate-y-2 border border-transparent hover:border-gray-200 dark:hover:border-white/10 shadow-sm">
      <div className="h-32 md:h-44 bg-background relative overflow-hidden">
        {product.image ? (
          <Image
            src={`https://assets.agriguruonline.com/${product.image}`}
            alt={product.name || 'Product'}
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
      <div className="p-3 text-center">
        <h3 className="font-black text-[#002E52] dark:text-white text-[14px] md:text-[16px] group-hover:text-agri-blue transition-colors line-clamp-1 mb-1">
          {product.name}
        </h3>
        <p className="text-[12px] text-gray-600 dark:text-gray-400 font-black uppercase tracking-widest">
          {product.category_name || t('featured_product')}
        </p>
      </div>
    </div>
  );
}