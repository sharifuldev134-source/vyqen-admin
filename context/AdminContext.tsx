"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useAppDispatch } from "../redux/hooks";
import {
  adminApi,
  useDeleteCategoryMutation,
  useDeleteInquiryMutation,
  useDeleteOrderMutation,
  useDeleteProductMutation,
  useGetInquiriesQuery,
  useGetOrdersQuery,
  useUpdateInquiryMutation,
  useUpdateOrderMutation,
} from "../redux/api/adminApi";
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

// Server error message if there is one, else a fallback
const apiError = (err: unknown, fallback: string) =>
  (err as { data?: { message?: string } })?.data?.message || fallback;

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
  const [deleteOrderApi] = useDeleteOrderMutation();
  useEffect(() => {
    if (ordersRes?.success && Array.isArray(ordersRes.data)) {
      setOrders(ordersRes.data.map(normalizeOrder));
    }
  }, [ordersRes]);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>(INITIAL_INQUIRIES);

  // Inquiries come straight from the API too (an empty list is a real answer,
  // not a reason to keep showing old / seed data)
  const { data: inquiriesRes } = useGetInquiriesQuery();
  useEffect(() => {
    if (inquiriesRes?.success && Array.isArray(inquiriesRes.data)) {
      setInquiries(
        (inquiriesRes.data as ContactInquiry[]).map((i) => ({ ...i, id: i._id || i.id }))
      );
    }
  }, [inquiriesRes]);

  // Deletes go through RTK Query so every list using that data refreshes
  // right away (before, they used a plain fetch and the list stayed stale)
  const [deleteCategoryApi] = useDeleteCategoryMutation();
  const [deleteProductApi] = useDeleteProductMutation();
  const [deleteInquiryApi] = useDeleteInquiryMutation();
  const [updateInquiryApi] = useUpdateInquiryMutation();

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

  const deleteCategory = async (id: string) => {
    const target = categories.find((c) => c.id === id || c._id === id);
    const previous = categories;
    setCategories((prev) => prev.filter((c) => c.id !== id && c._id !== id));
    try {
      await deleteCategoryApi(id).unwrap();
      showToast(`Category "${target?.name || "Category"}" deleted`, "info");
    } catch (err) {
      setCategories(previous);
      showToast(apiError(err, `Failed to delete category "${target?.name || id}"`), "error");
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

  const deleteProduct = async (id: string) => {
    const target = products.find((p) => p.id === id || p._id === id);
    const previousProducts = products;
    const previousCategories = categories;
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

    try {
      await deleteProductApi(id).unwrap();
      showToast(`Product "${target?.title || "Product"}" deleted`, "info");
    } catch (err) {
      setProducts(previousProducts);
      setCategories(previousCategories);
      showToast(apiError(err, `Failed to delete product "${target?.title || id}"`), "error");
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
  // Product too: cancelling / deleting an order changes product stock
  const refreshOrderStats = () => {
    dispatch(adminApi.util.invalidateTags(["Order", "Dashboard", "Product"]));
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

  // Before: the row vanished even when the API call failed (or was skipped
  // when the health check was down), then came back on the next refresh.
  const deleteOrder = async (id: string) => {
    const target = orders.find((o) => o.id === id || o._id === id);
    const previous = orders;
    setOrders((prev) => prev.filter((o) => o.id !== id && o._id !== id));
    try {
      await deleteOrderApi(target?._id || id).unwrap();
      showToast(`Order #${target?.orderNumber || id} deleted`, "info");
      refreshOrderStats();
    } catch {
      setOrders(previous);
      showToast(`Failed to delete order #${target?.orderNumber || id}`, "error");
    }
  };

  // INQUIRY OPERATIONS ("Get In Touch")
  // Optimistic update, rolled back if the server refuses
  const patchInquiry = async (
    id: string,
    body: Partial<Pick<ContactInquiry, "status" | "adminNotes">>,
    successMsg: string
  ) => {
    const previous = inquiries;
    setInquiries((prev) =>
      prev.map((i) =>
        i.id === id || i._id === id ? { ...i, ...body, updatedAt: new Date().toISOString() } : i
      )
    );
    try {
      await updateInquiryApi({ id, body }).unwrap();
      showToast(successMsg);
    } catch (err) {
      setInquiries(previous);
      showToast(apiError(err, "Failed to update inquiry"), "error");
    }
  };

  const updateInquiryStatus = (id: string, status: InquiryStatus) => {
    const i = inquiries.find((x) => x.id === id || x._id === id);
    patchInquiry(id, { status }, `Inquiry from "${i?.name ?? ""}" marked as "${status}"`);
  };

  const updateInquiryNotes = (id: string, adminNotes: string) => {
    patchInquiry(id, { adminNotes }, "Admin notes saved");
  };

  const deleteInquiry = async (id: string) => {
    const target = inquiries.find((i) => i.id === id || i._id === id);
    const previous = inquiries;
    setInquiries((prev) => prev.filter((i) => i.id !== id && i._id !== id));
    try {
      await deleteInquiryApi(id).unwrap();
      showToast(`Inquiry from "${target?.name || "customer"}" removed`, "info");
    } catch (err) {
      setInquiries(previous);
      showToast(apiError(err, `Failed to delete inquiry from "${target?.name || id}"`), "error");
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
