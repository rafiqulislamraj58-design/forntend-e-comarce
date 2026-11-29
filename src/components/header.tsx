
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Menu,
  X,
  ShoppingBag,
  UserRound,
  Search,
  ChevronDown,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/store/auth";
import { useCart } from "@/store/cart";

const navigation = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/products" },
  { label: "Collections", href: "/categories" },
  { label: "Our Story", href: "/#story" },
  { label: "Wholesale", href: "/#wholesale" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const pathname = usePathname();
  const { user } = useAuth();

  const count = useCart((s) =>
    s.items.reduce((total, item) => total + item.quantity, 0)
  );

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 15);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      {/* Announcement bar */}
      <div className="relative z-50 flex min-h-9 items-center justify-center bg-[#211d1a] px-4 py-2 text-center">
        <p className="flex items-center gap-2 text-[9px] font-medium tracking-[0.17em] text-white/85 sm:text-[10px] sm:tracking-[0.22em]">
          <Sparkles size={12} className="text-[#c5a477]" />
          BANGLADESH-WIDE DELIVERY
          <span className="text-[#c5a477]">·</span>
          NEW SEASON COLLECTION
        </p>
      </div>

      {/* Main Header */}
      <header
        className={`sticky top-0 z-40 border-b transition-all duration-300 ${
          scrolled
            ? "border-[#eae4dc]/80 bg-[#faf8f4]/95 shadow-[0_8px_30px_rgba(33,29,26,0.06)] backdrop-blur-xl"
            : "border-[#eae4dc] bg-[#faf8f4]"
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:h-[82px] lg:px-8">

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-[#eee8df] md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>

          {/* Brand Logo */}
          <Link
            href="/"
            className="group flex flex-col items-center md:items-start"
          >
            <span className="serif text-[23px] tracking-[0.08em] transition-colors duration-300 group-hover:text-[#a8895e] sm:text-[27px]">
              MOMENT <span className="text-[#b6966a]">BORKA</span>
            </span>

            <span className="mt-1 hidden text-[8px] tracking-[0.34em] text-[#8b8177] md:block">
              MODEST WEAR · TIMELESS ELEGANCE
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-7 lg:gap-9 md:flex">
            {navigation.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : item.href.startsWith("/#")
                    ? false
                    : pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`group relative py-3 text-[10px] font-medium uppercase tracking-[0.16em] transition-colors duration-300 lg:text-[11px] ${
                    active
                      ? "text-[#b6966a]"
                      : "text-[#514941] hover:text-[#b6966a]"
                  }`}
                >
                  {item.label}

                  <span
                    className={`absolute bottom-0 left-0 h-[1px] bg-[#b6966a] transition-all duration-300 ${
                      active ? "w-full" : "w-0 group-hover:w-full"
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Header Actions */}
          <div className="flex items-center gap-1 sm:gap-3">
            <Link
              href="/products"
              aria-label="Search products"
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#3d362f] transition-all duration-300 hover:bg-[#eee8df] hover:text-[#b6966a]"
            >
              <Search size={19} strokeWidth={1.6} />
            </Link>

            <Link
              href={user ? "/account" : "/login"}
              aria-label="My account"
              className="hidden h-10 w-10 items-center justify-center rounded-full text-[#3d362f] transition-all duration-300 hover:bg-[#eee8df] hover:text-[#b6966a] sm:flex"
            >
              <UserRound size={19} strokeWidth={1.6} />
            </Link>

            <Link
              href="/cart"
              aria-label={`Shopping cart${count > 0 ? `, ${count} items` : ""}`}
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#3d362f] transition-all duration-300 hover:bg-[#eee8df] hover:text-[#b6966a]"
            >
              <ShoppingBag size={20} strokeWidth={1.6} />

              {count > 0 && (
                <span className="absolute right-0 top-0 flex h-[17px] min-w-[17px] items-center justify-center rounded-full border-2 border-[#faf8f4] bg-[#b6966a] px-1 text-[9px] font-semibold text-white">
                  {count > 99 ? "99+" : count}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div
          className={`grid transition-[grid-template-rows,opacity] duration-300 md:hidden ${
            open
              ? "grid-rows-[1fr] opacity-100"
              : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden">
            <nav className="border-t border-[#eae4dc] bg-[#faf8f4] px-6 pb-7 pt-5">
              <p className="mb-5 text-[9px] font-semibold uppercase tracking-[0.3em] text-[#b6966a]">
                Discover Moment Borka
              </p>

              <div className="grid gap-1">
                {navigation.map((item, index) => {
                  const active =
                    item.href === "/"
                      ? pathname === "/"
                      : !item.href.startsWith("/#") &&
                        (pathname === item.href ||
                          pathname.startsWith(`${item.href}/`));

                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={`flex items-center justify-between border-b border-[#eae4dc]/70 py-3.5 text-sm transition-colors hover:text-[#b6966a] ${
                        active
                          ? "font-semibold text-[#b6966a]"
                          : "text-[#514941]"
                      }`}
                    >
                      <span>{item.label}</span>
                      <ArrowRight
                        size={15}
                        className="text-[#b6966a]"
                      />
                    </Link>
                  );
                })}
              </div>

              {/* Mobile Account */}
              <Link
                href={user ? "/account" : "/login"}
                onClick={() => setOpen(false)}
                className="mt-6 flex items-center justify-between rounded-sm bg-[#211d1a] px-5 py-4 text-white transition-colors hover:bg-[#3b322a]"
              >
                <span className="flex items-center gap-3 text-xs uppercase tracking-[0.15em]">
                  <UserRound size={17} />
                  {user ? "My Account" : "Login / My Account"}
                </span>
                <ArrowRight size={16} className="text-[#c5a477]" />
              </Link>

              <p className="mt-5 text-center text-[9px] tracking-[0.2em] text-[#a49a8f]">
                ELEGANCE IN EVERY MOMENT
              </p>
            </nav>
          </div>
        </div>
      </header>
    </>
  );
}
