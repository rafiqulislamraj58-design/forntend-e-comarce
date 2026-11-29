
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingBag,
  X,
  Check,
  ArrowUpRight,
  PackageCheck,
  AlertCircle,
} from "lucide-react";
import { useCart } from "@/store/cart";
import { toast } from "sonner";

export type Product = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  images?: string[];
  price: number;
  discountPrice?: number | null;
  stock: number;
  sizes?: string[];
  colors?: string[];
  category?: any;
  isFeatured?: boolean;
};

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1590736969955-71cc94901144?w=700";

export function ProductCard({ product }: { product: Product }) {
  const add = useCart((s) => s.add);

  const [open, setOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [adding, setAdding] = useState(false);
  const [imageError, setImageError] = useState(false);

  const addingRef = useRef(false);

  const price = product.discountPrice ?? product.price;

  const hasDiscount =
    product.discountPrice != null &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price;

  const sizes = product.sizes ?? [];
  const colors = product.colors ?? [];

  const outOfStock = product.stock <= 0;
  const lowStock = !outOfStock && product.stock <= 5;

  const img =
    !imageError && product.images?.[0]
      ? product.images[0]
      : FALLBACK_IMAGE;

  const discountPercent = hasDiscount
    ? Math.round(((product.price - price) / product.price) * 100)
    : 0;

  const formatPrice = (value: number) =>
    Number(value).toLocaleString("en-BD");

  const closeModal = useCallback(() => {
    setOpen(false);
    setSelectedSize("");
    setSelectedColor("");
  }, []);

  // Escape key and body scroll handling
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeModal();
      }
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open, closeModal]);

  // Reset image fallback when product changes
  useEffect(() => {
    setImageError(false);
  }, [product._id]);

  const addProductToCart = (withVariants = false) => {
    if (addingRef.current) return;

    addingRef.current = true;
    setAdding(true);

    try {
      add({
        id: product._id,
        productId: product._id,
        name: product.name,
        price,
        image: img,
        quantity: 1,

        ...(withVariants && selectedSize
          ? {
              size: selectedSize,
              selectedSize,
            }
          : {}),

        ...(withVariants && selectedColor
          ? {
              color: selectedColor,
              selectedColor,
            }
          : {}),
      } as any);

      toast.success("Added to bag", {
        description: `${product.name} has been added to your shopping bag.`,
      });

      if (withVariants) closeModal();
    } catch (error) {
      console.error("Add to cart error:", error);
      toast.error("Could not add product to bag");
    } finally {
      addingRef.current = false;
      setAdding(false);
    }
  };

  const handleBagClick = () => {
    if (outOfStock) {
      toast.error("This product is currently out of stock");
      return;
    }

    if (!Number.isFinite(price) || price < 0) {
      toast.error("Product price is unavailable");
      return;
    }

    if (sizes.length > 0 || colors.length > 0) {
      setOpen(true);
      return;
    }

    addProductToCart();
  };

  const handleAddToCart = () => {
    if (sizes.length > 0 && !selectedSize) {
      toast.error("Please select a size");
      return;
    }

    if (colors.length > 0 && !selectedColor) {
      toast.error("Please select a color");
      return;
    }

    if (outOfStock) {
      toast.error("This product is out of stock");
      return;
    }

    addProductToCart(true);
  };

  return (
    <>
      <motion.article
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -5 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="group relative min-w-0 w-full"
      >
        {/* Product Image */}
        <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#eee9e2]">
          <Link
            href={`/products/${product.slug}`}
            aria-label={`View ${product.name}`}
            className="absolute inset-0 block"
          >
            <img
              src={img}
              alt={product.name}
              loading="lazy"
              decoding="async"
              onError={() => setImageError(true)}
              className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.07]"
            />

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-black/[0.03]" />
          </Link>

          {/* Discount Badge */}
          {hasDiscount && (
            <span className="absolute left-2 top-2 z-10 bg-[#29251f] px-2.5 py-1.5 text-[9px] font-medium tracking-[0.12em] text-white sm:left-3 sm:top-3 sm:text-[10px]">
              -{discountPercent}% OFF
            </span>
          )}

          {/* Featured Badge */}
          {product.isFeatured && (
            <span className="absolute right-2 top-2 z-10 flex items-center gap-1 bg-white/95 px-2.5 py-1.5 text-[9px] tracking-[0.12em] text-[#29251f] sm:right-3 sm:top-3">
              <PackageCheck size={11} />
              FEATURED
            </span>
          )}

          {/* Out of Stock */}
          {outOfStock && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/45">
              <span className="border border-white/70 px-5 py-2.5 text-[10px] tracking-[0.25em] text-white">
                SOLD OUT
              </span>
            </div>
          )}

          {/* Desktop Quick Add */}
          {!outOfStock && (
            <button
              type="button"
              onClick={handleBagClick}
              aria-label={`Add ${product.name} to bag`}
              className="absolute bottom-3 right-3 z-20 hidden h-11 w-11 translate-y-3 items-center justify-center bg-white text-[#29251f] opacity-0 shadow-lg transition-all duration-300 hover:bg-[#29251f] hover:text-white group-hover:translate-y-0 group-hover:opacity-100 sm:flex"
            >
              <ShoppingBag size={17} strokeWidth={1.6} />
            </button>
          )}

          {/* View Product */}
          <Link
            href={`/products/${product.slug}`}
            className="absolute bottom-3 left-3 z-10 hidden items-center gap-1.5 bg-white/95 px-3 py-2.5 text-[9px] font-medium uppercase tracking-[0.15em] text-[#29251f] opacity-0 transition-opacity duration-300 hover:bg-[#29251f] hover:text-white group-hover:opacity-100 sm:flex"
          >
            View Details
            <ArrowUpRight size={12} />
          </Link>
        </div>

        {/* Product Information */}
        <div className="pt-3 sm:pt-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <Link
                href={`/products/${product.slug}`}
                className="line-clamp-2 block text-[12px] font-medium leading-5 text-[#29251f] transition-colors duration-300 hover:text-[#a8895e] sm:text-sm sm:leading-6"
              >
                {product.name}
              </Link>

              {/* Price */}
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-[13px] font-semibold text-[#29251f] sm:text-sm">
                  ৳{formatPrice(price)}
                </span>

                {hasDiscount && (
                  <>
                    <del className="text-[11px] text-stone-400 sm:text-xs">
                      ৳{formatPrice(product.price)}
                    </del>

                    <span className="text-[9px] font-medium text-[#9c7650]">
                      Save ৳{formatPrice(product.price - price)}
                    </span>
                  </>
                )}
              </div>

              {/* Stock Status */}
              <div className="mt-2 flex items-center gap-1.5">
                {outOfStock ? (
                  <AlertCircle size={12} className="text-red-500" />
                ) : (
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      lowStock ? "bg-amber-500" : "bg-emerald-600"
                    }`}
                  />
                )}

                <span
                  className={`text-[9px] tracking-wide sm:text-[10px] ${
                    outOfStock
                      ? "text-red-500"
                      : lowStock
                        ? "text-amber-700"
                        : "text-stone-500"
                  }`}
                >
                  {outOfStock
                    ? "Out of stock"
                    : lowStock
                      ? `Only ${product.stock} left`
                      : "In stock"}
                </span>
              </div>
            </div>

            {/* Mobile Add to Bag */}
            <button
              type="button"
              disabled={outOfStock || adding}
              onClick={handleBagClick}
              aria-label={`Add ${product.name} to bag`}
              className="flex h-9 w-9 shrink-0 items-center justify-center border border-stone-300 text-[#29251f] transition-all duration-300 hover:border-[#29251f] hover:bg-[#29251f] hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 sm:hidden"
            >
              <ShoppingBag size={15} strokeWidth={1.7} />
            </button>
          </div>

          {/* Product Variant Info */}
          {(sizes.length > 0 || colors.length > 0) && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {sizes.length > 0 && (
                <span className="text-[9px] text-stone-500">
                  {sizes.length} sizes
                </span>
              )}

              {colors.length > 0 && (
                <>
                  {sizes.length > 0 && (
                    <span className="text-stone-300">·</span>
                  )}
                  <span className="text-[9px] text-stone-500">
                    {colors.length} colors
                  </span>
                </>
              )}
            </div>
          )}
        </div>
      </motion.article>

      {/* Variant Selection Modal */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
            className="fixed inset-0 z-[100] flex items-end justify-center bg-black/55 p-0 backdrop-blur-[3px] sm:items-center sm:p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 45, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.98 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              onClick={(event) => event.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="variant-modal-title"
              className="relative flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden bg-white shadow-2xl sm:max-h-[85vh]"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between border-b border-stone-100 px-5 py-5 sm:px-7">
                <div className="min-w-0 pr-4">
                  <p className="text-[9px] tracking-[0.25em] text-[#a8895e]">
                    MOMENT BORKA
                  </p>

                  <h2
                    id="variant-modal-title"
                    className="serif mt-2 text-xl text-[#29251f] sm:text-2xl"
                  >
                    Choose Your Style
                  </h2>

                  <p className="mt-1.5 line-clamp-2 text-xs text-stone-500">
                    {product.name}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Close modal"
                  className="flex h-9 w-9 shrink-0 items-center justify-center border border-stone-200 text-stone-500 transition hover:border-[#29251f] hover:bg-[#29251f] hover:text-white"
                >
                  <X size={17} />
                </button>
              </div>

              {/* Modal Content */}
              <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
                {/* Price */}
                <div className="mb-7 flex items-center justify-between border-b border-stone-100 pb-5">
                  <span className="text-xs text-stone-500">
                    Your price
                  </span>

                  <div className="flex items-center gap-2">
                    <span className="text-base font-semibold text-[#29251f]">
                      ৳{formatPrice(price)}
                    </span>

                    {hasDiscount && (
                      <del className="text-xs text-stone-400">
                        ৳{formatPrice(product.price)}
                      </del>
                    )}
                  </div>
                </div>

                {/* Size Selection */}
                {sizes.length > 0 && (
                  <section className="mb-8">
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="text-[11px] font-semibold tracking-[0.16em] text-[#29251f]">
                        SELECT SIZE
                      </h3>

                      <span className="text-[10px] text-stone-400">
                        Required
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                      {sizes.map((size) => (
                        <button
                          key={size}
                          type="button"
                          aria-pressed={selectedSize === size}
                          onClick={() => setSelectedSize(size)}
                          className={`flex min-h-11 items-center justify-center border px-2 text-xs transition-all duration-200 ${
                            selectedSize === size
                              ? "border-[#29251f] bg-[#29251f] text-white"
                              : "border-stone-200 text-stone-700 hover:border-[#29251f]"
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                {/* Color Selection */}
                {colors.length > 0 && (
                  <section className="mb-6">
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="text-[11px] font-semibold tracking-[0.16em] text-[#29251f]">
                        SELECT COLOR
                      </h3>

                      <span className="text-[10px] text-stone-400">
                        Required
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {colors.map((color) => (
                        <button
                          key={color}
                          type="button"
                          aria-pressed={selectedColor === color}
                          onClick={() => setSelectedColor(color)}
                          className={`inline-flex min-h-10 items-center gap-2 border px-3 py-2 text-xs transition-all duration-200 ${
                            selectedColor === color
                              ? "border-[#29251f] bg-[#29251f] text-white"
                              : "border-stone-200 text-stone-700 hover:border-[#29251f]"
                          }`}
                        >
                          {color}

                          {selectedColor === color && (
                            <Check size={13} />
                          )}
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                {/* Selection Summary */}
                {(selectedSize || selectedColor) && (
                  <div className="flex flex-wrap gap-2 border-t border-stone-100 pt-4">
                    {selectedSize && (
                      <span className="bg-stone-100 px-3 py-2 text-[10px] text-stone-700">
                        Size: {selectedSize}
                      </span>
                    )}

                    {selectedColor && (
                      <span className="bg-stone-100 px-3 py-2 text-[10px] text-stone-700">
                        Color: {selectedColor}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="border-t border-stone-100 bg-white px-5 py-5 sm:px-7">
                <button
                  type="button"
                  disabled={
                    adding ||
                    (sizes.length > 0 && !selectedSize) ||
                    (colors.length > 0 && !selectedColor)
                  }
                  onClick={handleAddToCart}
                  className="flex min-h-12 w-full items-center justify-center gap-2 bg-[#29251f] px-5 py-4 text-[10px] font-medium tracking-[0.2em] text-white transition-colors hover:bg-[#a8895e] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {adding ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      ADDING...
                    </>
                  ) : (
                    <>
                      <ShoppingBag size={15} />
                      ADD TO BAG
                    </>
                  )}
                </button>

                <p className="mt-3 text-center text-[9px] tracking-wide text-stone-400">
                  ELEGANCE IN EVERY MOMENT
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
