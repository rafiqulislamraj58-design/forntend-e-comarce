"use client";

import Link from "next/link";
import {
  useEffect,
  useState,
  type ReactNode,
  type FormEvent,
  type SyntheticEvent,
} from "react";

import {
  ArrowRight,
  ArrowUpRight,
  Truck,
  ShieldCheck,
  HeartHandshake,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  Star,
} from "lucide-react";

import { api, unwrap } from "@/lib/api";
import { Product, ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/motion";
import { toast } from "sonner";

/* =====================================================
   ASSETS
===================================================== */

const HERO_IMG = encodeURI("/Elegant Trio in a Grand Ballroom.png");
const KHIMAR_IMG = encodeURI("/Taupe Khimar Collection Portrait.png");

const FALLBACK_CATEGORIES: Category[] = [
  { name: "Borka", image: "/800tk.jpg" },
  {
    name: "Abaya",
    image: "/812132895_122214810590538371_1158735298730197708_n.jpg",
  },
  { name: "Hijab", image: "/image.png" },
  { name: "Khimar", image: KHIMAR_IMG },
];

/* =====================================================
   TYPES
===================================================== */

type Category = {
  _id?: string;
  name: string;
  image?: string;
  images?: string[];
};

type WholesaleValues = {
  name: string;
  phone: string;
  email: string;
  businessName: string;
  district: string;
  estimatedQuantity: string;
  message: string;
};

/* =====================================================
   IMAGE HELPERS
===================================================== */

function getCategoryImage(category: Category) {
  const image = category.image || category.images?.[0];

  if (typeof image !== "string" || !image.trim()) {
    return KHIMAR_IMG;
  }

  return image.trim();
}

function handleImageError(
  event: SyntheticEvent<HTMLImageElement>,
  fallback = KHIMAR_IMG
) {
  const image = event.currentTarget;

  if (image.dataset.fallbackApplied === "true") {
    return;
  }

  image.dataset.fallbackApplied = "true";
  image.src = fallback;
}

/* =====================================================
   CONTENT
===================================================== */

const VALUES = [
  {
    title: "Thoughtful design",
    subtitle: "Designed with care",
  },
  {
    title: "Comfort-first fit",
    subtitle: "Made for everyday",
  },
  {
    title: "Made for you",
    subtitle: "Elegance in simplicity",
  },
];

const BENEFITS = [
  {
    Icon: Truck,
    title: "Delivery across Bangladesh",
    desc: "Carefully packed and delivered to your doorstep.",
  },
  {
    Icon: ShieldCheck,
    title: "Secure shopping",
    desc: "A smooth and reliable shopping experience.",
  },
  {
    Icon: HeartHandshake,
    title: "Here to help",
    desc: "Friendly support whenever you need it.",
  },
];

const btnBase =
  "inline-flex min-h-[46px] items-center justify-center gap-2.5 px-5 py-3 text-sm font-medium tracking-wide transition-all duration-300 sm:min-h-[48px] sm:px-8 sm:py-3.5 sm:gap-3";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b99a70] focus-visible:ring-offset-2";

/* =====================================================
   HOME PAGE
===================================================== */

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadHomeData() {
      setLoading(true);
      setLoadError(false);

      const [productResult, categoryResult] =
        await Promise.allSettled([
          api.get("/products", {
            params: {
              featured: true,
              limit: 4,
            },
          }),
          api.get("/categories"),
        ]);

      if (!mounted) return;

      if (productResult.status === "fulfilled") {
        const result = unwrap(productResult.value);
        setProducts(result?.products ?? []);
      } else {
        setLoadError(true);
      }

      if (categoryResult.status === "fulfilled") {
        const result = unwrap(categoryResult.value);
        setCategories(result?.categories ?? []);
      }

      setLoading(false);
    }

    loadHomeData();

    return () => {
      mounted = false;
    };
  }, []);

  const shownCategories = categories.length
    ? categories.slice(0, 4)
    : FALLBACK_CATEGORIES;

  return (
    <main className="w-full min-w-0 overflow-x-clip bg-[#faf8f4] text-[#29241f]">

      {/* =================================================
          HERO
      ================================================= */}

      <section className="relative isolate flex min-h-[540px] items-end overflow-hidden bg-[#81705f] sm:min-h-[650px] md:min-h-[740px] md:items-center">

        <img
          src={HERO_IMG}
          alt="Moment Borka modest fashion collection"
          fetchPriority="high"
          onError={(e) => handleImageError(e, KHIMAR_IMG)}
          className="absolute inset-0 -z-20 h-full w-full object-cover object-top sm:object-[center_25%]"
        />

        <div className="absolute inset-0 -z-30 bg-[#81705f]" />

        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#211d19]/90 via-[#211d19]/45 to-[#211d19]/15 md:bg-gradient-to-r md:from-[#211d19]/85 md:via-[#211d19]/55 md:to-[#211d19]/15" />

        <div className="container relative z-10 w-full px-4 pb-12 pt-24 sm:px-6 sm:pb-20 md:py-24">

          <Reveal className="max-w-2xl text-white">

            <div className="mb-4 flex items-center gap-2.5 text-[10px] uppercase tracking-[0.22em] text-[#ecd9ba] sm:mb-5 sm:gap-3 sm:text-xs sm:tracking-[0.25em]">
              <span className="h-px w-7 bg-[#ecd9ba] sm:w-9" />
              The art of modest living
            </div>

            <h1 className="serif text-[clamp(36px,9.5vw,86px)] font-normal leading-[1.06] tracking-tight">
              Elegance in
              <br />
              <i className="font-normal">every moment.</i>
            </h1>

            <p className="mt-4 max-w-md text-sm leading-6 text-white/85 sm:mt-6 sm:text-base sm:leading-8">
              Thoughtfully curated modest wear for the modern woman.
              Discover timeless silhouettes, graceful details and
              effortless elegance.
            </p>

            <div className="mt-6 flex w-full flex-col gap-3 sm:mt-8 sm:w-auto sm:flex-row sm:gap-4">

              <Link
                href="/products"
                className={`${btnBase} group bg-[#f8f4ed] text-[#29241f] hover:bg-[#d3b583] ${focusRing}`}
              >
                Explore collection
                <ArrowUpRight
                  size={17}
                  className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                />
              </Link>

              <Link
                href="/categories"
                className={`${btnBase} border border-white/70 bg-black/15 text-white backdrop-blur-sm hover:bg-white hover:text-[#29241f] ${focusRing}`}
              >
                Discover more
              </Link>

            </div>

            <div className="mt-7 flex items-center gap-2.5 text-[10px] tracking-[0.18em] text-white/75 sm:mt-9 sm:gap-3 sm:text-xs sm:tracking-[0.2em]">
              <Sparkles size={14} className="shrink-0" />
              TIMELESS MODEST FASHION
            </div>

          </Reveal>
        </div>

        <p className="absolute bottom-7 right-7 hidden text-xs tracking-[0.2em] text-white/70 md:block">
          MOMENT BORKA · EST. 2026
        </p>
      </section>

      {/* =================================================
          VALUES
      ================================================= */}

      <section className="border-b border-[#e3dbcf] bg-[#faf8f4]">

        <div className="container grid grid-cols-3 divide-x divide-[#e3dbcf] px-2 py-5 sm:px-5 sm:py-9">

          {VALUES.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.08}>
              <div className="px-1.5 text-center sm:px-4">

                <p className="serif text-xs leading-snug text-[#3d362f] sm:text-lg md:text-xl">
                  {item.title}
                </p>

                <p className="mt-1 hidden text-xs text-[#8b8073] sm:block">
                  {item.subtitle}
                </p>

              </div>
            </Reveal>
          ))}

        </div>
      </section>

      {/* =================================================
          COLLECTIONS
      ================================================= */}

      <section className="py-12 sm:py-20 md:py-24">

        <div className="container px-4 sm:px-6">

          <Reveal className="mb-8 flex flex-col gap-3 sm:mb-12 sm:flex-row sm:items-end sm:justify-between sm:gap-4">

            <div>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#a1845d] sm:mb-3 sm:text-[11px]">
                Discover your style
              </p>

              <h2 className="serif text-3xl font-normal sm:text-4xl md:text-5xl lg:text-6xl">
                Shop by collection
              </h2>

              <p className="mt-2.5 max-w-md text-sm leading-6 text-[#6e655b] sm:mt-3 sm:text-base sm:leading-7">
                Discover pieces that define your elegance.
                Find the perfect look for every moment.
              </p>
            </div>

            <Link
              href="/categories"
              className={`hidden w-fit items-center gap-2 border-b border-[#8f806e] pb-2 text-sm transition-colors hover:text-[#8a6f48] sm:flex ${focusRing}`}
            >
              View all collections
              <ArrowRight size={15} />
            </Link>

          </Reveal>

          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4 md:grid-rows-[240px_240px] lg:grid-rows-[280px_280px]">

            {shownCategories.map((category, i) => {
              const large = i === 0 || i === 3;

              return (
                <Reveal
                  key={category._id || category.name}
                  delay={i * 0.07}
                  className={
                    large
                      ? i === 0
                        ? "min-w-0 md:col-span-2 md:row-span-2"
                        : "min-w-0 md:col-span-2"
                      : "min-w-0"
                  }
                >
                  <Link
                    href={`/products${
                      category._id
                        ? `?category=${encodeURIComponent(category._id)}`
                        : ""
                    }`}
                    aria-label={`Explore ${category.name} collection`}
                    className={`group relative block aspect-[4/5] w-full overflow-hidden rounded-sm bg-[#e5dbce] md:aspect-auto md:h-full ${focusRing}`}
                  >

                    <img
                      src={getCategoryImage(category)}
                      alt={category.name}
                      loading="lazy"
                      onError={(e) => handleImageError(e)}
                      className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-[#17130f]/85 via-[#17130f]/15 to-transparent" />

                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3 text-white sm:p-5 md:p-6">

                      <div className="min-w-0">
                        <p className="mb-0.5 text-[9px] uppercase tracking-[0.18em] text-white/75 sm:mb-1 sm:text-[10px] sm:tracking-[0.2em]">
                          Explore collection
                        </p>

                        <h3 className="serif break-words text-lg leading-tight sm:text-2xl md:text-3xl lg:text-4xl">
                          {category.name}
                        </h3>
                      </div>

                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/60 transition-all duration-300 group-hover:border-white group-hover:bg-white group-hover:text-[#29241f] sm:h-10 sm:w-10">
                        <ArrowUpRight size={16} />
                      </span>

                    </div>
                  </Link>
                </Reveal>
              );
            })}

          </div>

          <Link
            href="/categories"
            className={`${btnBase} mt-6 w-full border border-[#cfc4b4] sm:hidden ${focusRing}`}
          >
            View all collections
            <ArrowRight size={15} />
          </Link>

        </div>
      </section>

      {/* =================================================
          FEATURED PRODUCTS
      ================================================= */}

      <section className="bg-[#f0ebe3] py-12 sm:py-20 md:py-24">

        <div className="container px-4 sm:px-6">

          <Reveal className="mb-8 flex flex-col gap-3 sm:mb-12 sm:flex-row sm:items-end sm:justify-between sm:gap-4">

            <div>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#a1845d] sm:mb-3 sm:text-[11px]">
                Curated for you
              </p>

              <h2 className="serif text-3xl font-normal sm:text-4xl md:text-5xl lg:text-6xl">
                Featured selection
              </h2>

              <p className="mt-2.5 max-w-md text-sm leading-6 text-[#6e655b] sm:mt-3 sm:text-base sm:leading-7">
                Handpicked styles for your everyday elegance.
              </p>
            </div>

            <Link
              href="/products"
              className={`flex w-fit items-center gap-2 border-b border-[#8f806e] pb-1.5 text-sm transition-colors hover:text-[#8a6f48] sm:pb-2 ${focusRing}`}
            >
              Shop all products
              <ArrowRight size={15} />
            </Link>

          </Reveal>

          <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-9 md:grid-cols-4 md:gap-6">

            {loading &&
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[3/4] rounded-sm bg-[#e2d9cb]" />
                  <div className="mt-3.5 h-3 w-3/4 rounded bg-[#e2d9cb]" />
                  <div className="mt-2.5 h-3 w-1/3 rounded bg-[#e2d9cb]" />
                </div>
              ))}

            {!loading &&
              products.slice(0, 4).map((product, i) => (
                <Reveal key={product._id} delay={i * 0.06} className="min-w-0">
                  <ProductCard product={product} />
                </Reveal>
              ))}

          </div>

          {!loading && products.length === 0 && (
            <div className="py-10 text-center sm:py-12">

              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#e4dccf] text-[#8a6f48]">
                <Sparkles size={22} />
              </div>

              <h3 className="serif text-2xl">
                New arrivals are coming soon
              </h3>

              <p className="mt-2 text-sm text-[#6e655b]">
                Explore our complete collection in the meantime.
              </p>

              <Link
                href="/products"
                className="mt-5 inline-flex items-center gap-2 border-b border-[#8f806e] pb-1 text-sm"
              >
                Browse all products
                <ArrowRight size={15} />
              </Link>

            </div>
          )}

          {loadError && !products.length && !loading && (
            <div className="mt-5 flex flex-col items-center gap-3 text-center">
              <p className="text-sm text-[#8b5d50]">
                Featured products could not be loaded.
              </p>

              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex items-center gap-2 text-sm underline underline-offset-4"
              >
                <RefreshCw size={14} />
                Try again
              </button>
            </div>
          )}

        </div>
      </section>

      {/* =================================================
          BRAND STORY
      ================================================= */}

      <section id="story" className="py-14 sm:py-24 md:py-28">

        <div className="container grid items-center gap-9 px-4 sm:px-6 md:grid-cols-2 md:gap-16 lg:gap-20">

          <Reveal className="order-2 min-w-0 md:order-1">

            <p className="mb-2.5 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#a1845d] sm:mb-3 sm:text-[11px]">
              Our philosophy
            </p>

            <h2 className="serif text-3xl font-normal leading-[1.14] sm:text-4xl md:text-5xl lg:text-6xl">
              Modesty is a feeling.
              <br />
              <i>Style is your story.</i>
            </h2>

            <div className="my-5 h-px w-14 bg-[#b99a70] sm:my-7 sm:w-16" />

            <p className="max-w-md text-sm leading-7 text-[#5f564c] sm:text-base sm:leading-8">
              At Moment Borka, we believe getting dressed should feel
              effortless. Explore timeless silhouettes, graceful details
              and everyday essentials selected with care.
            </p>

            <p className="mt-3.5 max-w-md text-sm leading-7 text-[#5f564c] sm:mt-4 sm:text-base sm:leading-8">
              Every piece is selected to bring together comfort,
              confidence and understated elegance.
            </p>

            <Link
              href="/products"
              className={`${btnBase} mt-6 w-full bg-[#29241f] text-white hover:bg-[#8a6f48] sm:mt-8 sm:w-auto ${focusRing}`}
            >
              Find your moment
              <ArrowRight size={16} />
            </Link>

          </Reveal>

          <Reveal delay={0.12} className="order-1 min-w-0 md:order-2">

            <div className="relative mx-auto max-w-[340px] pb-3 sm:max-w-md sm:pb-0 md:max-w-none">

              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm bg-[#e5dbce]">

                <img
                  src={HERO_IMG}
                  alt="Moment Borka modest fashion collection"
                  loading="lazy"
                  onError={(e) => handleImageError(e, KHIMAR_IMG)}
                  className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-105 sm:object-[center_25%]"
                />

              </div>

              <div
                aria-hidden="true"
                className="absolute -bottom-3 -right-3 -z-10 hidden h-full w-full border border-[#b99a70]/60 md:block"
              />

              <div className="absolute bottom-0 left-3 flex items-center gap-2 bg-[#faf8f4] px-3.5 py-2.5 shadow-lg sm:bottom-5 sm:-left-5 sm:px-4 sm:py-3">
                <Star size={14} className="shrink-0 fill-[#b99a70] text-[#b99a70]" />
                <span className="text-[10px] font-medium tracking-[0.14em] text-[#5f564c] sm:tracking-[0.15em]">
                  ELEGANCE IN EVERY DETAIL
                </span>
              </div>

            </div>

          </Reveal>

        </div>
      </section>

      {/* =================================================
          BENEFITS
      ================================================= */}

      <section className="border-y border-[#e3dbcf] bg-[#f0ebe3] py-12 sm:py-20">

        <div className="container grid grid-cols-1 gap-6 px-4 sm:grid-cols-3 sm:gap-8 sm:px-6">

          {BENEFITS.map(({ Icon, title, desc }, i) => (
            <Reveal key={title} delay={i * 0.08}>

              <div className="flex items-start gap-3.5 rounded-sm bg-white/35 p-3.5 sm:flex-col sm:gap-5 sm:rounded-none sm:bg-transparent sm:p-0">

                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#cdbd9f] bg-white/60 text-[#8a6f48] sm:h-12 sm:w-12 sm:bg-white/40">
                  <Icon size={20} strokeWidth={1.4} />
                </span>

                <div className="min-w-0">
                  <h3 className="serif text-lg md:text-2xl">
                    {title}
                  </h3>

                  <p className="mt-1 max-w-xs text-sm leading-6 text-[#6e655b] sm:mt-2 sm:leading-7">
                    {desc}
                  </p>
                </div>

              </div>

            </Reveal>
          ))}

        </div>
      </section>

      {/* =================================================
          WHOLESALE
      ================================================= */}

      <section
        id="wholesale"
        className="relative overflow-hidden bg-[#29241f] py-14 text-white sm:py-24 md:py-28"
      >

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/[0.06]"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full border border-white/[0.06]"
        />

        <div className="container relative grid items-start gap-9 px-4 sm:px-6 md:grid-cols-[0.9fr_1.1fr] md:gap-16 lg:gap-20">

          <Reveal className="max-w-lg min-w-0 md:sticky md:top-24">

            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#d3b583] sm:mb-4 sm:text-[11px]">
              Business partnership
            </p>

            <h2 className="serif text-3xl font-normal leading-[1.1] sm:text-5xl md:text-6xl lg:text-7xl">
              Grow with
              <br />
              <i>Moment Borka.</i>
            </h2>

            <div className="my-5 h-px w-14 bg-[#b99a70] sm:my-7 sm:w-16" />

            <p className="max-w-sm text-sm leading-7 text-white/70 sm:text-base sm:leading-8">
              Interested in wholesale? Let&apos;s build something beautiful
              together. Send us your business inquiry and our team will
              get in touch.
            </p>

            <div className="mt-6 flex items-center gap-3 text-sm text-white/55 sm:mt-8">
              <HeartHandshake size={19} className="shrink-0 text-[#d3b583]" />
              <span>Let&apos;s grow together</span>
            </div>

          </Reveal>

          <Reveal delay={0.12} className="w-full min-w-0">
            <WholesaleForm />
          </Reveal>

        </div>
      </section>

    </main>
  );
}

/* =====================================================
   FORM FIELD
===================================================== */

function Field({
  label,
  optional,
  children,
}: {
  label: string;
  optional?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="grid min-w-0 gap-2">

      <span className="text-[13px] font-medium text-white/75">
        {label}

        {optional && (
          <span className="ml-1 text-white/40">
            (optional)
          </span>
        )}
      </span>

      {children}

    </label>
  );
}

/* =====================================================
   WHOLESALE FORM
===================================================== */

function WholesaleForm() {
  const [v, setV] = useState<WholesaleValues>({
    name: "",
    phone: "",
    email: "",
    businessName: "",
    district: "",
    estimatedQuantity: "5",
    message: "",
  });

  const [busy, setBusy] = useState(false);

  const inputClass =
    "block w-full min-w-0 max-w-full rounded-sm border border-white/20 bg-white/[0.04] px-3.5 py-3 text-base text-white placeholder:text-white/30 outline-none transition-all duration-300 hover:border-white/40 focus:border-[#d3b583] focus:bg-white/[0.08] focus:ring-1 focus:ring-[#d3b583]/30 sm:px-4 sm:py-3.5 sm:text-sm";

  const updateField = (
    field: keyof WholesaleValues,
    value: string
  ) => {
    setV((current) => ({
      ...current,
      [field]: value,
    }));
  };

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (busy) return;

    const quantity = Number(v.estimatedQuantity);

    if (!Number.isFinite(quantity) || quantity < 5) {
      toast.error("Minimum wholesale quantity is 5");
      return;
    }

    if (v.message.trim().length < 10) {
      toast.error("Please write at least 10 characters in your message");
      return;
    }

    setBusy(true);

    try {
      await api.post("/wholesale", {
        name: v.name.trim(),
        phone: v.phone.trim(),
        email: v.email.trim(),
        businessName: v.businessName.trim(),
        district: v.district.trim(),
        estimatedQuantity: quantity,
        message: v.message.trim(),
      });

      toast.success("Your inquiry has been submitted successfully!");

      setV({
        name: "",
        phone: "",
        email: "",
        businessName: "",
        district: "",
        estimatedQuantity: "5",
        message: "",
      });

    } catch (err: any) {
      toast.error(
        err?.response?.data?.message ||
          "Unable to submit inquiry. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      className="grid w-full min-w-0 gap-4 rounded-sm border border-white/10 bg-white/[0.04] p-4 shadow-2xl shadow-black/10 sm:gap-6 sm:p-7 md:p-8"
      onSubmit={handleSubmit}
    >

      <div className="mb-1">
        <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d3b583]">
          Partner with us
        </p>

        <h3 className="serif text-2xl sm:text-3xl">
          Wholesale inquiry
        </h3>

        <p className="mt-1.5 text-xs leading-6 text-white/50 sm:text-sm">
          Fill in your details and tell us what you need.
        </p>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">

        <Field label="Your name">
          <input
            required
            autoComplete="name"
            className={inputClass}
            placeholder="Your full name"
            value={v.name}
            onChange={(e) => updateField("name", e.target.value)}
          />
        </Field>

        <Field label="Phone">
          <input
            required
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            pattern="[0-9+\\-\\s]{10,16}"
            title="Enter a valid phone number"
            className={inputClass}
            placeholder="01XXXXXXXXX"
            value={v.phone}
            onChange={(e) => updateField("phone", e.target.value)}
          />
        </Field>

      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">

        <Field label="District">
          <input
            required
            autoComplete="address-level2"
            className={inputClass}
            placeholder="e.g. Dhaka"
            value={v.district}
            onChange={(e) => updateField("district", e.target.value)}
          />
        </Field>

        <Field label="Estimated quantity (minimum 5)">
          <input
            required
            type="number"
            inputMode="numeric"
            min="5"
            step="1"
            className={inputClass}
            value={v.estimatedQuantity}
            onChange={(e) =>
              updateField("estimatedQuantity", e.target.value)
            }
          />
        </Field>

      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">

        <Field label="Business name" optional>
          <input
            autoComplete="organization"
            className={inputClass}
            placeholder="Your business name"
            value={v.businessName}
            onChange={(e) =>
              updateField("businessName", e.target.value)
            }
          />
        </Field>

        <Field label="Email" optional>
          <input
            type="email"
            autoComplete="email"
            className={inputClass}
            placeholder="example@email.com"
            value={v.email}
            onChange={(e) => updateField("email", e.target.value)}
          />
        </Field>

      </div>

      <Field label="Tell us about your requirements">
        <textarea
          required
          minLength={10}
          rows={4}
          className={`${inputClass} resize-y`}
          placeholder="Products, sizes, quantity, timeline..."
          value={v.message}
          onChange={(e) => updateField("message", e.target.value)}
        />
      </Field>

      <button
        type="submit"
        disabled={busy}
        className={`${btnBase} group mt-1 w-full bg-[#d3b583] text-[#29241f] hover:bg-[#e6cfa8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-50`}
      >
        {busy ? (
          <>
            <RefreshCw size={16} className="animate-spin" />
            Sending inquiry...
          </>
        ) : (
          <>
            Send inquiry
            <ArrowRight
              size={17}
              className="transition-transform group-hover:translate-x-1"
            />
          </>
        )}
      </button>

      <p className="flex items-center justify-center gap-2 text-center text-[10px] leading-5 text-white/40 sm:text-[11px]">
        <CheckCircle2 size={13} className="shrink-0" />
        Your information will only be used to contact you about your inquiry.
      </p>

    </form>
  );
}