
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ShoppingBag,
  Minus,
  Plus,
  ArrowLeft,
  Loader2,
} from "lucide-react";

import { api, unwrap } from "@/lib/api";
import { Product, ProductCard } from "@/components/product-card";
import { useCart } from "@/store/cart";
import { toast } from "sonner";
import { Reveal } from "@/components/motion";

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();

  const [p, setP] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [qty, setQty] = useState(1);

  const add = useCart((s) => s.add);

  useEffect(() => {
    if (!slug) return;

    let cancelled = false;

    const fetchProduct = async () => {
      setLoading(true);
      setError(false);
      setP(null);
      setRelated([]);
      setSize("");
      setColor("");
      setQty(1);

      try {
        const response = await api.get(`/products/slug/${slug}`);
        const product = unwrap(response)?.product;

        if (!product) {
          throw new Error("Product not found");
        }

        if (cancelled) return;

        setP(product);
        setLoading(false);

        // Fetch related products separately.
        // Related products failure should not break the main product page.
        const categoryId =
          typeof product.category === "object"
            ? product.category?._id
            : product.category;

        if (categoryId) {
          api
            .get("/products", {
              params: {
                category: categoryId,
                limit: 5,
              },
            })
            .then((res) => {
              if (cancelled) return;

              const products = unwrap(res)?.products || [];

              setRelated(
                products.filter(
                  (item: Product) => item._id !== product._id
                ).slice(0, 4)
              );
            })
            .catch((err) => {
              console.error("Related products error:", err);
            });
        }
      } catch (err: any) {
        if (cancelled) return;

        console.error("Product fetch error:", err);

        setError(
          err?.response?.status === 404 ||
          err?.message === "Product not found"
        );

        // Network/server errors are not necessarily 404.
        if (err?.response?.status !== 404) {
          setError(false);
        }

        setLoading(false);
      }
    };

    fetchProduct();

    return () => {
      cancelled = true;
    };
  }, [slug]);

  // Loading state
  if (loading) {
    return (
      <div className="container min-h-[65vh] flex flex-col items-center justify-center">
        <Loader2 className="w-9 h-9 animate-spin text-stone-700" />

        <p className="mt-5 text-sm text-stone-500">
          Loading product...
        </p>

        <p className="mt-1 text-xs text-stone-400">
          Please wait while we prepare your product.
        </p>
      </div>
    );
  }

  // Not found / error state
  if (!p) {
    return (
      <div className="container min-h-[65vh] flex flex-col items-center justify-center text-center">
        <ShoppingBag className="w-10 h-10 text-stone-300 mb-5" />

        <h2 className="serif text-3xl">
          {error ? "Product not found" : "Unable to load product"}
        </h2>

        <p className="text-sm text-stone-500 mt-3 max-w-sm">
          {error
            ? "This product may have been removed or is no longer available."
            : "Something went wrong while loading this product. Please try again."}
        </p>

        <div className="flex gap-3 mt-6">
          {!error && (
            <button
              onClick={() => window.location.reload()}
              className="btn"
            >
              Try again
            </button>
          )}

          <Link href="/products" className="btn">
            Back to shop
          </Link>
        </div>
      </div>
    );
  }

  const price = p.discountPrice ?? p.price;

  return (
    <main className="container py-8 md:py-10">
      <Link
        href="/products"
        className="text-xs flex gap-2 items-center mb-7 hover:opacity-60 transition"
      >
        <ArrowLeft size={14} />
        Back to collection
      </Link>

      <div className="grid md:grid-cols-2 gap-8 md:gap-16">
        {/* Product Images */}
        <Reveal>
          <div className="overflow-hidden bg-stone-100">
            <img
              className="w-full aspect-[4/5] object-cover"
              src={
                p.images?.[0] ||
                "https://images.unsplash.com/photo-1590736969955-71cc94901144?w=900"
              }
              alt={p.name}
            />
          </div>

          {p.images && p.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3 mt-3">
              {p.images.slice(1).map((im, i) => (
                <img
                  key={i}
                  className="w-full aspect-square object-cover bg-stone-100"
                  src={im}
                  alt={`${p.name} view ${i + 2}`}
                  loading="lazy"
                />
              ))}
            </div>
          )}
        </Reveal>

        {/* Product Information */}
        <Reveal delay={0.1}>
          <p className="eyebrow">
            {typeof p.category === "object"
              ? p.category?.name
              : "MOMENT BORKA"}
          </p>

          <h1 className="serif text-3xl md:text-5xl mt-3">
            {p.name}
          </h1>

          {/* Price */}
          <div className="flex flex-wrap gap-3 items-center mt-5">
            <span className="text-xl font-medium">
              ৳{price.toLocaleString("en-BD")}
            </span>

            {p.discountPrice != null && (
              <>
                <del className="text-stone-400">
                  ৳{p.price.toLocaleString("en-BD")}
                </del>

                <span className="text-xs bg-red-50 text-red-600 px-3 py-1">
                  {Math.round(
                    ((p.price - p.discountPrice) / p.price) * 100
                  )}% OFF
                </span>
              </>
            )}
          </div>

          {/* Description */}
          <p className="text-sm text-stone-600 leading-7 mt-7 whitespace-pre-line">
            {p.description ||
              "Designed for effortless comfort and timeless modest style."}
          </p>

          {/* Stock */}
          <p
            className={`text-xs mt-5 ${
              p.stock > 0 ? "text-emerald-700" : "text-red-600"
            }`}
          >
            {p.stock > 0
              ? `${p.stock} pieces available`
              : "Currently out of stock"}
          </p>

          {/* Size Selection */}
          {!!p.sizes?.length && (
            <div className="mt-7">
              <p className="text-xs font-semibold mb-3">
                SELECT SIZE
              </p>

              <div className="flex flex-wrap gap-2">
                {p.sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSize(s)}
                    className={`border px-4 py-2 text-xs transition ${
                      size === s
                        ? "bg-ink text-white border-ink"
                        : "border-stone-300 hover:border-stone-800"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Color Selection */}
          {!!p.colors?.length && (
            <div className="mt-6">
              <p className="text-xs font-semibold mb-3">
                SELECT COLOR
              </p>

              <div className="flex flex-wrap gap-2">
                {p.colors.map((c) => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={`border px-4 py-2 text-xs transition ${
                      color === c
                        ? "bg-ink text-white border-ink"
                        : "border-stone-300 hover:border-stone-800"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + Cart */}
          <div className="flex gap-3 mt-8">
            <div className="border flex items-center">
              <button
                className="px-3"
                disabled={qty <= 1}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                <Minus size={14} />
              </button>

              <span className="w-8 text-center text-sm">
                {qty}
              </span>

              <button
                className="px-3"
                disabled={qty >= p.stock}
                onClick={() =>
                  setQty((q) => Math.min(p.stock, q + 1))
                }
              >
                <Plus size={14} />
              </button>
            </div>

            <button
              disabled={
                !p.stock ||
                (!!p.sizes?.length && !size) ||
                (!!p.colors?.length && !color)
              }
              className="btn flex-1 disabled:opacity-40 disabled:cursor-not-allowed"
              onClick={() => {
                add({
                  id: `${p._id}-${size}-${color}`,
                  productId: p._id,
                  name: p.name,
                  price,
                  image: p.images?.[0] || "",
                  quantity: qty,
                  size,
                  color,
                });

                toast.success("Added to bag");
              }}
            >
              <ShoppingBag size={16} />
              Add to bag
            </button>
          </div>

          <p className="text-[10px] text-stone-500 mt-5">
            Secure checkout · Cash on delivery available
          </p>
        </Reveal>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="py-16 md:py-20">
          <h2 className="serif text-3xl md:text-4xl mb-8">
            You may also love
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-5">
            {related.slice(0, 4).map((x) => (
              <ProductCard key={x._id} product={x} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
