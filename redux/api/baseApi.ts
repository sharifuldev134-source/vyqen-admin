import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// export const API_BASE_URL =
//   process.env.NEXT_PUBLIC_API_URL || "https://vyqen-backend.vercel.app/api/v1";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://147.93.98.88:5008/api/v1";

import { TOKEN_KEY } from "../auth";

export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPage: number;
  };
};

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE_URL,
    prepareHeaders: (headers) => {
      if (typeof window !== "undefined") {
        const token = localStorage.getItem(TOKEN_KEY);
        if (token) {
          headers.set(
            "Authorization",
            token.startsWith("Bearer ") ? token : `Bearer ${token}`,
          );
        }
      }
      return headers;
    },
  }),
  tagTypes: [
    "Category",
    "Product",
    "Order",
    "Inquiry",
    "Dashboard",
    "Profile",
    "Setting",
  ],
  endpoints: () => ({}),
});
