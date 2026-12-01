"use client";

import React, { useState } from "react";
import { useAdmin } from "../context/AdminContext";
import {
  useGetNotificationsQuery,
  useReadAllNotificationsMutation,
  useReadNotificationMutation,
  useDeleteNotificationMutation,
  AdminNotification,
} from "../redux/api/adminApi";
import { timeAgo } from "../utils/timeAgo";
import {
  BellIcon,
  SearchIcon,
  ShoppingCartIcon,
  MessageSquareIcon,
  ChevronRightIcon,
  RefreshCwIcon,
  CheckIcon,
  TrashIcon,
} from "./Icons";

const LIMIT = 10;

type ReadFilter = "all" | "unread" | "read";

export function NotificationManager() {
  const { setActiveTab, searchTerm, showToast } = useAdmin();
  const [readAll, { isLoading: isMarkingAll }] =
    useReadAllNotificationsMutation();
  const [readOne] = useReadNotificationMutation();
  const [deleteOne, { isLoading: isDeleting }] =
    useDeleteNotificationMutation();
  const [deleting, setDeleting] = useState<AdminNotification | null>(null);
  const [page, setPage] = useState(1);
  const [readFilter, setReadFilter] = useState<ReadFilter>("all");
  const [localSearch, setLocalSearch] = useState("");

  const { data, isLoading, isFetching, isError, refetch } =
    useGetNotificationsQuery(
      { page, limit: LIMIT },
      { pollingInterval: 30000, refetchOnFocus: true },
    );

  const list = data?.data?.data ?? [];
  const meta = data?.data?.meta;
  const unreadCount = data?.data?.unreadCount ?? 0;
  const totalPage = Math.max(1, meta?.totalPage ?? 1);

  // Search and read filters apply to the current page of results.
  const query = (localSearch || searchTerm).toLowerCase();
  const filtered = list.filter((n) => {
    const matchesRead =
      readFilter === "all" || (readFilter === "unread" ? !n.isRead : n.isRead);
    const matchesSearch =
      !query ||
      n.title.toLowerCase().includes(query) ||
      n.message.toLowerCase().includes(query);
    return matchesRead && matchesSearch;
  });

  const handleReadAll = async () => {
    try {
      await readAll().unwrap();
      showToast("All notifications marked as read", "success");
    } catch {
      showToast("Could not mark notifications as read", "error");
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await deleteOne(deleting._id).unwrap();
      showToast("Notification deleted", "success");
      // If this was the last item on a later page, step back one page.
      if (list.length === 1 && page > 1) setPage((p) => p - 1);
      setDeleting(null);
    } catch {
      showToast("Could not delete notification", "error");
    }
  };

  const openTarget = (n: AdminNotification) => {
    // Navigate right away; the read call runs in the background.
    if (!n.isRead) readOne(n._id);
    setActiveTab(n.type === "order" ? "orders" : "inquiries");
  };

  const statCards = [
    { label: "Total", value: meta?.total ?? 0, color: "text-stone-100" },
    { label: "Unread", value: unreadCount, color: "text-orange-400" },
    {
      label: "Read",
      value: Math.max(0, (meta?.total ?? 0) - unreadCount),
      color: "text-emerald-400",
    },
  ];

  return (
    <div className='space-y-6'>
      {/* Stats */}
      <div className='grid grid-cols-3 gap-3 sm:gap-4'>
        {statCards.map((s) => (
          <div
            key={s.label}
            className='bg-stone-900/60 border border-orange-500/15 rounded-2xl p-4'
          >
            <p className='text-[11px] uppercase tracking-wider text-stone-400'>
              {s.label}
            </p>
            <p className={`text-2xl font-light mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-3'>
        <div className='flex items-center gap-1.5 bg-stone-900/60 border border-orange-500/15 rounded-xl p-1 w-fit'>
          {(["all", "unread", "read"] as ReadFilter[]).map((f) => (
            <button
              key={f}
              onClick={() => setReadFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs capitalize transition-colors cursor-pointer ${
                readFilter === f
                  ? "bg-gradient-to-r from-orange-600 to-amber-600 text-white"
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className='flex items-center gap-2'>
          <div className='relative flex-1 sm:w-64'>
            <SearchIcon className='w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400' />
            <input
              type='text'
              placeholder='Search notifications...'
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className='w-full bg-stone-900/80 border border-orange-500/20 rounded-xl pl-9 pr-3.5 py-2 text-xs text-stone-100 placeholder-stone-500 focus:outline-none focus:border-orange-500/60'
            />
          </div>
          <button
            onClick={handleReadAll}
            disabled={unreadCount === 0 || isMarkingAll}
            className='flex items-center gap-1.5 px-3 py-2 rounded-xl bg-stone-900/80 hover:bg-stone-800 border border-orange-500/20 text-xs text-stone-300 hover:text-white whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer'
          >
            <CheckIcon className='w-3.5 h-3.5 text-emerald-400' />
            <span className='hidden sm:inline'>
              {isMarkingAll ? "Marking..." : "Mark all as read"}
            </span>
          </button>
          <button
            onClick={() => refetch()}
            title='Refresh'
            className='p-2 rounded-xl bg-stone-900/80 hover:bg-stone-800 border border-orange-500/20 text-stone-300 cursor-pointer'
          >
            <RefreshCwIcon
              className={`w-4 h-4 text-orange-400 ${isFetching ? "animate-spin" : ""}`}
            />
          </button>
        </div>
      </div>

      {/* List */}
      <div className='bg-stone-900/40 border border-orange-500/15 rounded-2xl overflow-hidden'>
        {isLoading ? (
          <p className='text-stone-500 text-sm text-center py-16'>
            Loading notifications...
          </p>
        ) : isError ? (
          <div className='text-center py-16 space-y-3'>
            <p className='text-red-400 text-sm'>Failed to load notifications</p>
            <button
              onClick={() => refetch()}
              className='text-xs text-orange-400 hover:text-orange-300 underline cursor-pointer'
            >
              Try again
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className='text-center py-16 space-y-2'>
            <BellIcon className='w-8 h-8 mx-auto text-stone-600' />
            <p className='text-stone-500 text-sm'>No notifications found</p>
          </div>
        ) : (
          <ul className='divide-y divide-stone-800'>
            {filtered.map((n) => {
              const isOrder = n.type === "order";
              const Icon = isOrder ? ShoppingCartIcon : MessageSquareIcon;
              return (
                <li
                  key={n._id}
                  className={`flex items-start hover:bg-stone-800/50 transition-colors ${
                    n.isRead ? "" : "bg-orange-950/20"
                  }`}
                >
                  <button
                    onClick={() => openTarget(n)}
                    className='flex-1 min-w-0 text-left pl-4 sm:pl-5 pr-2 py-4 flex items-start gap-3 sm:gap-4 cursor-pointer'
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                        isOrder
                          ? "bg-orange-950/60 border-orange-500/30"
                          : "bg-amber-950/60 border-amber-500/30"
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 ${isOrder ? "text-orange-400" : "text-amber-400"}`}
                      />
                    </div>

                    <div className='flex-1 min-w-0'>
                      <div className='flex items-center gap-2'>
                        <span
                          className={`text-sm truncate ${n.isRead ? "text-stone-300" : "text-stone-100 font-medium"}`}
                        >
                          {n.title}
                        </span>
                        {!n.isRead && (
                          <span className='w-2 h-2 rounded-full bg-orange-500 shrink-0' />
                        )}
                        <span className='ml-auto text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-stone-800 text-stone-400 shrink-0'>
                          {n.type}
                        </span>
                      </div>
                      <p className='text-xs text-stone-400 mt-1'>{n.message}</p>
                      <p
                        className='text-[11px] text-stone-600 mt-1.5'
                        title={new Date(n.createdAt).toLocaleString()}
                      >
                        {timeAgo(n.createdAt)}
                      </p>
                    </div>

                    <ChevronRightIcon className='w-4 h-4 text-stone-600 mt-2 shrink-0' />
                  </button>
                  <button
                    onClick={() => setDeleting(n)}
                    title='Delete notification'
                    className='mt-4 mr-3 sm:mr-4 p-2 rounded-lg text-stone-500 hover:text-red-400 hover:bg-red-950/40 transition-colors shrink-0 cursor-pointer'
                  >
                    <TrashIcon className='w-4 h-4' />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Pagination */}
      {totalPage > 1 && (
        <div className='flex items-center justify-between text-xs text-stone-400'>
          <span>
            Page {page} of {totalPage}
          </span>
          <div className='flex gap-2'>
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className='px-3 py-1.5 rounded-lg bg-stone-900 border border-orange-500/20 hover:bg-stone-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer'
            >
              Previous
            </button>
            <button
              disabled={page >= totalPage}
              onClick={() => setPage((p) => p + 1)}
              className='px-3 py-1.5 rounded-lg bg-stone-900 border border-orange-500/20 hover:bg-stone-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer'
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deleting && (
        <div className='fixed inset-0 bg-stone-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4'>
          <div className='bg-[#190e07] border border-red-500/30 rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-4 shadow-2xl text-center'>
            <div className='w-12 h-12 rounded-2xl bg-red-950/80 border border-red-500/40 flex items-center justify-center text-red-400 mx-auto'>
              <TrashIcon className='w-6 h-6' />
            </div>

            <div className='space-y-1'>
              <h3 className='font-serif text-xl text-stone-100'>
                Delete Notification?
              </h3>
              <p className='text-xs text-stone-400'>
                Remove{" "}
                <strong className='text-orange-300'>{deleting.title}</strong>?
                This can&apos;t be undone.
              </p>
            </div>

            <div className='pt-2 flex items-center justify-center gap-3'>
              <button
                onClick={() => setDeleting(null)}
                disabled={isDeleting}
                className='px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 text-xs transition-colors cursor-pointer disabled:opacity-50'
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className='px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-medium text-xs shadow-lg shadow-red-600/30 transition-all cursor-pointer disabled:opacity-50'
              >
                {isDeleting ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
