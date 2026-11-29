
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  LayoutDashboard,
  Package,
  Tags,
  ShoppingBag,
  CreditCard,
  MessageSquare,
  Settings,
  Store,
  ChevronRight,
  PanelLeftClose,
} from "lucide-react";

import { useAuth } from "@/store/auth";

const NAV_ITEMS = [
  {
    label: "Overview",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    label: "Products",
    href: "/admin/products",
    icon: Package,
  },
  {
    label: "Categories",
    href: "/admin/categories",
    icon: Tags,
  },
  {
    label: "Orders",
    href: "/admin/orders",
    icon: ShoppingBag,
  },
  {
    label: "Payments",
    href: "/admin/payments",
    icon: CreditCard,
  },
  {
    label: "Wholesale",
    href: "/admin/wholesale",
    icon: MessageSquare,
  },
  {
    label: "Settings",
    href: "/admin/settings",
    icon: Settings,
  },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, ready } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (ready && (!user || user.role !== "admin")) {
      router.replace("/login");
    }
  }, [ready, user, router]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  if (!ready || !user || user.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f5f1]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-2 border-stone-200 border-t-[#ad9068]" />
          <p className="text-sm text-stone-500">
            Checking administrator access...
          </p>
        </div>
      </div>
    );
  }

  const isActive = (href: string) =>
    href === "/admin"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="min-h-screen bg-[#f7f5f1]">

      {/* MOBILE TOPBAR */}
      <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-stone-200/80 bg-white/95 px-4 backdrop-blur-xl lg:hidden">

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open admin menu"
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 text-[#29241f] transition hover:bg-stone-50"
          >
            <Menu size={21} />
          </button>

          <Link href="/admin" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#29241f] text-[#d6bb8f]">
              <Store size={18} />
            </span>

            <span>
              <span className="block text-sm font-semibold tracking-wider text-[#29241f]">
                MOMENT BORKA
              </span>
              <span className="text-[9px] tracking-[.2em] text-stone-400">
                ADMIN PANEL
              </span>
            </span>
          </Link>
        </div>

        <span className="rounded-full bg-[#f4efe7] px-3 py-1.5 text-[9px] font-semibold uppercase tracking-wider text-[#92744f]">
          Admin
        </span>
      </header>

      {/* MOBILE BACKDROP */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close admin menu"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/45 backdrop-blur-[2px] lg:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex flex-col
          border-r border-stone-200/80 bg-white
          transition-all duration-300 ease-in-out
          w-[280px] max-w-[85vw]
          ${collapsed ? "lg:w-[82px]" : "lg:w-[250px]"}
          ${
            mobileOpen
              ? "translate-x-0"
              : "-translate-x-full lg:translate-x-0"
          }
        `}
      >

        {/* SIDEBAR HEADER */}
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-stone-100 px-5">

          <Link href="/admin" className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#29241f] text-[#d6bb8f]">
              <Store size={19} />
            </span>

            {!collapsed && (
              <span className="min-w-0">
                <span className="block truncate text-xs font-bold tracking-[.12em] text-[#29241f]">
                  MOMENT BORKA
                </span>
                <span className="mt-1 block text-[9px] tracking-[.2em] text-stone-400">
                  ADMINISTRATION
                </span>
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-stone-500 hover:bg-stone-100 lg:hidden"
          >
            <X size={19} />
          </button>

          <button
            type="button"
            onClick={() => setCollapsed((value) => !value)}
            aria-label="Toggle sidebar width"
            className="hidden h-8 w-8 items-center justify-center rounded-lg text-stone-400 transition hover:bg-stone-100 lg:flex"
          >
            <PanelLeftClose size={17} />
          </button>
        </div>

        {/* NAVIGATION */}
        <nav className="flex-1 space-y-2 overflow-y-auto px-3 py-7">

          {!collapsed && (
            <p className="mb-4 px-3 text-[9px] font-bold uppercase tracking-[.22em] text-stone-400">
              Store management
            </p>
          )}

          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={`
                  group flex items-center gap-3 rounded-xl px-3 py-3
                  text-xs font-medium transition-all duration-200
                  ${
                    active
                      ? "bg-[#29241f] text-white shadow-md shadow-stone-300/30"
                      : "text-stone-500 hover:bg-[#f5f1ea] hover:text-[#29241f]"
                  }
                `}
              >
                <Icon
                  size={18}
                  strokeWidth={1.8}
                  className="shrink-0"
                />

                {!collapsed && (
                  <>
                    <span className="flex-1">{item.label}</span>

                    {active && (
                      <ChevronRight size={14} />
                    )}
                  </>
                )}
              </Link>
            );
          })}
        </nav>

        {/* SIDEBAR FOOTER */}
        <div className="shrink-0 border-t border-stone-100 p-4">

          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-xs font-medium text-stone-500 transition hover:bg-stone-50 hover:text-[#29241f]"
          >
            <Store size={17} />
            {!collapsed && <span>Visit storefront</span>}
          </Link>

          <div className="mt-3 flex items-center gap-3 rounded-xl bg-[#f6f3ed] p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#d8c5a3] text-sm font-semibold text-[#29241f]">
              {(user as any)?.name?.charAt(0)?.toUpperCase() || "A"}
            </div>

            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[#29241f]">
                  {(user as any)?.name || "Administrator"}
                </p>
                <p className="mt-1 text-[10px] text-stone-400">
                  Store administrator
                </p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div
        className={`
          min-h-screen transition-[margin] duration-300
          ${collapsed ? "lg:ml-[82px]" : "lg:ml-[250px]"}
        `}
      >
        <main className="mx-auto w-full max-w-[1700px] p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
