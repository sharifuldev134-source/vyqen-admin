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
} from "./Icons";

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
    stats,
    setActiveTab,
  } = useAdmin();

  const [showNotifications, setShowNotifications] = useState(false);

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
      case "settings":
        return {
          title: "System & Backend Config",
          subtitle: "MongoDB connection, API endpoints, and admin management",
        };
    }
  };

  const { title, subtitle } = getTabTitle();
  const unreadTotal = stats.pendingOrders + stats.newInquiries;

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
              <MessageSquareIcon className='w-4 h-4 text-amber-400' />
              {unreadTotal > 0 && (
                <span className='absolute -top-1 -right-1 w-4 h-4 rounded-full bg-orange-600 text-white text-[10px] font-bold flex items-center justify-center animate-pulse'>
                  {unreadTotal}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className='absolute right-0 mt-2 w-80 bg-stone-900 border border-orange-500/30 rounded-2xl shadow-2xl p-4 z-50 space-y-3'>
                <div className='flex items-center justify-between pb-2 border-b border-stone-800'>
                  <h4 className='text-xs font-semibold text-stone-200'>
                    Live Atelier Alerts
                  </h4>
                  <span className='text-[10px] text-orange-400'>
                    {unreadTotal} pending items
                  </span>
                </div>

                <div className='space-y-2 text-xs'>
                  <button
                    onClick={() => {
                      setActiveTab("orders");
                      setShowNotifications(false);
                    }}
                    className='w-full text-left p-2.5 rounded-xl bg-stone-950/70 hover:bg-stone-800 border border-orange-500/10 flex items-center justify-between transition-colors'
                  >
                    <div className='flex items-center gap-2'>
                      <ShoppingCartIcon className='w-4 h-4 text-orange-400' />
                      <span className='text-stone-300'>Pending Orders</span>
                    </div>
                    <span className='px-2 py-0.5 rounded-full bg-orange-500 text-stone-950 font-bold text-[10px]'>
                      {stats.pendingOrders}
                    </span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveTab("inquiries");
                      setShowNotifications(false);
                    }}
                    className='w-full text-left p-2.5 rounded-xl bg-stone-950/70 hover:bg-stone-800 border border-orange-500/10 flex items-center justify-between transition-colors'
                  >
                    <div className='flex items-center gap-2'>
                      <MessageSquareIcon className='w-4 h-4 text-amber-400' />
                      <span className='text-stone-300'>
                        New Contact Inquiries
                      </span>
                    </div>
                    <span className='px-2 py-0.5 rounded-full bg-amber-400 text-stone-950 font-bold text-[10px]'>
                      {stats.newInquiries}
                    </span>
                  </button>
                </div>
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
