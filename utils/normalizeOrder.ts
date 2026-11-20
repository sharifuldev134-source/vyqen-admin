import type { Order } from "../types/admin";

/* eslint-disable @typescript-eslint/no-explicit-any */
// Orders from the API have populated `items[].productId` ({ _id, title, price, images }).
// Flatten them into the shape the UI uses (title / image / price on the item).
export function normalizeOrder(o: any): Order {
  return {
    ...o,
    id: o._id || o.id,
    items: (o.items || []).map((it: any) => {
      const prod =
        it.productId && typeof it.productId === "object" ? it.productId : null;
      return {
        ...it,
        productId: prod ? prod._id : it.productId,
        title: it.title || prod?.title || "Deleted product",
        image: it.image || prod?.images?.[0] || "",
        price: it.price ?? prod?.price ?? 0,
      };
    }),
  };
}
