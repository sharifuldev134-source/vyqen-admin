"use client";

import React, { useState } from "react";
import { useAdmin } from "../context/AdminContext";
import {
  SearchIcon,
  PlusIcon,
  RefreshCwIcon,
  MenuIcon,
  MessageSquareIcon,
  ShoppingCartIcon,
  BellIcon,
} from "./Icons";
import {
  useGetNotificationsQuery,
  useReadAllNotificationsMutation,
  useReadNotificationMutation,
} from "../redux/api/adminApi";
import { timeAgo } from "../utils/timeAgo";


interface HeaderProps {
  onOpenMobileMenu: () => void;
  onOpenAddProduct: () => void;
  onOpenAddCategory: () => void;
}

export function Header({
  onOpenMobileMenu,
  onOpenAddProduct,
  onOpenAddCategory,
}: HeaderProps) {
  const {
    activeTab,
    searchTerm,
    setSearchTerm,
    refreshBackend,
    isSyncing,
    setActiveTab,
    showToast,
  } = useAdmin();

  const [showNotifications, setShowNotifications] = useState(false);
  const {
    data: notificationRes,
    isLoading: notificationsLoading,
    isError: notificationsError,
  } = useGetNotificationsQuery(
    { page: 1, limit: 10 },
    { pollingInterval: 30000, refetchOnFocus: true },
  );
  const notifications = notificationRes?.data?.data ?? [];
  const unreadTotal = notificationRes?.data?.unreadCount ?? 0;
  const [readAll, { isLoading: isMarkingAll }] =
    useReadAllNotificationsMutation();
  const [readOne] = useReadNotificationMutation();
  const handleReadAll = async () => {
    try {
      await readAll().unwrap();
    } catch {
      showToast("Could not mark notifications as read", "error");
    }
  };

  const getTabTitle = () => {
    switch (activeTab) {
      case "dashboard":
        return {
          title: "Executive Overview",
          subtitle: "Performance metrics, revenue, and atelier activity",
        };
      case "categories":
        return {
          title: "Category Management",
          subtitle: "Organize, add, edit, and curate lighting product lines",
        };
      case "products":
        return {
          title: "Products",
          subtitle: "Catalog inventory, pricing, specifications, and imagery",
        };
      case "orders":
        return {
          title: "Order Fulfillment",
          subtitle: "Customer orders, status pipelines, tracking, and receipts",
        };
      case "inquiries":
        return {
          title: "Inquiries & Bespoke Requests",
          subtitle: "Messages from website 'Get In Touch' concierge form",
        };
      case "notifications":
        return {
          title: "Notifications",
          subtitle: "New orders, inquiries, and system alerts",
        };
      case "settings":
        return {
          title: "System & Backend Config",
          subtitle: "MongoDB connection, API endpoints, and admin management",
        };
    }
  };

  const { title, subtitle } = getTabTitle();

  return (
    <header className='sticky top-0 z-30 bg-[#140a04]/90 backdrop-blur-md border-b border-orange-500/15 px-4 sm:px-8 py-4'>
      <div className='flex items-center justify-between gap-4'>
        {/* Left: Mobile hamburger & Page Title */}
        <div className='flex items-center gap-3'>
          <button
            onClick={onOpenMobileMenu}
            className='lg:hidden p-2 rounded-xl bg-stone-900 border border-orange-500/20 text-stone-300 hover:text-white'
          >
            <MenuIcon className='w-5 h-5' />
          </button>

          <div>
            <h1 className='font-serif text-xl sm:text-2xl font-light text-stone-100 tracking-tight'>
              {title}
            </h1>
            <p className='hidden sm:block text-xs text-stone-400 font-light'>
              {subtitle}
            </p>
          </div>
        </div>

        {/* Right: Search + Actions */}
        <div className='flex items-center gap-2 sm:gap-3'>
          {/* Global Search Bar */}
          <div className='relative hidden md:block w-64 lg:w-72'>
            <SearchIcon className='w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400' />
            <input
              type='text'
              placeholder='Search products, orders, inquiries...'
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className='w-full bg-stone-900/80 border border-orange-500/20 rounded-xl pl-9 pr-3.5 py-2 text-xs text-stone-100 placeholder-stone-500 focus:outline-none focus:border-orange-500/60'
            />
          </div>

          {/* Refresh sync button */}
          <button
            onClick={() => refreshBackend()}
            title='Sync with Backend'
            disabled={isSyncing}
            className='p-2 sm:px-3 sm:py-2 rounded-xl bg-stone-900/80 hover:bg-stone-800 border border-orange-500/20 text-stone-300 hover:text-white text-xs flex items-center gap-1.5 transition-colors cursor-pointer'
          >
            <RefreshCwIcon
              className={`w-4 h-4 text-orange-400 ${isSyncing ? "animate-spin" : ""}`}
            />
            <span className='hidden sm:inline'>Sync</span>
          </button>

          {/* Quick Notification Dropdown */}
          <div className='relative'>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className='relative p-2 rounded-xl bg-stone-900/80 hover:bg-stone-800 border border-orange-500/20 text-stone-300 hover:text-white transition-colors cursor-pointer'
              title='Notifications'
            >
              <BellIcon className='w-4 h-4 text-amber-400' />
              {unreadTotal > 0 && (
                <span className='absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-orange-600 text-white text-[10px] font-bold flex items-center justify-center animate-pulse'>
                  {unreadTotal > 99 ? "99+" : unreadTotal}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className='absolute right-0 mt-2 w-80 bg-stone-900 border border-orange-500/30 rounded-2xl shadow-2xl p-4 z-50 space-y-3'>
                <div className='flex items-center justify-between pb-2 border-b border-stone-800'>
                  <h4 className='text-xs font-semibold text-stone-200'>
                    Live Atelier Alerts
                  </h4>
                  {unreadTotal > 0 ? (
                    <button
                      onClick={handleReadAll}
                      disabled={isMarkingAll}
                      className='text-[10px] text-orange-400 hover:text-orange-300 disabled:opacity-50 cursor-pointer'
                    >
                      {isMarkingAll ? "Marking..." : `Mark all read (${unreadTotal})`}
                    </button>
                  ) : (
                    <span className='text-[10px] text-stone-500'>All caught up</span>
                  )}
                </div>

                <div className='space-y-2 text-xs max-h-96 overflow-y-auto'>
                  {notificationsLoading ? (
                    <p className='text-stone-500 text-center py-4'>Loading...</p>
                  ) : notificationsError ? (
                    <p className='text-red-400 text-center py-4'>
                      Failed to load notifications
                    </p>
                  ) : notifications.length === 0 ? (
                    <p className='text-stone-500 text-center py-4'>
                      No notifications yet
                    </p>
                  ) : (
                    notifications.map((n) => {
                      const isOrder = n.type === "order";
                      const Icon = isOrder ? ShoppingCartIcon : MessageSquareIcon;
                      return (
                        <button
                          key={n._id}
                          onClick={() => {
                            // Navigate right away; the read call runs in the background.
                            if (!n.isRead) readOne(n._id);
                            setActiveTab(isOrder ? "orders" : "inquiries");
                            setShowNotifications(false);
                          }}
                          className={`w-full text-left p-2.5 rounded-xl hover:bg-stone-800 border flex items-start gap-2.5 transition-colors ${
                            n.isRead
                              ? "bg-stone-950/40 border-stone-800"
                              : "bg-stone-950/70 border-orange-500/25"
                          }`}
                        >
                          <Icon
                            className={`w-4 h-4 mt-0.5 shrink-0 ${isOrder ? "text-orange-400" : "text-amber-400"}`}
                          />
                          <div className='flex-1 min-w-0'>
                            <div className='flex items-center justify-between gap-2'>
                              <span
                                className={`truncate ${n.isRead ? "text-stone-400" : "text-stone-100 font-medium"}`}
                              >
                                {n.title}
                              </span>
                              {!n.isRead && (
                                <span className='w-2 h-2 rounded-full bg-orange-500 shrink-0' />
                              )}
                            </div>
                            <p className='text-stone-400 text-[11px] mt-0.5 line-clamp-2'>
                              {n.message}
                            </p>
                            <p className='text-stone-600 text-[10px] mt-1'>
                              {timeAgo(n.createdAt)}
                            </p>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>

                <button
                  onClick={() => {
                    setActiveTab("notifications");
                    setShowNotifications(false);
                  }}
                  className='w-full pt-2 border-t border-stone-800 text-[11px] text-orange-400 hover:text-orange-300 font-medium cursor-pointer'
                >
                  View all notifications
                </button>
              </div>
            )}
          </div>

          {/* Quick Add Buttons */}
          <button
            onClick={onOpenAddCategory}
            className='hidden xl:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-900/90 hover:bg-stone-800 border border-orange-500/30 text-orange-300 hover:text-orange-200 text-xs font-medium transition-colors cursor-pointer'
          >
            <PlusIcon className='w-3.5 h-3.5 text-orange-400' />
            <span>Category</span>
          </button>

          <button
            onClick={onOpenAddProduct}
            className='flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white text-xs font-medium shadow-lg shadow-orange-600/25 transition-all cursor-pointer'
          >
            <PlusIcon className='w-3.5 h-3.5' />
            <span>Add Product</span>
          </button>
        </div>
      </div>
    </header>
  );
}
