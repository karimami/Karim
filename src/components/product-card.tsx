import Link from "next/link";
import { formatDZD } from "@/lib/format";

type ProductCardData = {
  slug: string;
  title: string;
  price: number;
  compareAtPrice: number | null;
  images: string[];
  seller: { storeName: string };
};

export function ProductCard({ product }: { product: ProductCardData }) {
  const image = product.images[0];

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group block rounded-lg border border-gray-200 bg-white overflow-hidden hover:shadow-md transition-shadow"
    >
      <div className="aspect-square bg-gray-100 flex items-center justify-center overflow-hidden">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={product.title}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform"
          />
        ) : (
          <span className="text-gray-400 text-sm">Pas d&apos;image</span>
        )}
      </div>
      <div className="p-3">
        <p className="text-xs text-gray-500 truncate">{product.seller.storeName}</p>
        <h3 className="text-sm font-medium text-gray-900 line-clamp-2 mt-0.5 min-h-[2.5rem]">
          {product.title}
        </h3>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-brand-dark font-semibold">{formatDZD(product.price)}</span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-xs text-gray-400 line-through">
              {formatDZD(product.compareAtPrice)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
