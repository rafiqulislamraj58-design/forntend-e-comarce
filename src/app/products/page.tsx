"use client";
import { useEffect, useState } from "react";
import { api, unwrap } from "@/lib/api";
import { Product, ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/motion";
export default function Products() {
  const [items, setItems] = useState<Product[]>([]),
    [cats, setCats] = useState<any[]>([]),
    [search, setSearch] = useState(""),
    [category, setCategory] = useState(""),
    [sort, setSort] = useState("newest"),
    [loading, setLoading] = useState(true);
  useEffect(() => {
    setCategory(
      new URLSearchParams(window.location.search).get("category") || "",
    );
    api
      .get("/categories")
      .then((r) => setCats(unwrap(r).categories || []))
      .catch(() => {});
  }, []);
  useEffect(() => {
    setLoading(true);
    api
      .get("/products", {
        params: {
          search: search || undefined,
          category: category || undefined,
          sort,
          limit: 24,
        },
      })
      .then((r) => setItems(unwrap(r).products || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [search, category, sort]);
  return (
    <main className="container py-14 min-h-[60vh]">
      <Reveal>
        <p className="eyebrow">THE MOMENT COLLECTION</p>
        <h1 className="serif text-5xl mt-3">Shop all</h1>
        <p className="text-sm text-stone-500 mt-3">
          Discover modest essentials, thoughtfully selected for you.
        </p>
      </Reveal>
      <div className="flex flex-col md:flex-row gap-3 my-9">
        <input
          className="field md:max-w-sm"
          placeholder="Search collection…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="field md:w-56"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">All categories</option>
          {cats.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          className="field md:w-52"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="newest">Newest first</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>
      </div>
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-[3/4] bg-stone-200" />
              <div className="h-4 bg-stone-200 mt-4 w-3/4" />
            </div>
          ))}
        </div>
      ) : items.length ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 md:gap-7">
          {items.map((p, i) => (
            <Reveal key={p._id} delay={(i % 4) * 0.04}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="text-center py-24">
          <p className="serif text-3xl">Nothing found just yet</p>
          <p className="text-sm text-stone-500 mt-2">
            Try another search or category.
          </p>
        </div>
      )}
    </main>
  );
}
