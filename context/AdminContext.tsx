"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useAppDispatch } from "../redux/hooks";
import { adminApi, useGetOrdersQuery, useUpdateOrderMutation } from "../redux/api/adminApi";
import { normalizeOrder } from "../utils/normalizeOrder";
import {
  Category,
  Product,
  Order,
  ContactInquiry,
  DashboardStats,
  OrderStatus,
  PaymentStatus,
  InquiryStatus,
} from "../types/admin";
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_INQUIRIES,
} from "../data/initialData";
import { checkBackendHealth, BackendApi } from "../services/api";

type ActiveTab =
  | "dashboard"
  | "categories"
  | "products"
  | "orders"
  | "inquiries"
  | "notifications"
  | "settings";

const ACTIVE_TAB_KEY = "vyqen_active_tab";
const VALID_TABS: ActiveTab[] = [
  "dashboard",
  "categories",
  "products",
  "orders",
  "inquiries",
  "notifications",
  "settings",
];

interface ToastState {
  message: string;
  type: "success" | "error" | "info";
}

interface AdminContextType {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;

  categories: Category[];
  products: Product[];
  orders: Order[];
  inquiries: ContactInquiry[];
  stats: DashboardStats;

  // Category Actions
  addCategory: (category: Omit<Category, "_id" | "id" | "createdAt">) => void;
  updateCategory: (id: string, category: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  toggleCategoryActive: (id: string) => void;

  // Product Actions
  addProduct: (product: Omit<Product, "_id" | "id" | "createdAt">) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  toggleProductStock: (id: string) => void;

  // Order Actions
  updateOrderStatus: (id: string, status: OrderStatus) => void;
  updatePaymentStatus: (id: string, status: PaymentStatus) => void;
  deleteOrder: (id: string) => void;

  // Inquiry Actions
  updateInquiryStatus: (id: string, status: InquiryStatus) => void;
  updateInquiryNotes: (id: string, notes: string) => void;
  deleteInquiry: (id: string) => void;

  // Toast
  toast: ToastState | null;
  showToast: (message: string, type?: "success" | "error" | "info") => void;

  // Backend Sync
  isBackendConnected: boolean;
  isSyncing: boolean;
  refreshBackend: () => Promise<void>;
  resetToInitialData: () => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [activeTab, setActiveTabState] = useState<ActiveTab>(() => {
    try {
      const saved = localStorage.getItem(ACTIVE_TAB_KEY);
      if (saved && VALID_TABS.includes(saved as ActiveTab)) {
        return saved as ActiveTab;
      }
    } catch {}
    return "dashboard";
  });
  const setActiveTab = (tab: ActiveTab) => {
    setActiveTabState(tab);
    try {
      localStorage.setItem(ACTIVE_TAB_KEY, tab);
    } catch {}
  };
  const dispatch = useAppDispatch();
  const [searchTerm, setSearchTerm] = useState("");
  const [isBackendConnected, setIsBackendConnected] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  // States
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>([]);

  // Orders come straight from GET /order/get-all (independent of the health check)
  const { data: ordersRes } = useGetOrdersQuery({ limit: 1000 });
  const [updateOrderApi] = useUpdateOrderMutation();
  useEffect(() => {
    if (ordersRes?.success && Array.isArray(ordersRes.data)) {
      setOrders(ordersRes.data.map(normalizeOrder));
    }
  }, [ordersRes]);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>(INITIAL_INQUIRIES);

  // Toast timer helper
  const showToast = (
    message: string,
    type: "success" | "error" | "info" = "success"
  ) => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  // Load from LocalStorage on mount
  useEffect(() => {
    try {
      const storedCats = localStorage.getItem("vyqen_categories");
      if (storedCats) setCategories(JSON.parse(storedCats));

      const storedProds = localStorage.getItem("vyqen_products");
      if (storedProds) setProducts(JSON.parse(storedProds));

      const storedInqs = localStorage.getItem("vyqen_inquiries");
      if (storedInqs) setInquiries(JSON.parse(storedInqs));
    } catch (e) {
      console.warn("Could not load from localStorage:", e);
    }

    // Check backend health
    checkBackendHealth().then((connected) => {
      setIsBackendConnected(connected);
      if (connected) {
        refreshBackend();
      }
    });
  }, []);

  // Save to LocalStorage whenever state changes
  useEffect(() => {
    try {
      localStorage.setItem("vyqen_categories", JSON.stringify(categories));
    } catch {}
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem("vyqen_products", JSON.stringify(products));
    } catch {}
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem("vyqen_inquiries", JSON.stringify(inquiries));
    } catch {}
  }, [inquiries]);

  // Compute live statistics
  const stats: DashboardStats = {
    totalRevenue: orders
      .filter((o) => o.orderStatus !== "cancelled")
      .reduce((sum, o) => sum + (o.pricing?.totalAmount || 0), 0),
    totalOrders: orders.length,
    pendingOrders: orders.filter((o) => o.orderStatus === "pending").length,
    deliveredOrders: orders.filter((o) => o.orderStatus === "delivered").length,
    totalProducts: products.length,
    outOfStockProducts: products.filter((p) => !p.inStock).length,
    totalCategories: categories.length,
    totalInquiries: inquiries.length,
    newInquiries: inquiries.filter((i) => i.status === "new").length,
    insideDhakaOrders: orders.filter(
      (o) => o.pricing?.deliveryArea === "inside_dhaka"
    ).length,
    outsideDhakaOrders: orders.filter(
      (o) => o.pricing?.deliveryArea === "outside_dhaka"
    ).length,
  };

  // Refresh backend
  const refreshBackend = async () => {
    setIsSyncing(true);
    try {
      const isOnline = await checkBackendHealth();
      setIsBackendConnected(isOnline);
      if (isOnline) {
        const [catsRes, prodsRes, ordsRes, inqRes] = await Promise.all([
          BackendApi.getCategories(),
          BackendApi.getProducts(),
          BackendApi.getOrders(),
          BackendApi.getInquiries(),
        ]);

        if (catsRes?.success && Array.isArray(catsRes.data) && catsRes.data.length > 0) {
          setCategories(
            catsRes.data.map((c: any) => ({
              ...c,
              id: c._id || c.id,
              isActive: c.isActive ?? true,
            }))
          );
        }
        if (prodsRes?.success && Array.isArray(prodsRes.data) && prodsRes.data.length > 0) {
          setProducts(
            prodsRes.data.map((p: any) => ({
              ...p,
              id: p._id || p.id,
              category:
                typeof p.category === "object" && p.category
                  ? p.category.name
                  : p.category,
              categoryId:
                typeof p.category === "object" && p.category
                  ? p.category._id
                  : p.categoryId,
              title: p.title || p.name,
              name: p.title || p.name,
              image: p.images?.[0] || p.image,
            }))
          );
        }
        if (ordsRes?.success && Array.isArray(ordsRes.data) && ordsRes.data.length > 0) {
          setOrders(
            ordsRes.data.map(normalizeOrder)
          );
        }
        if (inqRes?.success && Array.isArray(inqRes.data) && inqRes.data.length > 0) {
          setInquiries(
            inqRes.data.map((i: any) => ({
              ...i,
              id: i._id || i.id,
            }))
          );
        }
        showToast("Synchronized with Vyqen Backend", "success");
      }
    } catch {
      // Backend not running; fallback gracefully
    } finally {
      setIsSyncing(false);
    }
  };

  // Reset to initial data
  const resetToInitialData = () => {
    setCategories(INITIAL_CATEGORIES);
    setProducts(INITIAL_PRODUCTS);
    setOrders([]);
    setInquiries(INITIAL_INQUIRIES);
    localStorage.removeItem("vyqen_categories");
    localStorage.removeItem("vyqen_products");
    localStorage.removeItem("vyqen_orders");
    localStorage.removeItem("vyqen_inquiries");
    showToast("Dashboard reset to initial atelier seed data", "info");
  };

  // CATEGORY OPERATIONS
  const addCategory = (categoryData: Omit<Category, "_id" | "id" | "createdAt">) => {
    const newId = `cat_${Date.now()}`;
    const newCategory: Category = {
      ...categoryData,
      _id: newId,
      id: newId,
      createdAt: new Date().toISOString(),
    };
    setCategories((prev) => [newCategory, ...prev]);
    showToast(`Category "${newCategory.name}" added successfully`);

    if (isBackendConnected) {
      BackendApi.createCategory(newCategory);
    }
  };

  const updateCategory = (id: string, updatedFields: Partial<Category>) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === id || c._id === id ? { ...c, ...updatedFields } : c))
    );
    showToast("Category updated successfully");

    if (isBackendConnected) {
      BackendApi.updateCategory(id, updatedFields);
    }
  };

  const deleteCategory = (id: string) => {
    const target = categories.find((c) => c.id === id || c._id === id);
    setCategories((prev) => prev.filter((c) => c.id !== id && c._id !== id));
    showToast(`Category "${target?.name || id}" deleted`, "info");

    if (isBackendConnected) {
      BackendApi.deleteCategory(id);
    }
  };

  const toggleCategoryActive = (id: string) => {
    setCategories((prev) =>
      prev.map((c) => {
        if (c.id === id || c._id === id) {
          const newState = !c.isActive;
          showToast(`Category "${c.name}" ${newState ? "Activated" : "Hidden"}`);
          if (isBackendConnected) {
            BackendApi.updateCategory(id, { isActive: newState });
          }
          return { ...c, isActive: newState };
        }
        return c;
      })
    );
  };

  // PRODUCT OPERATIONS
  const addProduct = (productData: Omit<Product, "_id" | "id" | "createdAt">) => {
    const newId = `prod_${Date.now()}`;
    const newProduct: Product = {
      ...productData,
      _id: newId,
      id: newId,
      createdAt: new Date().toISOString(),
    };
    setProducts((prev) => [newProduct, ...prev]);

    // Update designCount on matching category
    setCategories((prev) =>
      prev.map((c) =>
        c.name === productData.category || c.id === productData.categoryId
          ? { ...c, designCount: (c.designCount || 0) + 1 }
          : c
      )
    );

    showToast(`Product "${newProduct.title}" created successfully`);
    if (isBackendConnected) {
      BackendApi.createProduct(newProduct);
    }
  };

  const updateProduct = (id: string, updatedFields: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id || p._id === id ? { ...p, ...updatedFields } : p))
    );
    showToast("Product updated successfully");

    if (isBackendConnected) {
      BackendApi.updateProduct(id, updatedFields);
    }
  };

  const deleteProduct = (id: string) => {
    const target = products.find((p) => p.id === id || p._id === id);
    setProducts((prev) => prev.filter((p) => p.id !== id && p._id !== id));

    if (target?.category) {
      setCategories((prev) =>
        prev.map((c) =>
          c.name === target.category
            ? { ...c, designCount: Math.max(0, (c.designCount || 1) - 1) }
            : c
        )
      );
    }

    showToast(`Product "${target?.title || id}" deleted`, "info");
    if (isBackendConnected) {
      BackendApi.deleteProduct(id);
    }
  };

  const toggleProductStock = (id: string) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === id || p._id === id) {
          const newStock = !p.inStock;
          const statusText = newStock
            ? "In Stock (Ready to dispatch)"
            : "Out of Stock (Crafting in atelier)";
          showToast(
            `"${p.title}" is now ${newStock ? "In Stock" : "Out of Stock"}`
          );
          if (isBackendConnected) {
            BackendApi.updateProduct(id, {
              inStock: newStock,
              stockStatusText: statusText,
            });
          }
          return {
            ...p,
            inStock: newStock,
            stockStatusText: statusText,
          };
        }
        return p;
      })
    );
  };

  // ORDER OPERATIONS
  // Refresh RTK-cached order data (daily stats chart, dashboard, order detail)
  const refreshOrderStats = () => {
    dispatch(adminApi.util.invalidateTags(["Order", "Dashboard"]));
  };

  const refreshInquiries = () => {
    dispatch(adminApi.util.invalidateTags(["Inquiry"]));
  };

  // PATCH /order/update-status/:id  body: { orderStatus?, paymentStatus? }
  const patchOrder = async (
    id: string,
    body: { orderStatus?: OrderStatus; paymentStatus?: PaymentStatus },
    successMsg: string
  ) => {
    const target = orders.find((o) => o.id === id || o._id === id);
    if (!target) return;
    const previous = orders;
    // optimistic update
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id || o._id === id
          ? { ...o, ...body, updatedAt: new Date().toISOString() }
          : o
      )
    );
    try {
      await updateOrderApi({ id: target._id || id, body }).unwrap();
      showToast(successMsg);
      refreshOrderStats();
    } catch {
      setOrders(previous);
      showToast(`Failed to update order #${target.orderNumber}`, "error");
    }
  };

  const updateOrderStatus = (id: string, status: OrderStatus) => {
    const o = orders.find((x) => x.id === id || x._id === id);
    patchOrder(
      id,
      { orderStatus: status },
      `Order #${o?.orderNumber} status changed to "${status}"`
    );
  };

  const updatePaymentStatus = (id: string, paymentStatus: PaymentStatus) => {
    const o = orders.find((x) => x.id === id || x._id === id);
    patchOrder(
      id,
      { paymentStatus },
      `Order #${o?.orderNumber} payment marked as "${paymentStatus}"`
    );
  };

  const deleteOrder = (id: string) => {
    const target = orders.find((o) => o.id === id || o._id === id);
    setOrders((prev) => prev.filter((o) => o.id !== id && o._id !== id));
    showToast(`Order #${target?.orderNumber || id} deleted`, "info");

    if (isBackendConnected) {
      BackendApi.deleteOrder(id).then(refreshOrderStats);
    }
  };

  // INQUIRY OPERATIONS ("Get In Touch")
  const updateInquiryStatus = (id: string, status: InquiryStatus) => {
    setInquiries((prev) =>
      prev.map((i) => {
        if (i.id === id || i._id === id) {
          showToast(`Inquiry from "${i.name}" marked as "${status}"`);
          if (isBackendConnected) {
            BackendApi.updateInquiry(id, { status }).then(refreshInquiries);
          }
          return { ...i, status, updatedAt: new Date().toISOString() };
        }
        return i;
      })
    );
  };

  const updateInquiryNotes = (id: string, adminNotes: string) => {
    setInquiries((prev) =>
      prev.map((i) => {
        if (i.id === id || i._id === id) {
          showToast("Admin notes saved");
          if (isBackendConnected) {
            BackendApi.updateInquiry(id, { adminNotes }).then(refreshInquiries);
          }
          return { ...i, adminNotes, updatedAt: new Date().toISOString() };
        }
        return i;
      })
    );
  };

  const deleteInquiry = (id: string) => {
    const target = inquiries.find((i) => i.id === id || i._id === id);
    setInquiries((prev) => prev.filter((i) => i.id !== id && i._id !== id));
    showToast(`Inquiry from "${target?.name || id}" removed`, "info");

    if (isBackendConnected) {
      BackendApi.deleteInquiry(id).then(refreshInquiries);
    }
  };

  return (
    <AdminContext.Provider
      value={{
        activeTab,
        setActiveTab,
        searchTerm,
        setSearchTerm,
        categories,
        products,
        orders,
        inquiries,
        stats,
        addCategory,
        updateCategory,
        deleteCategory,
        toggleCategoryActive,
        addProduct,
        updateProduct,
        deleteProduct,
        toggleProductStock,
        updateOrderStatus,
        updatePaymentStatus,
        deleteOrder,
        updateInquiryStatus,
        updateInquiryNotes,
        deleteInquiry,
        toast,
        showToast,
        isBackendConnected,
        isSyncing,
        refreshBackend,
        resetToInitialData,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error("useAdmin must be used within an AdminProvider");
  }
  return context;
}
