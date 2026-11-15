"use client";

import React from "react";
import { useAdmin } from "../context/AdminContext";
import { CheckIcon, AlertCircleIcon, XIcon } from "./Icons";

export function Toast() {
  const { toast } = useAdmin();

  if (!toast) return null;

  const isSuccess = toast.type === "success";
  const isError = toast.type === "error";

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-bounce-short">
      <div
        className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl border backdrop-blur-xl shadow-2xl text-xs font-medium tracking-wide ${
          isSuccess
            ? "bg-stone-900/90 border-orange-500/50 text-orange-200 shadow-orange-950/40"
            : isError
            ? "bg-red-950/90 border-red-500/50 text-red-200 shadow-red-950/40"
            : "bg-stone-900/90 border-amber-500/50 text-amber-200 shadow-amber-950/40"
        }`}
      >
        <div
          className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
            isSuccess
              ? "bg-orange-500 text-stone-950"
              : isError
              ? "bg-red-500 text-white"
              : "bg-amber-500 text-stone-950"
          }`}
        >
          {isSuccess ? (
            <CheckIcon className="w-3.5 h-3.5" />
          ) : isError ? (
            <XIcon className="w-3.5 h-3.5" />
          ) : (
            <AlertCircleIcon className="w-3.5 h-3.5" />
          )}
        </div>
        <p className="max-w-xs">{toast.message}</p>
      </div>
    </div>
  );
}
