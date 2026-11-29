"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ShoppingBag, Minus, Plus, ArrowLeft } from "lucide-react";
import { api, unwrap } from "@/lib/api";
import { Product, ProductCard } from "@/components/product-card";
import { useCart } from "@/store/cart";
import { toast } from "sonner";
import { Reveal } from "@/components/motion";
export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [p, setP] = useState<Product | null>(null),
    [size, setSize] = useState(""),
    [color, setColor] = useState(""),
    [qty, setQty] = useState(1),
    [related, setRelated] = useState<Product[]>([]);
  const add = useCart((s) => s.add);
  useEffect(() => {
    api
      .get(`/products/slug/${slug}`)
      .then((r) => {
        const x = unwrap(r).product;
        setP(x);
        api
          .get("/products", { params: { category: x.category?._id, limit: 4 } })
          .then((rr) =>
            setRelated(
              (unwrap(rr).products || []).filter(
                (z: Product) => z._id !== x._id,
              ),
            ),
          );
      })
      .catch(() => setP(null));
  }, [slug]);
  if (!p)
    return (
      <div className="container py-28 text-center">
        <p className="serif text-3xl">Product not found</p>
        <Link href="/products" className="btn mt-5">
          Back to shop
        </Link>
      </div>
    );
  const price = p.discountPrice ?? p.price;
  return (
    <main className="container py-10">
      <Link href="/products" className="text-xs flex gap-2 items-center mb-8">
        <ArrowLeft size={14} /> Back to collection
      </Link>
      <div className="grid md:grid-cols-2 gap-10 md:gap-16">
        <Reveal>
          <img
            className="w-full aspect-[4/5] object-cover bg-stone-100"
            src={
              p.images?.[0] ||
              "https://images.unsplash.com/photo-1590736969955-71cc94901144?w=900"
            }
            alt={p.name}
          />
          {p.images && p.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3 mt-3">
              {p.images.slice(1).map((im, i) => (
                <img
                  key={i}
                  className="w-full aspect-square object-cover"
                  src={im}
                  alt="Product view"
                />
              ))}
            </div>
          )}
        </Reveal>
        <Reveal delay={0.1}>
          <p className="eyebrow">
            {typeof p.category === "object" ? p.category.name : "MOMENT BORKA"}
          </p>
          <h1 className="serif text-4xl md:text-5xl mt-3">{p.name}</h1>
          <div className="flex gap-3 items-center mt-5">
            <span className="text-xl">৳{price.toLocaleString("en-BD")}</span>
            {p.discountPrice != null && (
              <del className="text-stone-400">
                ৳{p.price.toLocaleString("en-BD")}
              </del>
            )}
          </div>
          <p className="text-sm text-stone-600 leading-7 mt-7 whitespace-pre-line">
            {p.description ||
              "Designed for effortless comfort and timeless modest style."}
          </p>
          <p
            className={`text-xs mt-5 ${p.stock > 0 ? "text-emerald-700" : "text-red-600"}`}
          >
            {p.stock > 0
              ? `${p.stock} pieces available`
              : "Currently out of stock"}
          </p>
          {!!p.sizes?.length && (
            <div className="mt-7">
              <p className="text-xs font-semibold mb-3">SELECT SIZE</p>
              <div className="flex flex-wrap gap-2">
                {p.sizes.map((s) => (
                  <button
                    onClick={() => setSize(s)}
                    key={s}
                    className={`border px-4 py-2 text-xs ${size === s ? "bg-ink text-white" : "border-stone-300"}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {!!p.colors?.length && (
            <div className="mt-6">
              <p className="text-xs font-semibold mb-3">SELECT COLOR</p>
              <div className="flex flex-wrap gap-2">
                {p.colors.map((c) => (
                  <button
                    onClick={() => setColor(c)}
                    key={c}
                    className={`border px-4 py-2 text-xs ${color === c ? "bg-ink text-white" : "border-stone-300"}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="flex gap-3 mt-8">
            <div className="border flex items-center">
              <button
                className="px-3"
                onClick={() => setQty(Math.max(1, qty - 1))}
              >
                <Minus size={14} />
              </button>
              <span className="w-8 text-center text-sm">{qty}</span>
              <button
                className="px-3"
                onClick={() => setQty(Math.min(p.stock, qty + 1))}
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
              className="btn flex-1 disabled:opacity-40"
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
              <ShoppingBag size={16} /> Add to bag
            </button>
          </div>
          <p className="text-[10px] text-stone-500 mt-5">
            Secure checkout · Cash on delivery available
          </p>
        </Reveal>
      </div>
      {related.length > 0 && (
        <section className="py-20">
          <h2 className="serif text-4xl mb-8">You may also love</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {related.slice(0, 4).map((x) => (
              <ProductCard key={x._id} product={x} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
