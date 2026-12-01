"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getAccessToken } from "../redux/auth";
import { AdminProvider, useAdmin } from "../context/AdminContext";
import { Sidebar } from "../components/Sidebar";
import { Header } from "../components/Header";
import { Toast } from "../components/Toast";
import { DashboardOverview } from "../components/DashboardOverview";
import { CategoryManager } from "../components/CategoryManager";
import { ProductManager } from "../components/ProductManager";
import { OrderManager } from "../components/OrderManager";
import { InquiryManager } from "../components/InquiryManager";
import { NotificationManager } from "../components/NotificationManager";
import { SettingsView } from "../components/SettingsView";

function AdminDashboardContent() {
  const { activeTab } = useAdmin();

  // Global Modal & Drawer triggers
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#140a04] text-stone-100 flex">
      {/* 1. Sidebar Navigation */}
      <Sidebar
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />

      {/* 2. Main Workspace Content Area */}
      <div className="flex-1 lg:pl-72 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <Header
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onOpenAddProduct={() => setIsAddProductOpen(true)}
          onOpenAddCategory={() => setIsAddCategoryOpen(true)}
        />

        {/* Dynamic View Canvas */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {activeTab === "dashboard" && (
            <DashboardOverview
              onOpenAddProduct={() => setIsAddProductOpen(true)}
              onOpenAddCategory={() => setIsAddCategoryOpen(true)}
            />
          )}

          {activeTab === "categories" && (
            <CategoryManager
              isAddModalOpen={isAddCategoryOpen}
              setIsAddModalOpen={setIsAddCategoryOpen}
            />
          )}

          {activeTab === "products" && (
            <ProductManager
              isAddModalOpen={isAddProductOpen}
              setIsAddModalOpen={setIsAddProductOpen}
            />
          )}

          {activeTab === "orders" && <OrderManager />}

          {activeTab === "inquiries" && <InquiryManager />}

          {activeTab === "notifications" && <NotificationManager />}

          {activeTab === "settings" && <SettingsView />}
        </main>
      </div>

      {/* Toast Notification Container */}
      <Toast />
    </div>
  );
}

export default function AdminPage() {
  const router = useRouter();
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    if (getAccessToken()) setAuthed(true);
    else router.replace("/login");
  }, [router]);

  if (!authed) return null;

  return (
    <AdminProvider>
      <AdminDashboardContent />
    </AdminProvider>
  );
}
