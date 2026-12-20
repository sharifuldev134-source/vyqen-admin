"use client";

import React, { useMemo, useState } from "react";
import { useAdmin } from "../context/AdminContext";
import {
  AdminCreateOrderBody,
  useCreateOrderMutation,
  useGetProductsQuery,
} from "../redux/api/adminApi";
import { PlusIcon, SearchIcon, TrashIcon, XIcon } from "./Icons";

// Keep in sync with the backend (order.constant.ts)
const DELIVERY_CHARGES = { inside_dhaka: 70, outside_dhaka: 120 } as const;
const BD_PHONE = /^(?:\+?88)?01[3-9]\d{8}$/;

type ApiProduct = {
  _id: string;
  title: string;
  price: number;
  images?: string[];
  inStock?: boolean;
  stockQuantity?: number;
};

type Line = { productId: string; quantity: number };

const inputCls =
  "w-full bg-stone-950/70 border border-stone-800 rounded-xl px-3 py-2 text-xs text-stone-100 placeholder-stone-500 focus:outline-none focus:border-orange-500";
const labelCls = "text-[11px] text-stone-400 block mb-1";

export function CreateOrderModal({ onClose }: { onClose: () => void }) {
  const { showToast } = useAdmin();
  const { data: productsRes, isLoading: productsLoading } = useGetProductsQuery({ limit: 1000 });
  const [createOrder, { isLoading: saving }] = useCreateOrderMutation();

  const products = useMemo<ApiProduct[]>(
    () => ((productsRes?.data ?? []) as ApiProduct[]).filter((p) => p && p._id),
    [productsRes]
  );
  const productById = useMemo(() => new Map(products.map((p) => [p._id, p])), [products]);

  const [lines, setLines] = useState<Line[]>([]);
  const [productSearch, setProductSearch] = useState("");
  const [customer, setCustomer] = useState({
    fullName: "",
    contactPhone: "",
    email: "",
    city: "",
    streetAddress: "",
    orderNotes: "",
  });
  const [deliveryArea, setDeliveryArea] = useState<"inside_dhaka" | "outside_dhaka">("inside_dhaka");
  const [discount, setDiscount] = useState("");
  const [orderStatus, setOrderStatus] = useState<NonNullable<AdminCreateOrderBody["orderStatus"]>>("confirmed");
  const [paymentStatus, setPaymentStatus] = useState<"unpaid" | "paid">("unpaid");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [error, setError] = useState("");

  const stockOf = (p?: ApiProduct) => (p?.inStock === false ? 0 : p?.stockQuantity ?? 0);

  const searchResults = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    const chosen = new Set(lines.map((l) => l.productId));
    return products
      .filter((p) => !chosen.has(p._id))
      .filter((p) => !q || p.title?.toLowerCase().includes(q))
      .slice(0, 8);
  }, [products, productSearch, lines]);

  const addProduct = (id: string) => {
    setLines((prev) => [...prev, { productId: id, quantity: 1 }]);
    setProductSearch("");
  };
  const setQty = (id: string, qty: number) =>
    setLines((prev) => prev.map((l) => (l.productId === id ? { ...l, quantity: qty } : l)));
  const removeLine = (id: string) => setLines((prev) => prev.filter((l) => l.productId !== id));

  const subtotal = lines.reduce((sum, l) => sum + (productById.get(l.productId)?.price ?? 0) * l.quantity, 0);
  const discountNum = Math.min(Math.max(Math.round(Number(discount) || 0), 0), subtotal);
  const deliveryCharge = DELIVERY_CHARGES[deliveryArea];
  const payable = subtotal - discountNum + deliveryCharge;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (lines.length === 0) return setError("Add at least one product.");
    for (const l of lines) {
      const p = productById.get(l.productId);
      if (!Number.isInteger(l.quantity) || l.quantity < 1) return setError(`Enter a valid quantity for "${p?.title}".`);
      if (l.quantity > stockOf(p)) return setError(`"${p?.title}" has only ${stockOf(p)} in stock.`);
    }
    if (!BD_PHONE.test(customer.contactPhone.replace(/[\s-]/g, ""))) {
      return setError("Enter a valid Bangladeshi mobile number (01XXXXXXXXX).");
    }

    try {
      const res = await createOrder({
        items: lines.map((l) => ({ productId: l.productId, quantity: l.quantity })),
        deliveryDestination: {
          fullName: customer.fullName.trim(),
          contactPhone: customer.contactPhone.trim(),
          email: customer.email.trim() || undefined,
          city: customer.city.trim(),
          streetAddress: customer.streetAddress.trim(),
          orderNotes: customer.orderNotes.trim() || undefined,
        },
        pricing: {
          deliveryArea,
          ...(discountNum > 0 ? { discount: discountNum } : {}),
        },
        orderStatus,
        paymentStatus,
        paymentMethod,
      }).unwrap();
      showToast(`Order #${res?.data?.orderNumber ?? ""} created`, "success");
      onClose();
    } catch (err) {
      const e2 = err as { data?: { message?: string; errorMessages?: { path: string; message: string }[] } };
      setError(
        e2?.data?.errorMessages?.map((m) => m.message).join(", ") ||
          e2?.data?.message ||
          "Could not create the order. Please try again."
      );
    }
  };

  return (
    <div className="fixed inset-0 bg-stone-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-[#190e07] border border-orange-500/30 rounded-3xl max-w-3xl w-full shadow-2xl max-h-[92vh] flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 sm:p-6 border-b border-orange-500/20 shrink-0">
          <div>
            <span className="text-[10px] uppercase tracking-widest text-orange-400 font-mono">New Order</span>
            <h3 className="font-serif text-2xl text-stone-100 font-light">Create Order</h3>
            <p className="text-[11px] text-stone-500">For phone, WhatsApp or walk-in customers. Stock is reduced automatically.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-200 hover:bg-stone-800 cursor-pointer"
            aria-label="Close"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 sm:p-6 space-y-5 text-xs">
          {/* 1. Products */}
          <section className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <h4 className="text-[11px] uppercase tracking-widest text-orange-400 font-semibold">1. Products</h4>
              <span className="text-[10px] text-stone-500">
                {lines.length === 0
                  ? "Click a product below to add it to the order"
                  : `${lines.length} product${lines.length > 1 ? "s" : ""} added • search to add more`}
              </span>
            </div>

            <div className="relative">
              <SearchIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-500" />
              <input
                type="text"
                placeholder={productsLoading ? "Loading products…" : "Search a product to add…"}
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className={`${inputCls} pl-9`}
              />
            </div>

            {(productSearch || lines.length === 0) && searchResults.length > 0 && (
              <div className="rounded-xl border border-stone-800 bg-stone-950/60 divide-y divide-stone-800/70 max-h-56 overflow-y-auto">
                {searchResults.map((p) => {
                  const stock = stockOf(p);
                  return (
                    <button
                      key={p._id}
                      type="button"
                      disabled={stock < 1}
                      onClick={() => addProduct(p._id)}
                      className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-orange-950/30 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {p.images?.[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.images[0]} alt="" className="w-8 h-8 rounded-lg object-cover bg-stone-900" />
                      ) : (
                        <span className="w-8 h-8 rounded-lg bg-stone-900" />
                      )}
                      <span className="flex-1 min-w-0">
                        <span className="block text-stone-100 truncate">{p.title}</span>
                        <span className={`text-[10px] ${stock < 1 ? "text-red-400" : "text-stone-500"}`}>
                          {stock < 1 ? "Out of stock" : `${stock} in stock`}
                        </span>
                      </span>
                      <span className="text-amber-300 font-medium">৳{p.price}</span>
                      {stock > 0 && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-orange-600/20 border border-orange-500/40 text-orange-300 text-[10px] font-semibold uppercase">
                          <PlusIcon className="w-3 h-3" /> Add
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {lines.length > 0 && (
              <div className="rounded-2xl border border-orange-500/15 bg-stone-950/70 divide-y divide-stone-800">
                {lines.map((l) => {
                  const p = productById.get(l.productId);
                  const stock = stockOf(p);
                  return (
                    <div key={l.productId} className="flex items-center gap-3 p-3">
                      {p?.images?.[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.images[0]} alt="" className="w-10 h-10 rounded-xl object-cover bg-stone-900" />
                      ) : null}
                      <div className="flex-1 min-w-0">
                        <p className="text-stone-100 font-medium truncate">{p?.title}</p>
                        <p className="text-[10px] text-stone-500">
                          ৳{p?.price} each • {stock} in stock
                        </p>
                      </div>
                      <div className="flex items-center rounded-xl border border-stone-800 overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setQty(l.productId, Math.max(1, l.quantity - 1))}
                          className="px-2.5 py-1.5 text-stone-300 hover:bg-stone-800 cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <input
                          type="number"
                          min={1}
                          max={stock}
                          value={l.quantity}
                          onChange={(e) => setQty(l.productId, Math.floor(Number(e.target.value) || 0))}
                          className="w-12 bg-transparent text-center text-stone-100 focus:outline-none"
                          aria-label="Quantity"
                        />
                        <button
                          type="button"
                          onClick={() => setQty(l.productId, Math.min(stock, l.quantity + 1))}
                          className="px-2.5 py-1.5 text-stone-300 hover:bg-stone-800 cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                      <span className="w-16 text-right font-serif text-stone-100">
                        ৳{(p?.price ?? 0) * l.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeLine(l.productId)}
                        className="p-1.5 rounded-lg text-stone-500 hover:text-red-400 hover:bg-red-950/40 cursor-pointer"
                        aria-label="Remove product"
                      >
                        <TrashIcon className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* 2. Customer */}
          <section className="space-y-2">
            <h4 className="text-[11px] uppercase tracking-widest text-orange-400 font-semibold">2. Customer & Address</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Full Name *</label>
                <input required value={customer.fullName} onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })} className={inputCls} placeholder="Customer name" />
              </div>
              <div>
                <label className={labelCls}>Phone *</label>
                <input required type="tel" value={customer.contactPhone} onChange={(e) => setCustomer({ ...customer, contactPhone: e.target.value })} className={inputCls} placeholder="01XXXXXXXXX" />
              </div>
              <div>
                <label className={labelCls}>Email (optional)</label>
                <input type="email" value={customer.email} onChange={(e) => setCustomer({ ...customer, email: e.target.value })} className={inputCls} placeholder="customer@example.com" />
              </div>
              <div>
                <label className={labelCls}>City *</label>
                <input required value={customer.city} onChange={(e) => setCustomer({ ...customer, city: e.target.value })} className={inputCls} placeholder="e.g. Dhaka" />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Full Address *</label>
                <input required value={customer.streetAddress} onChange={(e) => setCustomer({ ...customer, streetAddress: e.target.value })} className={inputCls} placeholder="House, road, area, thana" />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Order Notes (optional)</label>
                <textarea rows={2} value={customer.orderNotes} onChange={(e) => setCustomer({ ...customer, orderNotes: e.target.value })} className={`${inputCls} resize-none`} placeholder="Delivery time, landmark, colour…" />
              </div>
            </div>
          </section>

          {/* 3. Delivery, payment, status */}
          <section className="space-y-2">
            <h4 className="text-[11px] uppercase tracking-widest text-orange-400 font-semibold">3. Delivery, Payment & Status</h4>
            <div className="grid grid-cols-2 gap-3">
              {(["inside_dhaka", "outside_dhaka"] as const).map((area) => (
                <button
                  key={area}
                  type="button"
                  onClick={() => setDeliveryArea(area)}
                  className={`p-2.5 rounded-xl border text-left cursor-pointer ${
                    deliveryArea === area
                      ? "bg-orange-600/20 border-orange-500 text-orange-200"
                      : "bg-stone-950/60 border-stone-800 text-stone-400 hover:text-stone-200"
                  }`}
                >
                  <span className="flex justify-between font-semibold">
                    <span>{area === "inside_dhaka" ? "Inside Dhaka" : "Outside Dhaka"}</span>
                    <span className="text-amber-300">৳{DELIVERY_CHARGES[area]}</span>
                  </span>
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className={labelCls}>Discount (৳)</label>
                <input type="number" min={0} value={discount} onChange={(e) => setDiscount(e.target.value)} className={inputCls} placeholder="0" />
              </div>
              <div>
                <label className={labelCls}>Order Status</label>
                <select value={orderStatus} onChange={(e) => setOrderStatus(e.target.value as typeof orderStatus)} className={`${inputCls} cursor-pointer`}>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Payment</label>
                <select value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value as "unpaid" | "paid")} className={`${inputCls} cursor-pointer`}>
                  <option value="unpaid">Unpaid</option>
                  <option value="paid">Paid</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Method</label>
                <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className={`${inputCls} cursor-pointer`}>
                  <option value="cod">Cash on Delivery</option>
                  <option value="bkash">bKash</option>
                  <option value="nagad">Nagad</option>
                  <option value="bank">Bank Transfer</option>
                  <option value="cash">Cash (in store)</option>
                </select>
              </div>
            </div>
          </section>

          {/* Summary */}
          <div className="p-4 rounded-2xl bg-stone-950/70 border border-orange-500/15 space-y-1.5 text-stone-300">
            <div className="flex justify-between">
              <span className="text-stone-400">Subtotal ({lines.reduce((a, l) => a + l.quantity, 0)} pcs)</span>
              <span>৳{subtotal}</span>
            </div>
            {discountNum > 0 && (
              <div className="flex justify-between text-emerald-400">
                <span>Discount</span>
                <span>-৳{discountNum}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-stone-400">Delivery</span>
              <span>৳{deliveryCharge}</span>
            </div>
            <div className="pt-2 border-t border-stone-800 flex justify-between font-serif text-base text-stone-100">
              <span>Total Payable</span>
              <span className="text-orange-300">৳{payable}</span>
            </div>
          </div>

          {error && (
            <p className="text-red-300 bg-red-950/40 border border-red-900/50 rounded-xl px-3 py-2">{error}</p>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-5 sm:p-6 border-t border-stone-800 shrink-0">
          <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 text-xs cursor-pointer">
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || lines.length === 0}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white text-xs font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? "Creating…" : lines.length === 0 ? "Add a product first" : `Create Order • ৳${payable}`}
          </button>
        </div>
      </form>
    </div>
  );
}
