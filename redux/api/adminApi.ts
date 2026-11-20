import { baseApi, ApiResponse } from "./baseApi";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Res<T = any> = ApiResponse<T>;

export type DashboardOverviewData = {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  orderStatusCount: Record<
    "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled",
    number
  >;
};

export type DailyOrderStat = {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  date: string;
};

const crud = (path: string, tag: "Category" | "Product" | "Order" | "Inquiry") => ({
  list: { query: (params?: Record<string, any>) => ({ url: `/${path}/get-all`, params }), providesTags: [tag] },
  update: {
    query: ({ id, body }: { id: string; body: any }) => ({
      url: `/${path}/update/${id}`,
      method: "PATCH",
      body,
    }),
    invalidatesTags: [tag],
  },
  remove: {
    query: (id: string) => ({ url: `/${path}/delete/${id}`, method: "DELETE" }),
    invalidatesTags: [tag],
  },
});

const category = crud("category", "Category");
const product = crud("product", "Product");
const order = crud("order", "Order");
order.update.invalidatesTags = ["Order", "Dashboard"] as any;
order.remove.invalidatesTags = ["Order", "Dashboard"] as any;
const inquiry = crud("contactus", "Inquiry");

export const adminApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    // Auth
    login: b.mutation<
      Res<{ accessToken: string; refreshToken: string; user: any }>,
      { email: string; password: string }
    >({
      query: (body) => ({ url: "/auth/login", method: "POST", body }),
    }),

    // Dashboard
    getDashboardOverview: b.query<Res<DashboardOverviewData>, void>({
      query: () => "/dashboard/overview",
      providesTags: ["Dashboard", "Order", "Product"],
    }),

    getDailyOrderStats: b.query<Res<DailyOrderStat[]>, void>({
      query: () => "/order/daily-stats",
      providesTags: ["Dashboard", "Order"],
    }),

    // Categories
    getCategories: b.query<Res<any[]>, Record<string, any> | void>({ ...category.list } as any),
    getCategory: b.query<Res<any>, string>({
      query: (id) => `/category/get-single/${id}`,
      providesTags: ["Category"],
    }),
    createCategory: b.mutation<Res, any>({
      query: (body) => ({ url: "/category/create", method: "POST", body }),
      invalidatesTags: ["Category"],
    }),
    updateCategory: b.mutation<Res, { id: string; body: any }>(category.update),
    deleteCategory: b.mutation<Res, string>(category.remove),

    // Products (category change affects designCount)
    getProducts: b.query<Res<any[]>, Record<string, any> | void>({ ...product.list } as any),
    getProduct: b.query<Res<any>, string>({
      query: (id) => `/product/get-single/${id}`,
      providesTags: ["Product"],
    }),
    createProduct: b.mutation<Res, any>({
      query: (body) => ({ url: "/product/create", method: "POST", body }),
      invalidatesTags: ["Product", "Category", "Dashboard"],
    }),
    updateProductStatus: b.mutation<
      Res,
      { id: string; body: { badge?: string; inStock?: boolean } }
    >({
      query: ({ id, body }) => ({
        url: `/product/update-status/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Product", "Dashboard"],
    }),
    updateProduct: b.mutation<Res, { id: string; body: any }>({
      ...product.update,
      invalidatesTags: ["Product", "Category", "Dashboard"],
    }),
    deleteProduct: b.mutation<Res, string>({
      ...product.remove,
      invalidatesTags: ["Product", "Category", "Dashboard"],
    }),

    // Orders
    getOrders: b.query<Res<any[]>, Record<string, any> | void>({ ...order.list } as any),
    getOrder: b.query<Res<any>, string>({
      query: (id) => `/order/get-single/${id}`,
      providesTags: ["Order"],
    }),
    // PATCH /order/update-status/:id  body: { orderStatus?, paymentStatus? }
    updateOrder: b.mutation<
      Res,
      { id: string; body: { orderStatus?: string; paymentStatus?: string } }
    >({
      query: ({ id, body }) => ({
        url: `/order/update-status/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Order", "Dashboard"],
    }),
    deleteOrder: b.mutation<Res, string>(order.remove),

    // Contact inquiries
    getInquiries: b.query<Res<any[]>, Record<string, any> | void>({ ...inquiry.list } as any),
    updateInquiry: b.mutation<Res, { id: string; body: any }>(inquiry.update),
    deleteInquiry: b.mutation<Res, string>(inquiry.remove),
  }),
});

export const {
  useLoginMutation,
  useGetDashboardOverviewQuery,
  useGetDailyOrderStatsQuery,
  useGetCategoriesQuery,
  useGetCategoryQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useGetProductsQuery,
  useGetProductQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useUpdateProductStatusMutation,
  useDeleteProductMutation,
  useGetOrdersQuery,
  useGetOrderQuery,
  useUpdateOrderMutation,
  useDeleteOrderMutation,
  useGetInquiriesQuery,
  useUpdateInquiryMutation,
  useDeleteInquiryMutation,
} = adminApi;
