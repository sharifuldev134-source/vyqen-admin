import { API_BASE_URL as DEFAULT_API_BASE_URL } from "../redux/api/baseApi";

// Same backend as RTK Query (NEXT_PUBLIC_API_URL, else the Vercel backend).
// Falling back to localhost here made every write silently skip the backend
// once the admin was deployed, because the health check below failed.
export const API_BASE_URL =
  typeof window !== "undefined" && localStorage.getItem("vyqen_api_url")
    ? localStorage.getItem("vyqen_api_url")!
    : DEFAULT_API_BASE_URL;

export async function checkBackendHealth(baseUrl = API_BASE_URL): Promise<boolean> {
  try {
    const res = await fetch(`${baseUrl.replace(/\/api\/v1\/?$/, "")}/`, {
      method: "GET",
      // Vercel cold start + MongoDB connect can take several seconds
      signal: AbortSignal.timeout(15000),
    });
    return res.ok || res.status === 200;
  } catch {
    return false;
  }
}

// Helper fetch with JSON handling
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ success: boolean; data?: T; message?: string }> {
  try {
    const token = typeof window !== "undefined" ? localStorage.getItem("vyqen_admin_token") : null;
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers["Authorization"] = token.startsWith("Bearer ") ? token : `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await res.json();
    return data;
  } catch (err: any) {
    return {
      success: false,
      message: err.message || "Network error communicating with backend",
    };
  }
}

export const BackendApi = {
  // Categories
  async getCategories() {
    return apiRequest<any[]>("/category/get-all");
  },
  async createCategory(payload: any) {
    return apiRequest<any>("/category/create", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async updateCategory(id: string, payload: any) {
    return apiRequest<any>(`/category/update/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },
  async deleteCategory(id: string) {
    return apiRequest<any>(`/category/delete/${id}`, {
      method: "DELETE",
    });
  },

  // Products
  async getProducts() {
    return apiRequest<any[]>("/product/get-all");
  },
  async createProduct(payload: any) {
    return apiRequest<any>("/product/create", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async updateProduct(id: string, payload: any) {
    return apiRequest<any>(`/product/update/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },
  async deleteProduct(id: string) {
    return apiRequest<any>(`/product/delete/${id}`, {
      method: "DELETE",
    });
  },

  // Orders
  async getOrders() {
    return apiRequest<any[]>("/order/get-all?limit=1000");
  },
  async updateOrder(id: string, payload: any) {
    return apiRequest<any>(`/order/update-status/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },
  async deleteOrder(id: string) {
    return apiRequest<any>(`/order/delete/${id}`, {
      method: "DELETE",
    });
  },

  // Contact Us / Inquiries
  async getInquiries() {
    return apiRequest<any[]>("/contactus/get-all");
  },
  async updateInquiry(id: string, payload: any) {
    return apiRequest<any>(`/contactus/update/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },
  async deleteInquiry(id: string) {
    return apiRequest<any>(`/contactus/delete/${id}`, {
      method: "DELETE",
    });
  },
};
