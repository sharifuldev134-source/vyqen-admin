"use client";

import React, { useMemo, useState } from "react";
import { useGetDailyOrderStatsQuery } from "../redux/api/adminApi";
import { ShoppingCartIcon, ClockIcon, CheckIcon, XIcon } from "./Icons";

type Range = "day" | "week" | "month";
type Bucket = {
  key: string;
  label: string;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
};

const RANGES: { key: Range; label: string; count: number }[] = [
  { key: "day", label: "Day", count: 7 },
  { key: "week", label: "Week", count: 8 },
  { key: "month", label: "Month", count: 6 },
];

const pad = (n: number) => String(n).padStart(2, "0");
const dayKey = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const weekStart = (d: Date) => {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); // Monday
  return x;
};
const short = (d: Date) =>
  d.toLocaleDateString(undefined, { month: "short", day: "numeric" });

function bucketKey(range: Range, d: Date) {
  if (range === "day") return dayKey(d);
  if (range === "week") return dayKey(weekStart(d));
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

function buildBuckets(
  range: Range,
  count: number,
  rows: {
    date: string;
    totalOrders: number;
    pendingOrders: number;
    completedOrders: number;
    cancelledOrders: number;
  }[]
): Bucket[] {
  const now = new Date();
  const buckets: Bucket[] = [];
  for (let i = count - 1; i >= 0; i--) {
    let d: Date;
    let label: string;
    if (range === "day") {
      d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      label = short(d);
    } else if (range === "week") {
      d = weekStart(
        new Date(now.getFullYear(), now.getMonth(), now.getDate() - i * 7)
      );
      label = short(d);
    } else {
      d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      label = d.toLocaleDateString(undefined, { month: "short" });
    }
    buckets.push({
      key: bucketKey(range, d),
      label,
      totalOrders: 0,
      pendingOrders: 0,
      completedOrders: 0,
      cancelledOrders: 0,
    });
  }
  const map = new Map(buckets.map((b) => [b.key, b]));
  for (const r of rows) {
    const b = map.get(bucketKey(range, parse(r.date)));
    if (!b) continue;
    b.totalOrders += r.totalOrders;
    b.pendingOrders += r.pendingOrders;
    b.completedOrders += r.completedOrders;
    b.cancelledOrders += r.cancelledOrders;
  }
  return buckets;
}

export function OrderStatsPanel() {
  const { data, isLoading } = useGetDailyOrderStatsQuery();
  const [range, setRange] = useState<Range>("day");
  // null = all time; otherwise a single day (YYYY-MM-DD), default today
  const [cardDate, setCardDate] = useState<string | null>(() => dayKey(new Date()));
  const rows = useMemo(() => data?.data ?? [], [data]);

  const totals = useMemo(
    () =>
      (cardDate ? rows.filter((r) => r.date === cardDate) : rows).reduce(
        (a, r) => ({
          total: a.total + r.totalOrders,
          pending: a.pending + r.pendingOrders,
          completed: a.completed + r.completedOrders,
          cancelled: a.cancelled + r.cancelledOrders,
        }),
        { total: 0, pending: 0, completed: 0, cancelled: 0 }
      ),
    [rows, cardDate]
  );

  const todayKey = dayKey(new Date());
  const scopeLabel = !cardDate
    ? "All time"
    : cardDate === todayKey
    ? "Today"
    : short(parse(cardDate));

  const cfg = RANGES.find((r) => r.key === range)!;
  const buckets = useMemo(
    () => buildBuckets(range, cfg.count, rows),
    [range, cfg.count, rows]
  );
  const peak = Math.max(
    1,
    ...buckets.map((b) =>
      Math.max(b.pendingOrders, b.completedOrders, b.cancelledOrders)
    )
  );
  const yMax = peak <= 4 ? 4 : Math.ceil(peak / 4) * 4;
  const ticks = [1, 0.75, 0.5, 0.25, 0].map((f) => Math.round(yMax * f));
  const inRange = buckets.reduce(
    (a, b) => ({
      total: a.total + b.totalOrders,
      pending: a.pending + b.pendingOrders,
      completed: a.completed + b.completedOrders,
      cancelled: a.cancelled + b.cancelledOrders,
    }),
    { total: 0, pending: 0, completed: 0, cancelled: 0 }
  );

  const cards = [
    { label: "Total Orders", value: totals.total, hint: scopeLabel, color: "text-stone-100", icon: <ShoppingCartIcon className="w-4 h-4 text-orange-400" /> },
    { label: "Pending Orders", value: totals.pending, hint: scopeLabel, color: "text-amber-300", icon: <ClockIcon className="w-4 h-4 text-amber-400" /> },
    { label: "Completed Orders", value: totals.completed, hint: scopeLabel, color: "text-emerald-300", icon: <CheckIcon className="w-4 h-4 text-emerald-400" /> },
    { label: "Cancelled Orders", value: totals.cancelled, hint: scopeLabel, color: "text-red-300", icon: <XIcon className="w-4 h-4 text-red-400" /> },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <button
          onClick={() => setCardDate(todayKey)}
          className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer border transition-colors ${
            cardDate === todayKey
              ? "bg-orange-500 text-stone-950 border-orange-500"
              : "bg-stone-950/70 text-stone-400 border-stone-800 hover:text-stone-200"
          }`}
        >
          Today
        </button>
        <button
          onClick={() => setCardDate(null)}
          className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer border transition-colors ${
            cardDate === null
              ? "bg-orange-500 text-stone-950 border-orange-500"
              : "bg-stone-950/70 text-stone-400 border-stone-800 hover:text-stone-200"
          }`}
        >
          All time
        </button>
        <input
          type="date"
          value={cardDate ?? ""}
          max={todayKey}
          onChange={(e) => setCardDate(e.target.value || null)}
          className="bg-stone-950/70 border border-stone-800 rounded-xl px-3 py-1.5 text-xs text-stone-300 focus:outline-none focus:border-orange-500 [color-scheme:dark]"
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className="bg-[#1a0d06] p-4 sm:p-5 rounded-3xl border border-orange-500/20 backdrop-blur-md"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs text-stone-400 font-light">{c.label}</span>
              {c.icon}
            </div>
            <p className={`font-serif text-2xl sm:text-3xl font-light mt-2 ${c.color}`}>
              {isLoading ? "—" : c.value}
            </p>
            <p className="text-[11px] text-stone-500 mt-1">{c.hint}</p>
          </div>
        ))}
      </div>

      <div className="bg-[#1a0d06] p-5 sm:p-6 rounded-3xl border border-orange-500/20">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div>
            <h3 className="font-serif text-lg text-stone-100 font-light">
              Order Activity
            </h3>
            <p className="text-xs text-stone-400 font-light">
              Orders per {range} · last {cfg.count}{" "}
              {range === "day" ? "days" : range === "week" ? "weeks" : "months"}
            </p>
          </div>
          <div className="flex p-1 rounded-2xl bg-stone-950/70 border border-stone-800">
            {RANGES.map((r) => (
              <button
                key={r.key}
                onClick={() => setRange(r.key)}
                className={`px-3 py-1 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                  range === r.key
                    ? "bg-orange-500 text-stone-950"
                    : "text-stone-400 hover:text-stone-200"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {/* Legend with totals for the selected range */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
          {[
            { label: "Total", value: inRange.total, dot: "bg-stone-300" },
            { label: "Pending", value: inRange.pending, dot: "bg-amber-400" },
            { label: "Completed", value: inRange.completed, dot: "bg-emerald-400" },
            { label: "Cancelled", value: inRange.cancelled, dot: "bg-red-400" },
          ].map((l) => (
            <div
              key={l.label}
              className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-stone-950/60 border border-stone-800"
            >
              <span className="flex items-center gap-2 text-xs text-stone-300">
                <i className={`w-2.5 h-2.5 rounded-full ${l.dot}`} />
                {l.label}
              </span>
              <span className="font-mono text-sm text-stone-100">{l.value}</span>
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          {/* Y axis */}
          <div className="flex flex-col justify-between h-52 text-[10px] font-mono text-stone-500 text-right pt-0 -mt-1.5">
            {ticks.map((t, i) => (
              <span key={i} className="leading-none">{t}</span>
            ))}
          </div>

          <div className="flex-1 min-w-0">
            {/* Plot area */}
            <div className="relative h-52">
              {ticks.map((_, i) => (
                <div
                  key={i}
                  className="absolute left-0 right-0 border-t border-dashed border-stone-800"
                  style={{ top: `${i * 25}%` }}
                />
              ))}

              <div className="absolute inset-0 flex">
                {buckets.map((b, i) => {
                  const pos =
                    i < 2
                      ? "left-0"
                      : i >= buckets.length - 2
                      ? "right-0"
                      : "left-1/2 -translate-x-1/2";
                  const bars = [
                    { label: "Pending", value: b.pendingOrders, color: "bg-amber-400", text: "text-amber-300" },
                    { label: "Completed", value: b.completedOrders, color: "bg-emerald-400", text: "text-emerald-300" },
                    { label: "Cancelled", value: b.cancelledOrders, color: "bg-red-400", text: "text-red-300" },
                  ];
                  return (
                    <div
                      key={b.key}
                      className="group relative flex-1 min-w-0 h-full flex items-end justify-center gap-0.5 sm:gap-1 px-0.5 sm:px-2 hover:bg-orange-500/5 rounded-lg transition-colors"
                    >
                      {/* Tooltip */}
                      <div
                        className={`pointer-events-none absolute top-0 ${pos} z-20 hidden group-hover:block min-w-40 rounded-xl border border-orange-500/30 bg-stone-950 p-3 shadow-2xl`}
                      >
                        <p className="text-[11px] font-semibold text-stone-100 mb-2">
                          {range === "week"
                            ? `Week of ${b.label}`
                            : range === "month"
                            ? `${b.label} ${b.key.slice(0, 4)}`
                            : b.label}
                          <span className="ml-2 font-normal text-stone-500">
                            {b.totalOrders} total
                          </span>
                        </p>
                        <div className="space-y-1.5">
                          {bars.map((r) => (
                            <div key={r.label} className="flex items-center justify-between gap-4 text-[11px]">
                              <span className="flex items-center gap-1.5 text-stone-400">
                                <i className={`w-2 h-2 rounded-full ${r.color}`} />
                                {r.label}
                              </span>
                              <span className="font-mono text-stone-100">{r.value}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {bars.map((r) => (
                        <div
                          key={r.label}
                          className="flex-1 max-w-6 h-full flex flex-col justify-end items-center"
                        >
                          {r.value > 0 && (
                            <span className={`text-[10px] font-mono mb-0.5 ${r.text}`}>
                              {r.value}
                            </span>
                          )}
                          <div
                            className={`w-full shrink-0 rounded-t-md ${r.color} ${r.value === 0 ? "opacity-20" : ""}`}
                            style={{ height: `${r.value === 0 ? 1 : (r.value / yMax) * 100}%`, minHeight: r.value > 0 ? 4 : 2 }}
                          />
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* X axis labels */}
            <div className="flex mt-2 border-t border-stone-700 pt-1.5">
              {buckets.map((b) => (
                <span
                  key={b.key}
                  className="flex-1 min-w-0 text-center text-[10px] text-stone-500 font-mono truncate"
                >
                  {b.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
