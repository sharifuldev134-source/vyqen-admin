import { baseApi, ApiResponse } from "./baseApi";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Res<T = any> = ApiResponse<T>;

export type DashboardOverviewData = {
  totalOrderAmount: number;
  deliveredAmount: number;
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

export type TermsItem = {
  _id: string;
  type: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
};

export type AdminNotification = {
  _id: string;
  type: "order" | "inquiry" | string;
  title: string;
  message: string;
  refId?: string;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
};

export type NotificationListData = {
  meta: { page: number; limit: number; total: number; totalPage: number };
  unreadCount: number;
  data: AdminNotification[];
};

export type AdminCreateOrderBody = {
  items: { productId: string; quantity: number }[];
  deliveryDestination: {
    fullName: string;
    contactPhone: string;
    email?: string;
    city: string;
    streetAddress: string;
    orderNotes?: string;
  };
  pricing: {
    deliveryArea: "inside_dhaka" | "outside_dhaka";
    promoCode?: string;
    discount?: number;
  };
  orderStatus?: "pending" | "confirmed" | "processing" | "shipped" | "delivered";
  paymentStatus?: "unpaid" | "paid";
  paymentMethod?: string;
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

    // Full history in the admin's timezone, so "All time", the week / month
    // charts and older dates are complete (the default was only 30 days)
    getDailyOrderStats: b.query<Res<DailyOrderStat[]>, void>({
      query: () => ({
        url: "/order/daily-stats",
        params: {
          startDate: "2020-01-01",
          tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
      }),
      providesTags: ["Dashboard", "Order"],
    }),

    getMyProfile: b.query<
      Res<{
        _id: string;
        role: string;
        name: string;
        email: string;
        verified: boolean;
        image?: string;
        phone?: string;
        address?: string;
        createdAt: string;
      }>,
      void
    >({
      query: () => "/user/get-user-details",
      providesTags: ["Profile"],
    }),

    // PATCH /user/update-profile  multipart: data = JSON {name, phone, address}, image = file
    updateMyProfile: b.mutation<Res, { name?: string; phone?: string; image?: File | null }>({
      query: ({ image, ...fields }) => {
        const body = new FormData();
        body.append("data", JSON.stringify(fields));
        if (image) body.append("image", image);
        return { url: "/user/update-profile", method: "PATCH", body };
      },
      invalidatesTags: ["Profile"],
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
    // Products / dashboard counts change when a category goes away
    deleteCategory: b.mutation<Res, string>({
      ...category.remove,
      invalidatesTags: ["Category", "Product", "Dashboard"],
    }),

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
    // Admin places an order for a customer. Server checks stock and prices.
    createOrder: b.mutation<Res<any>, AdminCreateOrderBody>({
      query: (body) => ({ url: "/order/admin-create", method: "POST", body }),
      invalidatesTags: ["Order", "Dashboard", "Product"],
    }),

    // Contact inquiries
    getInquiries: b.query<Res<any[]>, Record<string, any> | void>({ ...inquiry.list } as any),
    getInquiry: b.query<Res<any>, string>({
      query: (id) => `/contactus/get-single/${id}`,
      providesTags: ["Inquiry"],
    }),
    updateInquiry: b.mutation<Res, { id: string; body: any }>(inquiry.update),
    deleteInquiry: b.mutation<Res, string>({
      ...inquiry.remove,
      invalidatesTags: ["Inquiry", "Dashboard"],
    }),

    // Notifications
    getNotifications: b.query<
      Res<NotificationListData>,
      { page?: number; limit?: number } | void
    >({
      query: (params) => ({ url: "/notification/get-all", params: params ?? undefined }),
      providesTags: ["Notification"],
    }),
    // PATCH /notification/read/:id  marks one notification as read
    readNotification: b.mutation<Res, string>({
      query: (id) => ({ url: `/notification/read/${id}`, method: "PATCH" }),
      invalidatesTags: ["Notification"],
    }),
    // DELETE /notification/delete/:id
    deleteNotification: b.mutation<Res, string>({
      query: (id) => ({ url: `/notification/delete/${id}`, method: "DELETE" }),
      invalidatesTags: ["Notification"],
    }),
    // PATCH /notification/read-all  marks every notification as read
    readAllNotifications: b.mutation<Res, void>({
      query: () => ({ url: "/notification/read-all", method: "PATCH" }),
      invalidatesTags: ["Notification"],
    }),

    // Settings
    getSettings: b.query<Res<TermsItem[]>, string>({
      query: (type) => `/setting/${type}`,
      providesTags: ["Setting"],
    }),
    createSetting: b.mutation<
      Res,
      { type: string; title: string; content: string }
    >({
      query: (body) => ({ url: "/setting/upsert", method: "POST", body }),
      invalidatesTags: ["Setting"],
    }),
    updateSetting: b.mutation<
      Res,
      { id: string; body: { type: string; title: string; content: string } }
    >({
      query: ({ id, body }) => ({ url: `/setting/update/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Setting"],
    }),
  }),
});

export const {
  useLoginMutation,
  useGetDashboardOverviewQuery,
  useGetMyProfileQuery,
  useUpdateMyProfileMutation,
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
  useCreateOrderMutation,
  useGetInquiriesQuery,
  useGetInquiryQuery,
  useUpdateInquiryMutation,
  useDeleteInquiryMutation,
  useGetNotificationsQuery,
  useReadAllNotificationsMutation,
  useReadNotificationMutation,
  useDeleteNotificationMutation,
  useGetSettingsQuery,
  useCreateSettingMutation,
  useUpdateSettingMutation,
} = adminApi;
