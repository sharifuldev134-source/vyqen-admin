"use client";

import React, { useState } from "react";
import { useAdmin } from "../context/AdminContext";
import { Order, OrderStatus, PaymentStatus } from "../types/admin";
import {
  ShoppingCartIcon,
  SearchIcon,
  EyeIcon,
  TrashIcon,
  PrinterIcon,
  XIcon,
  CheckIcon,
  PhoneIcon,
  MailIcon,
  MapPinIcon,
  ClockIcon,
  DollarSignIcon,
  DownloadIcon,
} from "./Icons";

export function OrderManager() {
  const {
    orders,
    updateOrderStatus,
    updatePaymentStatus,
    deleteOrder,
    searchTerm,
  } = useAdmin();

  const [localSearch, setLocalSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedPayment, setSelectedPayment] = useState<string>("all");
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [printingOrder, setPrintingOrder] = useState<Order | null>(null);
  const [deletingOrder, setDeletingOrder] = useState<Order | null>(null);

  const query = (localSearch || searchTerm).toLowerCase();

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.orderNumber.toLowerCase().includes(query) ||
      o.deliveryDestination.fullName.toLowerCase().includes(query) ||
      o.deliveryDestination.contactPhone.toLowerCase().includes(query) ||
      (o.deliveryDestination.email &&
        o.deliveryDestination.email.toLowerCase().includes(query)) ||
      o.deliveryDestination.streetAddress.toLowerCase().includes(query);

    const matchesStatus =
      selectedStatus === "all" || o.orderStatus === selectedStatus;

    const matchesPayment =
      selectedPayment === "all" || o.paymentStatus === selectedPayment;

    return matchesSearch && matchesStatus && matchesPayment;
  });

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case "pending":
        return "bg-amber-950/80 border-amber-500/40 text-amber-300";
      case "confirmed":
        return "bg-blue-950/80 border-blue-500/40 text-blue-300";
      case "processing":
        return "bg-orange-950/80 border-orange-500/40 text-orange-300";
      case "shipped":
        return "bg-purple-950/80 border-purple-500/40 text-purple-300";
      case "delivered":
        return "bg-emerald-950/80 border-emerald-500/40 text-emerald-300";
      case "cancelled":
        return "bg-red-950/80 border-red-500/40 text-red-300";
    }
  };

  const getPaymentBadge = (status: PaymentStatus) => {
    switch (status) {
      case "paid":
        return "bg-emerald-950/70 border-emerald-500/30 text-emerald-300";
      case "unpaid":
        return "bg-amber-950/70 border-amber-500/30 text-amber-300";
      case "refunded":
        return "bg-stone-900 border-stone-700 text-stone-400";
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Order Statistics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-[#1a0d06] p-4 sm:p-5 rounded-3xl border border-orange-500/20 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-stone-400 font-light">
              Total Revenue
            </span>
            <DollarSignIcon className="w-4 h-4 text-orange-400" />
          </div>
          <p className="font-serif text-2xl sm:text-3xl font-light text-stone-100 mt-2">
            $
            {orders
              .filter((o) => o.orderStatus !== "cancelled")
              .reduce((acc, o) => acc + (o.pricing?.totalAmount || 0), 0)
              .toLocaleString()}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">From active orders</p>
        </div>

        <div className="bg-[#1a0d06] p-4 sm:p-5 rounded-3xl border border-orange-500/20 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-stone-400 font-light">
              Pending Orders
            </span>
            <ClockIcon className="w-4 h-4 text-amber-400" />
          </div>
          <p className="font-serif text-2xl sm:text-3xl font-light text-amber-300 mt-2">
            {orders.filter((o) => o.orderStatus === "pending").length}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">Needs confirmation</p>
        </div>

        <div className="bg-[#1a0d06] p-4 sm:p-5 rounded-3xl border border-orange-500/20 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-stone-400 font-light">
              In Transit / Shipped
            </span>
            <ShoppingCartIcon className="w-4 h-4 text-purple-400" />
          </div>
          <p className="font-serif text-2xl sm:text-3xl font-light text-purple-300 mt-2">
            {
              orders.filter(
                (o) =>
                  o.orderStatus === "shipped" || o.orderStatus === "processing"
              ).length
            }
          </p>
          <p className="text-[11px] text-stone-500 mt-1">With courier/atelier</p>
        </div>

        <div className="bg-[#1a0d06] p-4 sm:p-5 rounded-3xl border border-orange-500/20 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-stone-400 font-light">
              Completed Deliveries
            </span>
            <CheckIcon className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="font-serif text-2xl sm:text-3xl font-light text-emerald-300 mt-2">
            {orders.filter((o) => o.orderStatus === "delivered").length}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">Delivered to clients</p>
        </div>
      </div>

      {/* Control Bar: Pipeline Status Filters + Search */}
      <div className="bg-[#1a0d06] p-4 rounded-3xl border border-orange-500/20 space-y-3">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-3">
          {/* Search */}
          <div className="relative w-full lg:w-80">
            <SearchIcon className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              placeholder="Search by Order #, Customer, Phone..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="w-full bg-stone-950/70 border border-stone-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-stone-200 placeholder-stone-500 focus:outline-none focus:border-orange-500"
            />
          </div>

          {/* Status Selectors */}
          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-stone-950/70 border border-stone-800 rounded-2xl px-3 py-2 text-xs text-stone-300 focus:outline-none focus:border-orange-500 cursor-pointer"
            >
              <option value="all">All Order Statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="processing">Processing / Crafting</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>

            <select
              value={selectedPayment}
              onChange={(e) => setSelectedPayment(e.target.value)}
              className="bg-stone-950/70 border border-stone-800 rounded-2xl px-3 py-2 text-xs text-stone-300 focus:outline-none focus:border-orange-500 cursor-pointer"
            >
              <option value="all">All Payment Statuses</option>
              <option value="paid">Paid</option>
              <option value="unpaid">Unpaid / COD</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-[#180e07] rounded-3xl border border-orange-500/20 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-stone-300">
            <thead className="bg-[#130904] text-[11px] uppercase tracking-wider text-orange-400/90 border-b border-orange-500/15">
              <tr>
                <th className="py-4 px-4 sm:px-6">Order ID & Date</th>
                <th className="py-4 px-4">Client Destination</th>
                <th className="py-4 px-4">Items</th>
                <th className="py-4 px-4">Total Amount</th>
                <th className="py-4 px-4">Payment</th>
                <th className="py-4 px-4">Order Status</th>
                <th className="py-4 px-4 sm:px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-orange-500/10">
              {filteredOrders.map((order) => (
                <tr
                  key={order.id || order._id}
                  className="hover:bg-orange-950/20 transition-colors"
                >
                  {/* Order ID & Date */}
                  <td className="py-3 px-4 sm:px-6">
                    <div className="font-mono font-medium text-stone-100 hover:text-orange-300">
                      {order.orderNumber}
                    </div>
                    <div className="text-[10px] text-stone-500 mt-0.5">
                      {new Date(order.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </div>
                  </td>

                  {/* Client Destination */}
                  <td className="py-3 px-4">
                    <p className="font-medium text-stone-200">
                      {order.deliveryDestination.fullName}
                    </p>
                    <p className="text-[10px] text-stone-400">
                      {order.deliveryDestination.contactPhone}
                    </p>
                    <p className="text-[10px] text-stone-500 truncate max-w-[160px]">
                      {order.deliveryDestination.city}
                    </p>
                  </td>

                  {/* Items */}
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5">
                      {order.items.slice(0, 2).map((item, idx) => (
                        <img
                          key={idx}
                          src={item.image}
                          alt={item.title}
                          className="w-8 h-8 rounded-lg object-cover bg-stone-900 border border-orange-500/20"
                        />
                      ))}
                      {order.items.length > 2 && (
                        <span className="text-[10px] text-stone-400 bg-stone-900 px-1.5 py-0.5 rounded">
                          +{order.items.length - 2}
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-stone-400 mt-1">
                      {order.items.reduce((acc, i) => acc + i.quantity, 0)} pcs
                    </p>
                  </td>

                  {/* Total Amount */}
                  <td className="py-3 px-4">
                    <div className="font-serif text-stone-100 font-medium">
                      ${order.pricing?.totalAmount}
                    </div>
                    <div className="text-[10px] text-orange-400/80">
                      {order.pricing?.deliveryArea === "inside_dhaka"
                        ? "Dhaka ($60)"
                        : "Outside ($120)"}
                    </div>
                  </td>

                  {/* Payment */}
                  <td className="py-3 px-4">
                    <select
                      value={order.paymentStatus}
                      onChange={(e) =>
                        updatePaymentStatus(
                          order.id || order._id,
                          e.target.value as PaymentStatus
                        )
                      }
                      className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full border cursor-pointer focus:outline-none ${getPaymentBadge(
                        order.paymentStatus
                      )}`}
                    >
                      <option value="paid" className="bg-stone-900 text-stone-100">
                        Paid
                      </option>
                      <option value="unpaid" className="bg-stone-900 text-stone-100">
                        Unpaid
                      </option>
                      <option value="refunded" className="bg-stone-900 text-stone-100">
                        Refunded
                      </option>
                    </select>
                  </td>

                  {/* Status Dropdown */}
                  <td className="py-3 px-4">
                    <select
                      value={order.orderStatus}
                      onChange={(e) =>
                        updateOrderStatus(
                          order.id || order._id,
                          e.target.value as OrderStatus
                        )
                      }
                      className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full border cursor-pointer focus:outline-none ${getStatusBadge(
                        order.orderStatus
                      )}`}
                    >
                      <option value="pending" className="bg-stone-900 text-stone-100">
                        Pending
                      </option>
                      <option value="confirmed" className="bg-stone-900 text-stone-100">
                        Confirmed
                      </option>
                      <option value="processing" className="bg-stone-900 text-stone-100">
                        Processing
                      </option>
                      <option value="shipped" className="bg-stone-900 text-stone-100">
                        Shipped
                      </option>
                      <option value="delivered" className="bg-stone-900 text-stone-100">
                        Delivered
                      </option>
                      <option value="cancelled" className="bg-stone-900 text-stone-100">
                        Cancelled
                      </option>
                    </select>
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-4 sm:px-6 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => setActiveOrder(order)}
                        className="p-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white border border-stone-800 cursor-pointer"
                        title="View Order Details"
                      >
                        <EyeIcon className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => setPrintingOrder(order)}
                        className="p-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-orange-300 border border-orange-500/15 cursor-pointer"
                        title="Print Receipt / Slip"
                      >
                        <PrinterIcon className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => setDeletingOrder(order)}
                        className="p-2 rounded-xl bg-stone-900 hover:bg-red-950/50 text-stone-400 hover:text-red-400 border border-red-500/20 cursor-pointer"
                        title="Delete Order"
                      >
                        <TrashIcon className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {filteredOrders.length === 0 && (
        <div className="p-12 text-center bg-[#180e07] rounded-3xl border border-orange-500/20 space-y-3">
          <ShoppingCartIcon className="w-10 h-10 text-stone-600 mx-auto" />
          <h4 className="text-base text-stone-300 font-serif">
            No orders found
          </h4>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            Try adjusting your search query or filter settings.
          </p>
        </div>
      )}

      {/* ===================== ORDER DETAILS MODAL ===================== */}
      {activeOrder && (
        <div className="fixed inset-0 bg-stone-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#190e07] border border-orange-500/30 rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between pb-3 border-b border-orange-500/20">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-orange-400 font-mono">
                  Atelier Order Fulfillment
                </span>
                <h3 className="font-serif text-2xl text-stone-100 font-light">
                  Order #{activeOrder.orderNumber}
                </h3>
              </div>
              <button
                onClick={() => setActiveOrder(null)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-200 hover:bg-stone-800"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Status Pills */}
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border ${getStatusBadge(
                  activeOrder.orderStatus
                )}`}
              >
                Status: {activeOrder.orderStatus}
              </span>

              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border ${getPaymentBadge(
                  activeOrder.paymentStatus
                )}`}
              >
                Payment: {activeOrder.paymentStatus} (
                {activeOrder.paymentMethod || "COD"})
              </span>
            </div>

            {/* Customer Details */}
            <div className="p-4 rounded-2xl bg-stone-950/70 border border-orange-500/15 space-y-2 text-xs">
              <h4 className="text-[11px] uppercase tracking-widest text-orange-400 font-semibold">
                Client Information & Destination
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-stone-300">
                <div>
                  <span className="text-stone-500 block text-[10px]">
                    Recipient Name
                  </span>
                  <span className="font-medium text-stone-100">
                    {activeOrder.deliveryDestination.fullName}
                  </span>
                </div>
                <div>
                  <span className="text-stone-500 block text-[10px]">
                    Contact Phone
                  </span>
                  <a
                    href={`tel:${activeOrder.deliveryDestination.contactPhone}`}
                    className="text-orange-300 hover:underline"
                  >
                    {activeOrder.deliveryDestination.contactPhone}
                  </a>
                </div>
                <div>
                  <span className="text-stone-500 block text-[10px]">
                    Email Address
                  </span>
                  <span>{activeOrder.deliveryDestination.email || "N/A"}</span>
                </div>
                <div>
                  <span className="text-stone-500 block text-[10px]">
                    City / Area
                  </span>
                  <span>{activeOrder.deliveryDestination.city}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-stone-500 block text-[10px]">
                    Street Delivery Address
                  </span>
                  <span>{activeOrder.deliveryDestination.streetAddress}</span>
                </div>
                {activeOrder.deliveryDestination.orderNotes && (
                  <div className="sm:col-span-2 p-2.5 rounded-xl bg-orange-950/30 border border-orange-500/20 text-orange-200">
                    <span className="text-orange-400 block text-[10px] font-semibold uppercase">
                      Client Special Instructions:
                    </span>
                    {activeOrder.deliveryDestination.orderNotes}
                  </div>
                )}
              </div>
            </div>

            {/* Order Items Table */}
            <div className="space-y-2 text-xs">
              <h4 className="text-[11px] uppercase tracking-widest text-orange-400 font-semibold">
                Ordered Luminaires
              </h4>
              <div className="divide-y divide-stone-800 rounded-2xl bg-stone-950/70 border border-stone-800 p-3">
                {activeOrder.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-10 h-10 rounded-xl object-cover bg-stone-900 border border-orange-500/20"
                      />
                      <div>
                        <p className="font-medium text-stone-100">{item.title}</p>
                        {item.selectedTemp && (
                          <p className="text-[10px] text-orange-400">
                            {item.selectedTemp}
                          </p>
                        )}
                        <p className="text-[10px] text-stone-500">
                          Qty: {item.quantity} × ${item.price}
                        </p>
                      </div>
                    </div>
                    <span className="font-serif text-stone-100 font-medium">
                      ${item.quantity * item.price}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Financial Summary */}
            <div className="p-4 rounded-2xl bg-stone-950/70 border border-orange-500/15 space-y-1.5 text-xs text-stone-300">
              <div className="flex justify-between">
                <span className="text-stone-400">Subtotal</span>
                <span>${activeOrder.pricing?.subtotal}</span>
              </div>
              {activeOrder.pricing?.discount ? (
                <div className="flex justify-between text-emerald-400">
                  <span>Discount ({activeOrder.pricing.promoCode || "Code"})</span>
                  <span>-${activeOrder.pricing.discount}</span>
                </div>
              ) : null}
              <div className="flex justify-between">
                <span className="text-stone-400">
                  Delivery Charge ({activeOrder.pricing?.deliveryArea === "inside_dhaka" ? "Inside Dhaka" : "Outside Dhaka"})
                </span>
                <span>${activeOrder.pricing?.deliveryCharge}</span>
              </div>
              <div className="pt-2 border-t border-stone-800 flex justify-between font-serif text-base text-stone-100 font-medium">
                <span>Total Payable</span>
                <span className="text-orange-300">
                  ${activeOrder.pricing?.totalAmount}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-2 flex items-center justify-end gap-3 border-t border-stone-800">
              <button
                onClick={() => {
                  const ord = activeOrder;
                  setActiveOrder(null);
                  setPrintingOrder(ord);
                }}
                className="px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-orange-300 border border-orange-500/30 text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <PrinterIcon className="w-3.5 h-3.5" />
                <span>Print Invoice</span>
              </button>
              <button
                onClick={() => setActiveOrder(null)}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white text-xs font-medium cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== PRINT INVOICE SLIP MODAL ===================== */}
      {printingOrder && (
        <div className="fixed inset-0 bg-stone-950/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white text-stone-900 rounded-3xl max-w-xl w-full p-8 space-y-6 shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between pb-4 border-b border-stone-200">
              <div>
                <h2 className="font-serif text-2xl font-bold tracking-tight text-stone-950">
                  VYQEN LUMINAIRE
                </h2>
                <p className="text-xs text-stone-500 uppercase tracking-widest">
                  Official Atelier Delivery Slip & Receipt
                </p>
              </div>
              <div className="text-right">
                <span className="font-mono text-sm font-bold text-orange-600">
                  {printingOrder.orderNumber}
                </span>
                <p className="text-[10px] text-stone-500">
                  {new Date(printingOrder.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* Recipient Box */}
            <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 text-xs space-y-1">
              <p className="font-semibold text-stone-900">
                Client: {printingOrder.deliveryDestination.fullName}
              </p>
              <p className="text-stone-600">
                Phone: {printingOrder.deliveryDestination.contactPhone}
              </p>
              <p className="text-stone-600">
                Address: {printingOrder.deliveryDestination.streetAddress},{" "}
                {printingOrder.deliveryDestination.city}
              </p>
              <p className="text-stone-600">
                Delivery Zone:{" "}
                {printingOrder.pricing?.deliveryArea === "inside_dhaka"
                  ? "Inside Dhaka"
                  : "Outside Dhaka"}
              </p>
            </div>

            {/* Items Table */}
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-stone-300 text-stone-500 uppercase text-[10px]">
                  <th className="py-2">Item</th>
                  <th className="py-2 text-center">Qty</th>
                  <th className="py-2 text-right">Price</th>
                  <th className="py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {printingOrder.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-2 font-medium">{item.title}</td>
                    <td className="py-2 text-center">{item.quantity}</td>
                    <td className="py-2 text-right">${item.price}</td>
                    <td className="py-2 text-right font-medium">
                      ${item.quantity * item.price}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Calculation */}
            <div className="pt-3 border-t border-stone-300 text-xs space-y-1 text-right">
              <p>Subtotal: ${printingOrder.pricing?.subtotal}</p>
              {printingOrder.pricing?.discount ? (
                <p className="text-emerald-600">
                  Discount: -${printingOrder.pricing.discount}
                </p>
              ) : null}
              <p>Delivery Fee: ${printingOrder.pricing?.deliveryCharge}</p>
              <p className="font-serif text-lg font-bold text-stone-950 pt-2 border-t">
                Total Due: ${printingOrder.pricing?.totalAmount}
              </p>
            </div>

            {/* Print Controls */}
            <div className="pt-4 flex items-center justify-between border-t border-stone-200">
              <button
                onClick={() => setPrintingOrder(null)}
                className="px-4 py-2 rounded-xl bg-stone-200 hover:bg-stone-300 text-xs text-stone-800 transition-colors"
              >
                Close
              </button>
              <button
                onClick={handlePrint}
                className="px-6 py-2 rounded-xl bg-stone-950 hover:bg-stone-800 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer shadow-md"
              >
                <PrinterIcon className="w-4 h-4" />
                <span>Print Document</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== DELETE CONFIRM MODAL ===================== */}
      {deletingOrder && (
        <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#190e07] border border-red-500/30 rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-4 shadow-2xl text-center">
            <div className="w-12 h-12 rounded-2xl bg-red-950/80 border border-red-500/40 flex items-center justify-center text-red-400 mx-auto">
              <TrashIcon className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <h3 className="font-serif text-xl text-stone-100">
                Delete Order Record?
              </h3>
              <p className="text-xs text-stone-400">
                Are you sure you want to permanently delete Order #
                <strong className="text-orange-300">
                  {deletingOrder.orderNumber}
                </strong>
                ?
              </p>
            </div>

            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                onClick={() => setDeletingOrder(null)}
                className="px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 text-xs transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  deleteOrder(deletingOrder.id || deletingOrder._id);
                  setDeletingOrder(null);
                }}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-medium text-xs shadow-lg shadow-red-600/30 transition-all cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
