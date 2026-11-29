
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  RefreshCw,
  ShoppingBag,
  Users,
  Package,
  Truck,
  Clock,
  CreditCard,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  LayoutDashboard,
  Wallet,
  CalendarDays,
  Sparkles,
} from "lucide-react";

import { api, unwrap } from "@/lib/api";

type Order = {
  _id: string;
  orderNumber?: string;
  customerName?: string;
  totalAmount?: number;
  orderStatus?: string;
  createdAt?: string;
};

type Overview = {
  totalRevenue?: number;
  totalOrders?: number;
  pendingOrders?: number;
  totalCustomers?: number;
  totalProducts?: number;
  deliveredOrders?: number;
  pendingPayments?: number;
  pendingWholesaleInquiries?: number;
};

const formatMoney = (value: number) =>
  `৳${Number(value || 0).toLocaleString("en-BD")}`;

const formatDate = (date?: string) => {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

function getStatusStyle(status?: string) {
  const value = (status || "").toLowerCase();

  if (value.includes("deliver")) {
    return "bg-[#eaf3ed] text-[#48775c] ring-[#d8e9dd]";
  }

  if (value.includes("cancel")) {
    return "bg-[#f9ecea] text-[#ad625c] ring-[#f0d9d5]";
  }

  if (value.includes("process") || value.includes("ship")) {
    return "bg-[#edf1f7] text-[#607b9e] ring-[#dce5f0]";
  }

  if (value.includes("pending")) {
    return "bg-[#f8f1e4] text-[#a17b42] ring-[#eee1c8]";
  }

  return "bg-[#f1efeb] text-[#77716a] ring-[#e6e2dc]";
}

/* STAT CARD */

function StatCard({
  title,
  value,
  icon: Icon,
  description,
  accent,
  iconColor,
}: {
  title: string;
  value: string | number;
  icon: any;
  description: string;
  accent: string;
  iconColor: string;
}) {
  return (
    <div className="group relative min-w-0 overflow-hidden rounded-[20px] border border-[#ebe5da] bg-white p-5 shadow-[0_3px_15px_rgba(52,42,30,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-[#d8c5a6] hover:shadow-[0_12px_30px_rgba(52,42,30,0.08)] sm:p-6">
      <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#f8f5ef] transition-transform duration-500 group-hover:scale-125" />

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-medium tracking-wide text-[#91877a] sm:text-xs">
            {title}
          </p>

          <h3 className="mt-3 break-words text-[25px] font-semibold tracking-tight text-[#30291f] sm:text-[30px]">
            {value}
          </h3>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] ${accent} transition-transform duration-300 group-hover:scale-110`}
        >
          <Icon size={20} strokeWidth={1.65} className={iconColor} />
        </div>
      </div>

      <div className="relative mt-5 flex items-center gap-2 border-t border-[#f0ece6] pt-4">
        <span className="h-1.5 w-1.5 rounded-full bg-[#b69a70]" />
        <p className="text-[10px] text-[#a49a8d] sm:text-[11px]">
          {description}
        </p>
      </div>
    </div>
  );
}

function LoadingCard() {
  return (
    <div className="animate-pulse rounded-[20px] border border-[#ebe5da] bg-white p-6">
      <div className="h-3 w-24 rounded bg-[#eeeae3]" />
      <div className="mt-5 h-8 w-32 rounded bg-[#eeeae3]" />
      <div className="mt-6 h-3 w-28 rounded bg-[#f5f2ed]" />
    </div>
  );
}

/* REVENUE CHART */

function RevenueChart({ orders }: { orders: Order[] }) {
  const chartData = useMemo(() => {
    return [...orders]
      .filter((order) =>
        Number.isFinite(Number(order.totalAmount))
      )
      .slice(0, 7)
      .reverse();
  }, [orders]);

  if (!chartData.length) {
    return (
      <div className="flex h-64 items-center justify-center text-xs text-[#a49a8d]">
        No recent order data available
      </div>
    );
  }

  const values = chartData.map((item) =>
    Math.max(0, Number(item.totalAmount || 0))
  );

  const maxValue = Math.max(...values, 1);
  const chartWidth = 600;
  const chartHeight = 220;
  const padding = 35;

  const points = values.map((value, index) => {
    const x =
      chartData.length === 1
        ? chartWidth / 2
        : padding +
          (index * (chartWidth - padding * 2)) /
            (chartData.length - 1);

    const y =
      chartHeight -
      padding -
      (value / maxValue) * (chartHeight - padding * 2);

    return { x, y, value };
  });

  const line = points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`
    )
    .join(" ");

  const area = `${line} L ${points[points.length - 1].x} ${chartHeight - padding} L ${points[0].x} ${chartHeight - padding} Z`;

  return (
    <div className="w-full min-w-0">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-[#342d23]">
            Recent order values
          </h3>
          <p className="mt-1 text-[11px] text-[#a49a8d]">
            Amount per recent order
          </p>
        </div>

        <span className="rounded-full border border-[#e9dfcf] bg-[#faf7f1] px-3 py-1.5 text-[10px] font-medium text-[#9b7c4f]">
          Last {chartData.length} orders
        </span>
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="h-auto w-full overflow-visible"
          role="img"
          aria-label="Recent order values chart"
        >
          <defs>
            <linearGradient id="revenueArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#b99a6b" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#b99a6b" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {[0, 1, 2, 3].map((i) => {
            const y =
              padding +
              (i * (chartHeight - padding * 2)) / 3;

            return (
              <line
                key={i}
                x1={padding}
                y1={y}
                x2={chartWidth - padding}
                y2={y}
                stroke="#eee9e1"
                strokeDasharray="4 6"
              />
            );
          })}

          <path d={area} fill="url(#revenueArea)" />

          <path
            d={line}
            fill="none"
            stroke="#ad9068"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {points.map((point, index) => (
            <g key={chartData[index]._id}>
              <circle
                cx={point.x}
                cy={point.y}
                r="8"
                fill="#ad9068"
                opacity="0.13"
              />
              <circle
                cx={point.x}
                cy={point.y}
                r="4"
                fill="#ad9068"
                stroke="white"
                strokeWidth="2"
              />
              <title>
                {chartData[index].orderNumber || "Order"}:{" "}
                {formatMoney(point.value)}
              </title>
            </g>
          ))}
        </svg>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {chartData.map((order, index) => (
          <div
            key={order._id}
            className="min-w-0 rounded-xl border border-[#f0ece6] bg-[#fcfbf9] p-3"
          >
            <p className="truncate text-[10px] text-[#a49a8d]">
              {order.orderNumber || `Order ${index + 1}`}
            </p>

            <p className="mt-1.5 text-xs font-semibold text-[#504536]">
              {formatMoney(Number(order.totalAmount || 0))}
            </p>
          </div>
        ))}
      </div>

      <p className="mt-4 text-[10px] text-[#aaa094]">
        Individual recent order values, not monthly revenue.
      </p>
    </div>
  );
}

/* ORDER STATUS CHART */

function OrderStatusChart({
  orders,
}: {
  orders: Order[];
}) {
  const statusData = useMemo(() => {
    const counts: Record<string, number> = {};

    orders.forEach((order) => {
      const status = order.orderStatus || "Unknown";
      counts[status] = (counts[status] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [orders]);

  const total = orders.length;

  if (!total) {
    return (
      <div className="flex h-48 items-center justify-center text-xs text-[#a49a8d]">
        No recent orders available
      </div>
    );
  }

  const colors = [
    "#ad9068",
    "#6b947b",
    "#8299b4",
    "#d1a65e",
    "#bd8179",
    "#9b91ad",
  ];

  let currentOffset = 0;

  return (
    <div>
      <div className="flex flex-col items-center gap-6 sm:flex-row">
        <div className="relative h-36 w-36 shrink-0 sm:h-40 sm:w-40">
          <svg
            viewBox="0 0 160 160"
            className="h-full w-full -rotate-90"
          >
            <circle
              cx="80"
              cy="80"
              r="62"
              fill="none"
              stroke="#f1ede7"
              strokeWidth="19"
            />

            {statusData.map((item, index) => {
              const circumference = 2 * Math.PI * 62;
              const length =
                (item.value / total) * circumference;

              const circle = (
                <circle
                  key={item.name}
                  cx="80"
                  cy="80"
                  r="62"
                  fill="none"
                  stroke={colors[index % colors.length]}
                  strokeWidth="19"
                  strokeDasharray={`${length} ${circumference - length}`}
                  strokeDashoffset={-currentOffset}
                />
              );

              currentOffset += length;
              return circle;
            })}
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-semibold text-[#342d23]">
              {total}
            </span>
            <span className="text-[10px] text-[#a49a8d]">
              Recent orders
            </span>
          </div>
        </div>

        <div className="w-full min-w-0 flex-1 space-y-3">
          {statusData.slice(0, 5).map((item, index) => (
            <div
              key={item.name}
              className="flex items-center justify-between gap-2"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{
                    backgroundColor: colors[index % colors.length],
                  }}
                />

                <span className="truncate text-xs text-[#82796d]">
                  {item.name}
                </span>
              </div>

              <span className="text-xs font-semibold text-[#504536]">
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      <p className="mt-5 text-[10px] leading-5 text-[#aaa094]">
        Distribution is based on recent orders returned by the API.
      </p>
    </div>
  );
}

/* MOBILE ORDER CARD */

function MobileOrderCard({ order }: { order: Order }) {
  return (
    <div className="border-b border-[#f0ece6] p-4 last:border-0">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-[#342d23]">
            {order.orderNumber || order._id.slice(-8)}
          </p>

          <p className="mt-1 truncate text-xs text-[#91877a]">
            {order.customerName || "Guest"}
          </p>
        </div>

        <span
          className={`shrink-0 rounded-full px-3 py-1.5 text-[10px] font-medium ring-1 ring-inset ${getStatusStyle(order.orderStatus)}`}
        >
          {order.orderStatus || "Unknown"}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span className="text-[11px] text-[#a49a8d]">
          {formatDate(order.createdAt)}
        </span>

        <span className="text-sm font-semibold text-[#342d23]">
          {formatMoney(Number(order.totalAmount || 0))}
        </span>
      </div>
    </div>
  );
}

/* MAIN DASHBOARD */

export default function Dashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/admin/dashboard/stats");
      setData(unwrap(response));
    } catch (err: any) {
      console.error("Dashboard error:", err);

      setError(
        err?.response?.data?.message ||
          "Unable to load dashboard data"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const overview: Overview = data?.overview || {};
  const recentOrders: Order[] = data?.recentOrders || [];

  const stats = [
    {
      title: "Total revenue",
      value: formatMoney(Number(overview.totalRevenue || 0)),
      icon: Wallet,
      description: "Revenue reported by API",
      accent: "bg-[#eaf2ec]",
      iconColor: "text-[#5c8268]",
    },
    {
      title: "Total orders",
      value: overview.totalOrders || 0,
      icon: ShoppingBag,
      description: "All recorded orders",
      accent: "bg-[#edf0f6]",
      iconColor: "text-[#6c829f]",
    },
    {
      title: "Pending orders",
      value: overview.pendingOrders || 0,
      icon: Clock,
      description: "Orders awaiting processing",
      accent: "bg-[#f8f0e3]",
      iconColor: "text-[#a17d47]",
    },
    {
      title: "Customers",
      value: overview.totalCustomers || 0,
      icon: Users,
      description: "Registered customers",
      accent: "bg-[#f0edf5]",
      iconColor: "text-[#8b7b9f]",
    },
    {
      title: "Products",
      value: overview.totalProducts || 0,
      icon: Package,
      description: "Products in the store",
      accent: "bg-[#f7eee5]",
      iconColor: "text-[#ad8156]",
    },
    {
      title: "Delivered",
      value: overview.deliveredOrders || 0,
      icon: Truck,
      description: "Successfully delivered",
      accent: "bg-[#eaf2ed]",
      iconColor: "text-[#5d8b71]",
    },
    {
      title: "Pending payments",
      value: overview.pendingPayments || 0,
      icon: CreditCard,
      description: "Payments awaiting confirmation",
      accent: "bg-[#f8ebea]",
      iconColor: "text-[#b47870]",
    },
    {
      title: "Wholesale inquiries",
      value: overview.pendingWholesaleInquiries || 0,
      icon: MessageSquare,
      description: "Inquiries awaiting response",
      accent: "bg-[#eeedf5]",
      iconColor: "text-[#82799e]",
    },
  ];

  return (
    <div className="min-w-0 space-y-8 pb-10 text-[#342d23]">

      {/* HEADER */}
      <header className="relative overflow-hidden rounded-[22px] border border-[#e9e0d2] bg-gradient-to-br from-[#fffdf9] via-[#faf7f0] to-[#f0e8db] p-5 sm:p-7 lg:p-8">
        <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full border border-[#ddcdb4]/40" />
        <div className="pointer-events-none absolute -right-1 top-8 h-40 w-40 rounded-full border border-[#ddcdb4]/40" />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#a4875c]">
              <LayoutDashboard size={14} />
              Store overview
              <span className="h-1 w-1 rounded-full bg-[#c5a77b]" />
              <Sparkles size={12} />
            </div>

            <h1 className="serif mt-3 text-3xl text-[#342d23] sm:text-4xl lg:text-[42px]">
              Dashboard
            </h1>

            <p className="mt-2 max-w-md text-xs leading-6 text-[#8f8578] sm:text-sm">
              Welcome back. Here is what's happening with your store today.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchDashboard}
            disabled={loading}
            className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-[#dfd1bc] bg-white/80 px-5 py-3 text-xs font-semibold text-[#806846] shadow-sm backdrop-blur transition hover:border-[#b69a70] hover:bg-white disabled:opacity-50 sm:w-auto"
          >
            <RefreshCw
              size={15}
              className={loading ? "animate-spin" : ""}
            />
            {loading ? "Refreshing..." : "Refresh data"}
          </button>
        </div>

        <div className="relative mt-6 flex items-center gap-2 border-t border-[#e8dfd2] pt-4 text-[10px] text-[#a19585]">
          <CalendarDays size={13} />
          Your store performance at a glance
        </div>
      </header>

      {/* ERROR */}
      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-[#efd7d3] bg-[#fcf1ef] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle size={19} className="shrink-0 text-[#b76d65]" />
            <p className="text-xs text-[#a45e56]">{error}</p>
          </div>

          <button
            type="button"
            onClick={fetchDashboard}
            className="text-xs font-semibold text-[#a45e56] underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* STATS */}
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#ad9068]">
              Performance
            </p>
            <h2 className="serif mt-1 text-2xl text-[#342d23]">
              Business overview
            </h2>
          </div>

          <span className="rounded-full border border-[#e9e0d2] bg-[#faf8f4] px-3 py-1.5 text-[10px] text-[#9b8c78]">
            Live API data
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4">
          {loading && !data
            ? Array.from({ length: 8 }).map((_, i) => (
                <LoadingCard key={i} />
              ))
            : stats.map((stat) => (
                <StatCard key={stat.title} {...stat} />
              ))}
        </div>
      </section>

      {/* CHARTS */}
      <section>
        <div className="mb-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#ad9068]">
            Insights
          </p>
          <h2 className="serif mt-1 text-2xl text-[#342d23]">
            Store analytics
          </h2>
          <p className="mt-1 text-[11px] text-[#a49a8d]">
            Visual summary of recent order activity
          </p>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[1.55fr_1fr]">
          <div className="min-w-0 rounded-[20px] border border-[#ebe5da] bg-white p-5 shadow-[0_3px_15px_rgba(52,42,30,0.035)] sm:p-6">
            {loading && !data ? (
              <div className="h-64 animate-pulse rounded-xl bg-[#f6f3ee]" />
            ) : (
              <RevenueChart orders={recentOrders} />
            )}
          </div>

          <div className="min-w-0 rounded-[20px] border border-[#ebe5da] bg-white p-5 shadow-[0_3px_15px_rgba(52,42,30,0.035)] sm:p-6">
            <div className="mb-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#ad9068]">
                Overview
              </p>
              <h3 className="serif mt-1 text-xl text-[#342d23]">
                Order status
              </h3>
              <p className="mt-1 text-[11px] text-[#a49a8d]">
                Recent order distribution
              </p>
            </div>

            {loading && !data ? (
              <div className="h-48 animate-pulse rounded-xl bg-[#f6f3ee]" />
            ) : (
              <OrderStatusChart orders={recentOrders} />
            )}
          </div>
        </div>
      </section>

      {/* RECENT ORDERS */}
      <section className="overflow-hidden rounded-[20px] border border-[#ebe5da] bg-white shadow-[0_3px_15px_rgba(52,42,30,0.035)]">
        <div className="flex flex-col justify-between gap-4 border-b border-[#eee9e1] p-5 sm:flex-row sm:items-center sm:px-6 sm:py-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#ad9068]">
              Order management
            </p>

            <h2 className="serif mt-1 text-2xl text-[#342d23]">
              Recent orders
            </h2>

            <p className="mt-1 text-[11px] text-[#a49a8d]">
              Latest orders from your store
            </p>
          </div>

          <Link
            href="/admin/orders"
            className="inline-flex min-h-10 w-fit items-center gap-2 rounded-xl border border-[#e7dccb] bg-[#faf7f1] px-4 py-2.5 text-xs font-semibold text-[#92744f] transition hover:border-[#ad9068] hover:bg-[#ad9068] hover:text-white"
          >
            View all orders
            <ArrowUpRight size={15} />
          </Link>
        </div>

        {/* DESKTOP TABLE */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[650px] text-left text-xs">
            <thead className="bg-[#faf8f4] text-[10px] uppercase tracking-[0.13em] text-[#9c9285]">
              <tr>
                <th className="px-6 py-4 font-medium">Order ID</th>
                <th className="px-6 py-4 font-medium">Customer</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Amount</th>
                <th className="px-6 py-4 font-medium">Status</th>
              </tr>
            </thead>

            <tbody>
              {loading && !data ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="border-t border-[#f0ece6]">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <td key={j} className="px-6 py-5">
                        <div className="h-3 w-20 animate-pulse rounded bg-[#f0ece6]" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : recentOrders.length ? (
                recentOrders.map((order) => (
                  <tr
                    key={order._id}
                    className="border-t border-[#f0ece6] transition-colors hover:bg-[#fcfaf7]"
                  >
                    <td className="px-6 py-5 font-semibold text-[#4a4032]">
                      {order.orderNumber || order._id.slice(-8)}
                    </td>

                    <td className="px-6 py-5 text-[#81776b]">
                      {order.customerName || "Guest"}
                    </td>

                    <td className="px-6 py-5 text-[#a49a8d]">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="px-6 py-5 font-semibold text-[#4a4032]">
                      {formatMoney(Number(order.totalAmount || 0))}
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-medium ring-1 ring-inset ${getStatusStyle(order.orderStatus)}`}
                      >
                        {order.orderStatus || "Unknown"}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-16 text-center text-[#a49a8d]"
                  >
                    No recent orders found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* MOBILE ORDER CARDS */}
        <div className="md:hidden">
          {loading && !data ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="animate-pulse border-b border-[#f0ece6] p-4"
              >
                <div className="h-3 w-28 rounded bg-[#eeeae3]" />
                <div className="mt-3 h-3 w-20 rounded bg-[#f5f2ed]" />
                <div className="mt-5 h-3 w-full rounded bg-[#f5f2ed]" />
              </div>
            ))
          ) : recentOrders.length ? (
            recentOrders.map((order) => (
              <MobileOrderCard key={order._id} order={order} />
            ))
          ) : (
            <div className="px-5 py-12 text-center text-sm text-[#a49a8d]">
              No recent orders found
            </div>
          )}
        </div>

        {recentOrders.length > 0 && (
          <div className="border-t border-[#eee9e1] bg-[#fcfbf9] px-5 py-4">
            <p className="text-[10px] text-[#a49a8d]">
              Showing {recentOrders.length} recent orders
            </p>
          </div>
        )}
      </section>

      {/* FOOTER */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e9e2d7] pt-5">
        <div className="flex items-center gap-2 text-[10px] text-[#9b9184]">
          <CheckCircle2 size={14} className="text-[#72967b]" />
          Dashboard data is fetched from your store API.
        </div>

        <span className="text-[10px] tracking-[0.12em] text-[#b19a78]">
          MOMENT BORKA · ADMIN
        </span>
      </div>
    </div>
  );
}
