"use client";

import React from "react";
import { payableOf } from "../utils/normalizeOrder";
import { useAdmin } from "../context/AdminContext";
import { useGetDashboardOverviewQuery } from "../redux/api/adminApi";
import { Spinner } from "./Spinner";
import {
  ShoppingCartIcon,
  PackageIcon,
  MessageSquareIcon,
  LayersIcon,
  PlusIcon,
  ArrowRightIcon,
  TrendingUpIcon,
  ClockIcon,
  CheckIcon,
  PhoneIcon,
  SparklesIcon,
  EyeIcon,
} from "./Icons";

interface DashboardOverviewProps {
  onOpenAddProduct: () => void;
  onOpenAddCategory: () => void;
}

export function DashboardOverview({
  onOpenAddProduct,
  onOpenAddCategory,
}: DashboardOverviewProps) {
  const {
    stats,
    orders,
    products,
    categories,
    inquiries,
    setActiveTab,
    updateOrderStatus,
  } = useAdmin();

  const { data: overviewRes, isLoading: overviewLoading } =
    useGetDashboardOverviewQuery();
  const overview = overviewRes?.data;

  const totalOrderAmount = overview?.totalOrderAmount ?? stats.totalRevenue;
  const deliveredAmount = overview?.deliveredAmount ?? 0;
  const totalOrders = overview?.totalOrders ?? stats.totalOrders;
  const totalProducts = overview?.totalProducts ?? stats.totalProducts;
  const pendingOrders =
    overview?.orderStatusCount?.pending ?? stats.pendingOrders;
  const deliveredOrders =
    overview?.orderStatusCount?.delivered ?? stats.deliveredOrders;

  const statusCount = (status: string) =>
    overview?.orderStatusCount?.[
      status as keyof typeof overview.orderStatusCount
    ] ?? orders.filter((o) => o.orderStatus === status).length;

  const statusCards = [
    { key: "pending", label: "Pending", color: "text-amber-300", bar: "bg-amber-400" },
    { key: "confirmed", label: "Confirmed", color: "text-sky-300", bar: "bg-sky-400" },
    { key: "processing", label: "Processing", color: "text-violet-300", bar: "bg-violet-400" },
    { key: "shipped", label: "Shipped", color: "text-orange-300", bar: "bg-orange-400" },
    { key: "delivered", label: "Delivered", color: "text-emerald-300", bar: "bg-emerald-400" },
    { key: "cancelled", label: "Cancelled", color: "text-red-300", bar: "bg-red-400" },
  ];

  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  const recentInquiries = [...inquiries]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 4);

  if (overviewLoading) return <Spinner label="Loading dashboard..." />;

  return (
    <div className="space-y-8">
      {/* 1. TOP METRICS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 sm:gap-5">
        {/* Total Revenue */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#1f0f07] to-[#150a04] p-6 rounded-3xl border border-orange-500/25 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-widest text-orange-400/90 font-mono">
              Total Order Amount
            </span>
            <div className="w-8 h-8 rounded-xl bg-orange-600/20 border border-orange-500/30 flex items-center justify-center text-orange-400">
              <span className="w-4 h-4 flex items-center justify-center text-sm font-semibold leading-none">৳</span>
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-serif text-3xl sm:text-4xl font-light text-stone-100">
              ৳{totalOrderAmount.toLocaleString()}
            </span>
          </div>
          <div className="mt-3 text-[11px] text-stone-500">All orders placed</div>
        </div>

        {/* Delivered Amount */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#0f1f12] to-[#0a150c] p-6 rounded-3xl border border-emerald-500/25 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-widest text-emerald-400/90 font-mono">
              Delivered Amount
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <CheckIcon className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-serif text-3xl sm:text-4xl font-light text-stone-100">
              ৳{deliveredAmount.toLocaleString()}
            </span>
          </div>
          <div className="mt-3 text-[11px] text-emerald-400">
            {deliveredOrders} delivered orders
          </div>
        </div>

        {/* Total Orders */}
        <div className="bg-[#180e07] p-6 rounded-3xl border border-orange-500/20 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-widest text-stone-400 font-mono">
              Client Orders
            </span>
            <div className="w-8 h-8 rounded-xl bg-orange-950/70 border border-orange-500/30 flex items-center justify-center text-orange-400">
              <ShoppingCartIcon className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="font-serif text-3xl sm:text-4xl font-light text-stone-100">
              {totalOrders}
            </span>
          </div>
          <div className="mt-3 flex items-center gap-2 text-[11px]">
            <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 font-medium">
              {pendingOrders} pending
            </span>
            <span className="text-stone-500">• {deliveredOrders} delivered</span>
          </div>
        </div>

        {/* Active Products */}
        <div className="bg-[#180e07] p-6 rounded-3xl border border-orange-500/20 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-widest text-stone-400 font-mono">
              Products
            </span>
            <div className="w-8 h-8 rounded-xl bg-orange-950/70 border border-orange-500/30 flex items-center justify-center text-orange-400">
              <PackageIcon className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="font-serif text-3xl sm:text-4xl font-light text-stone-100">
              {totalProducts}
            </span>
          </div>
          <div className="mt-3 flex items-center gap-2 text-[11px]">
            <span className="text-emerald-400 font-medium">
              {totalProducts - stats.outOfStockProducts} in stock
            </span>
            {stats.outOfStockProducts > 0 && (
              <span className="text-amber-400 font-medium">
                • {stats.outOfStockProducts} crafting
              </span>
            )}
          </div>
        </div>

        {/* Inquiries */}
        <div className="bg-[#180e07] p-6 rounded-3xl border border-orange-500/20 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-widest text-stone-400 font-mono">
              Get In Touch
            </span>
            <div className="w-8 h-8 rounded-xl bg-orange-950/70 border border-orange-500/30 flex items-center justify-center text-amber-400">
              <MessageSquareIcon className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="font-serif text-3xl sm:text-4xl font-light text-stone-100">
              {stats.totalInquiries}
            </span>
          </div>
          <div className="mt-3 flex items-center gap-2 text-[11px]">
            <span
              className={`px-2 py-0.5 rounded-full font-bold ${
                stats.newInquiries > 0
                  ? "bg-amber-400 text-stone-950 animate-pulse"
                  : "bg-stone-800 text-stone-400"
              }`}
            >
              {stats.newInquiries} unread
            </span>
            <span className="text-stone-500">Concierge inquiries</span>
          </div>
        </div>
      </div>

      {/* ORDER STATUS BREAKDOWN */}
      <div className="bg-[#180e07] p-6 rounded-3xl border border-orange-500/20 shadow-xl">
        <div className="flex items-center justify-between mb-5">
          <span className="text-xs uppercase tracking-widest text-stone-400 font-mono">
            Order Status Breakdown
          </span>
          <span className="text-[11px] text-stone-500">
            {totalOrders} total orders
          </span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {statusCards.map((c) => {
            const count = statusCount(c.key);
            const pct = totalOrders > 0 ? Math.round((count / totalOrders) * 100) : 0;
            return (
              <div
                key={c.key}
                className="p-4 rounded-2xl bg-[#140a04] border border-orange-500/15"
              >
                <div className="text-[11px] uppercase tracking-widest text-stone-500 font-mono">
                  {c.label}
                </div>
                <div className={`mt-2 font-serif text-3xl font-light ${c.color}`}>
                  {count}
                </div>
                <div className="mt-3 h-1.5 rounded-full bg-stone-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${c.bar}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="mt-1 text-[10px] text-stone-500">{pct}%</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. URGENT ATTENTION NOTICES */}
      {(pendingOrders > 0 || stats.newInquiries > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pendingOrders > 0 && (
            <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-orange-950/70 via-stone-900 to-stone-950 border border-orange-500/30 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-orange-500 text-stone-950 flex items-center justify-center shrink-0">
                  <ClockIcon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-stone-100 uppercase tracking-wide">
                    {pendingOrders} Orders Awaiting Confirmation
                  </h4>
                  <p className="text-[11px] text-stone-400 mt-0.5">
                    Review and dispatch orders to courier network
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveTab("orders")}
                className="px-3.5 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-stone-950 text-xs font-bold shrink-0 transition-colors cursor-pointer"
              >
                Review
              </button>
            </div>
          )}

          {stats.newInquiries > 0 && (
            <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-amber-950/70 via-stone-900 to-stone-950 border border-amber-500/30 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-400 text-stone-950 flex items-center justify-center shrink-0">
                  <MessageSquareIcon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-stone-100 uppercase tracking-wide">
                    {stats.newInquiries} New Spatial Inquiries
                  </h4>
                  <p className="text-[11px] text-stone-400 mt-0.5">
                    Prospective clients waiting for atelier quotation
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveTab("inquiries")}
                className="px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 text-xs font-bold shrink-0 transition-colors cursor-pointer"
              >
                Respond
              </button>
            </div>
          )}
        </div>
      )}

      {/* 3. RECENT ORDERS & GET IN TOUCH INQUIRIES */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Recent Orders (7 cols) */}
        <div className="lg:col-span-7 bg-[#180e07] rounded-3xl border border-orange-500/20 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif text-lg text-stone-100 font-light">
                Recent Atelier Orders
              </h3>
              <p className="text-xs text-stone-400 font-light">
                Latest customer acquisitions
              </p>
            </div>
            <button
              onClick={() => setActiveTab("orders")}
              className="text-xs text-orange-400 hover:text-orange-300 font-medium flex items-center gap-1 cursor-pointer"
            >
              <span>View All</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-orange-500/10">
            {recentOrders.map((order) => (
              <div
                key={order.id || order._id}
                className="py-3.5 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={order.items[0]?.image}
                    alt={order.items[0]?.title}
                    className="w-10 h-10 rounded-xl object-cover bg-stone-900 border border-orange-500/20 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-medium text-stone-200 truncate">
                      {order.deliveryDestination.fullName}
                    </p>
                    <p className="text-[10px] text-stone-500 font-mono">
                      {order.orderNumber} • {order.items.length} items
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="font-serif text-stone-100 font-medium">
                    ৳{payableOf(order)}
                  </p>
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-[10px] uppercase font-semibold mt-0.5 ${
                      order.orderStatus === "pending"
                        ? "bg-amber-950/80 text-amber-300 border border-amber-500/30"
                        : order.orderStatus === "delivered"
                        ? "bg-emerald-950/80 text-emerald-300 border border-emerald-500/30"
                        : "bg-orange-950/80 text-orange-300 border border-orange-500/30"
                    }`}
                  >
                    {order.orderStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Recent Inquiries (5 cols) */}
        <div className="lg:col-span-5 bg-[#180e07] rounded-3xl border border-orange-500/20 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif text-lg text-stone-100 font-light">
                Get In Touch Concierge
              </h3>
              <p className="text-xs text-stone-400 font-light">
                Direct client communications
              </p>
            </div>
            <button
              onClick={() => setActiveTab("inquiries")}
              className="text-xs text-orange-400 hover:text-orange-300 font-medium flex items-center gap-1 cursor-pointer"
            >
              <span>View All</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {recentInquiries.map((inq) => (
              <div
                key={inq.id || inq._id}
                className="p-3.5 rounded-2xl bg-stone-950/60 border border-stone-850 hover:border-orange-500/25 transition-colors space-y-1.5 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-stone-200">{inq.name}</span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-semibold ${
                      inq.status === "new"
                        ? "bg-amber-400 text-stone-950"
                        : "bg-stone-800 text-stone-400"
                    }`}
                  >
                    {inq.status}
                  </span>
                </div>
                <p className="text-[11px] text-stone-400 line-clamp-2 leading-relaxed">
                  "{inq.description}"
                </p>
                <div className="pt-1 flex items-center justify-between text-[10px] text-stone-500">
                  <span>{inq.phone}</span>
                  <span className="text-orange-400 hover:underline cursor-pointer" onClick={() => setActiveTab("inquiries")}>
                    Open & Reply →
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. CATEGORY BREAKDOWN SECTION */}
      <div className="bg-[#180e07] rounded-3xl border border-orange-500/20 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-serif text-lg text-stone-100 font-light">
              Atelier Collections Breakdown
            </h3>
            <p className="text-xs text-stone-400 font-light">
              Category product distribution & display status
            </p>
          </div>
          <button
            onClick={() => setActiveTab("categories")}
            className="text-xs text-orange-400 hover:text-orange-300 font-medium flex items-center gap-1 cursor-pointer"
          >
            <span>Manage Categories</span>
            <ArrowRightIcon className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {categories.map((cat) => {
            const count = products.filter(
              (p) =>
                p.category?.toLowerCase() === cat.name.toLowerCase() ||
                p.categoryId === cat.id
            ).length;

            return (
              <div
                key={cat.id || cat._id}
                onClick={() => setActiveTab("products")}
                className="p-3.5 rounded-2xl bg-stone-950/60 border border-stone-850 hover:border-orange-500/40 text-center transition-all cursor-pointer group"
              >
                <p className="font-serif text-2xl text-stone-100 group-hover:text-orange-300">
                  {count}
                </p>
                <p className="text-xs font-medium text-stone-300 mt-1 truncate">
                  {cat.name}
                </p>
                <span className="text-[10px] text-stone-500">Products</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
