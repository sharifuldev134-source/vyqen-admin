"use client";

import React from "react";
import { useAdmin } from "../context/AdminContext";
import {
  LayoutDashboardIcon,
  LayersIcon,
  PackageIcon,
  ShoppingCartIcon,
  MessageSquareIcon,
  SettingsIcon,
  BellIcon,
  LampIcon,
  SparklesIcon,
  ExternalLinkIcon,
  XIcon,
} from "./Icons";
import { useGetNotificationsQuery } from "../redux/api/adminApi";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { activeTab, setActiveTab, stats, isBackendConnected } = useAdmin();
  // Same args as the header query, so RTK Query shares one cached request.
  const { data: notificationRes } = useGetNotificationsQuery(
    { page: 1, limit: 10 },
    { pollingInterval: 30000, refetchOnFocus: true },
  );
  const unreadNotifications = notificationRes?.data?.unreadCount ?? 0;

  const navItems = [
    {
      id: "dashboard",
      label: "Overview",
      icon: LayoutDashboardIcon,
      badge: null,
    },
    {
      id: "categories",
      label: "Categories",
      icon: LayersIcon,
      badge: stats.totalCategories,
    },
    {
      id: "products",
      label: "Products",
      icon: PackageIcon,
      badge: stats.totalProducts,
    },
    {
      id: "orders",
      label: "Orders",
      icon: ShoppingCartIcon,
      badge: stats.pendingOrders > 0 ? `${stats.pendingOrders} new` : null,
      badgeColor: "bg-orange-500 text-stone-950 font-bold",
    },
    {
      id: "inquiries",
      label: "Inquiries (Contact Us)",
      icon: MessageSquareIcon,
      badge: stats.newInquiries > 0 ? `${stats.newInquiries} new` : null,
      badgeColor: "bg-amber-400 text-stone-950 font-bold",
    },
    {
      id: "notifications",
      label: "Notifications",
      icon: BellIcon,
      badge: unreadNotifications > 0 ? `${unreadNotifications} new` : null,
      badgeColor: "bg-orange-500 text-stone-950 font-bold",
    },
    {
      id: "settings",
      label: "Backend & Settings",
      icon: SettingsIcon,
      badge: null,
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-stone-950/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 w-72 bg-[#120803] border-r border-orange-500/20 z-50 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="p-6 border-b border-orange-500/15 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-orange-600 via-amber-600 to-orange-500 flex items-center justify-center text-stone-950 shadow-lg shadow-orange-600/30">
              <LampIcon className="w-5 h-5 text-stone-950" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-serif tracking-widest text-lg font-medium text-stone-100">
                  VYQEN
                </span>
                <span className="text-[10px] tracking-widest text-orange-400 font-mono uppercase bg-orange-950/80 px-1.5 py-0.5 rounded border border-orange-500/30">
                  ADMIN
                </span>
              </div>
              <p className="text-[11px] text-stone-400 tracking-wider">
                Architectural Lighting Atelier
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-stone-400 hover:text-stone-200 hover:bg-stone-900"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Live Backend Indicator Banner */}
        <div className="px-6 py-3 bg-stone-900/50 border-b border-orange-500/10 flex items-center justify-between text-[11px]">
          <span className="text-stone-400">System Mode</span>
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                isBackendConnected
                  ? "bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400"
                  : "bg-amber-400"
              }`}
            />
            <span
              className={
                isBackendConnected
                  ? "text-emerald-300 font-medium"
                  : "text-amber-300 font-medium"
              }
            >
              {isBackendConnected ? "MongoDB Live" : "Local Atelier Demo"}
            </span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          <div className="px-3 pb-2 text-[10px] uppercase font-semibold tracking-widest text-orange-400/80">
            Navigation Menu
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id as any);
                  onClose();
                }}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-xs font-medium transition-all cursor-pointer ${
                  isActive
                    ? "bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-lg shadow-orange-600/25"
                    : "text-stone-300 hover:text-white hover:bg-stone-900/70"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? "text-stone-950" : "text-orange-400"
                    }`}
                  />
                  <span>{item.label}</span>
                </div>

                {item.badge !== null && item.badge !== undefined && (
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full ${
                      isActive
                        ? "bg-stone-950/40 text-stone-100"
                        : item.badgeColor || "bg-stone-800 text-stone-300"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Storefront Link & Admin Profile */}
        <div className="p-4 border-t border-orange-500/15 space-y-3 bg-stone-950/60">
          <a
            href="http://localhost:3000"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-orange-950/50 hover:bg-orange-900/60 text-orange-200 border border-orange-500/30 text-xs transition-colors"
          >
            <div className="flex items-center gap-2">
              <SparklesIcon className="w-3.5 h-3.5 text-amber-400" />
              <span>View Frontend Store</span>
            </div>
            <ExternalLinkIcon className="w-3.5 h-3.5" />
          </a>

          <div className="flex items-center gap-3 px-2 pt-1">
            <div className="w-8 h-8 rounded-full bg-stone-800 border border-orange-500/40 flex items-center justify-center text-xs font-bold text-orange-300">
              RM
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-stone-200 truncate">
                Rifat Miah
              </p>
              <p className="text-[10px] text-stone-400 truncate">
                rifatmiah373@gmail.com
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
