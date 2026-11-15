"use client";

import React, { useState } from "react";
import { useAdmin } from "../context/AdminContext";
import {
  SettingsIcon,
  RefreshCwIcon,
  CheckIcon,
  AlertCircleIcon,
  ExternalLinkIcon,
  ShieldCheckIcon,
  TrashIcon,
} from "./Icons";
import { checkBackendHealth } from "../services/api";

export function SettingsView() {
  const {
    isBackendConnected,
    refreshBackend,
    resetToInitialData,
    showToast,
    isSyncing,
  } = useAdmin();

  const [apiUrl, setApiUrl] = useState(
    typeof window !== "undefined" && localStorage.getItem("vyqen_api_url")
      ? localStorage.getItem("vyqen_api_url")!
      : "http://localhost:5008/api/v1"
  );

  const [testingConnection, setTestingConnection] = useState(false);
  const [testResult, setTestResult] = useState<boolean | null>(null);

  const handleSaveApiUrl = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("vyqen_api_url", apiUrl);
    showToast("Backend API endpoint saved", "success");
    handleTestConnection();
  };

  const handleTestConnection = async () => {
    setTestingConnection(true);
    setTestResult(null);
    try {
      const ok = await checkBackendHealth(apiUrl);
      setTestResult(ok);
      if (ok) {
        showToast("Connected to Vyqen Backend successfully!", "success");
        refreshBackend();
      } else {
        showToast("Backend unreachable at this URL", "error");
      }
    } catch {
      setTestResult(false);
    } finally {
      setTestingConnection(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-8">
      {/* 1. BACKEND CONNECTION CARD */}
      <div className="bg-[#180e07] rounded-3xl border border-orange-500/20 p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-orange-500/15">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-orange-600/20 border border-orange-500/30 flex items-center justify-center text-orange-400">
              <SettingsIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-xl text-stone-100 font-light">
                Vyqen Backend API Configuration
              </h3>
              <p className="text-xs text-stone-400 font-light">
                Connect this admin dashboard directly to your Express & MongoDB
                server
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isBackendConnected ? "bg-emerald-400 animate-pulse" : "bg-amber-400"
              }`}
            />
            <span
              className={`text-xs font-medium ${
                isBackendConnected ? "text-emerald-300" : "text-amber-300"
              }`}
            >
              {isBackendConnected ? "Connected" : "Local Demo Mode"}
            </span>
          </div>
        </div>

        <form onSubmit={handleSaveApiUrl} className="space-y-4 text-xs">
          <div>
            <label className="text-stone-300 block mb-1.5 font-medium">
              API Base URL Endpoint
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                placeholder="http://localhost:5008/api/v1"
                className="flex-1 bg-stone-950/80 border border-stone-800 rounded-xl px-4 py-2.5 text-stone-100 font-mono focus:outline-none focus:border-orange-500"
              />
              <button
                type="button"
                onClick={handleTestConnection}
                disabled={testingConnection}
                className="px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-orange-300 border border-orange-500/30 font-medium transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <RefreshCwIcon
                  className={`w-3.5 h-3.5 ${
                    testingConnection ? "animate-spin" : ""
                  }`}
                />
                <span>Test Connection</span>
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-medium shadow-lg shadow-orange-600/30 transition-all cursor-pointer"
              >
                Save URL
              </button>
            </div>
          </div>

          {testResult !== null && (
            <div
              className={`p-3.5 rounded-2xl border text-xs flex items-center gap-2.5 ${
                testResult
                  ? "bg-emerald-950/50 border-emerald-500/40 text-emerald-200"
                  : "bg-red-950/50 border-red-500/40 text-red-200"
              }`}
            >
              {testResult ? (
                <>
                  <CheckIcon className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    Successfully reached Vyqen Backend server. Categories,
                    products, orders, and inquiries are ready to sync.
                  </span>
                </>
              ) : (
                <>
                  <AlertCircleIcon className="w-4 h-4 text-red-400 shrink-0" />
                  <span>
                    Could not connect to backend server at {apiUrl}. Ensure your
                    backend is running (`npm run dev` in `vyqen-backend`).
                    Operating in Local Demo Mode.
                  </span>
                </>
              )}
            </div>
          )}
        </form>
      </div>

      {/* 2. SUPER ADMIN CREDENTIALS */}
      <div className="bg-[#180e07] rounded-3xl border border-orange-500/20 p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2.5 pb-2 border-b border-orange-500/15">
          <ShieldCheckIcon className="w-5 h-5 text-orange-400" />
          <h3 className="font-serif text-lg text-stone-100 font-light">
            Super Administrator Account
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-stone-950/60 border border-stone-850">
            <span className="text-stone-500 block text-[10px] uppercase font-mono">
              Admin Email
            </span>
            <span className="text-stone-200 font-medium text-sm mt-0.5 block">
              rifatmiah373@gmail.com
            </span>
            <span className="text-[10px] text-orange-400/80 mt-1 block">
              Authorized atelier executive
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-stone-950/60 border border-stone-850">
            <span className="text-stone-500 block text-[10px] uppercase font-mono">
              Role & Permissions
            </span>
            <span className="text-stone-200 font-medium text-sm mt-0.5 block">
              SUPER_ADMIN / ATELIER_OWNER
            </span>
            <span className="text-[10px] text-emerald-400 mt-1 block">
              Full CRUD access to Catalog, Orders & Inquiries
            </span>
          </div>
        </div>
      </div>

      {/* 3. DATA RESET & SEEDING */}
      <div className="bg-[#180e07] rounded-3xl border border-red-500/20 p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-serif text-lg text-stone-100 font-light">
              Reset Demo Storage
            </h3>
            <p className="text-xs text-stone-400 font-light mt-0.5">
              Reset categories, products, orders, and inquiries back to the
              initial Vyqen Luminaire showcase seed data.
            </p>
          </div>

          <button
            onClick={() => {
              if (
                window.confirm(
                  "Are you sure you want to reset all dashboard data back to initial seed state?"
                )
              ) {
                resetToInitialData();
              }
            }}
            className="px-4 py-2.5 rounded-xl bg-red-950/60 hover:bg-red-900/70 border border-red-500/30 text-red-300 text-xs font-medium flex items-center gap-2 cursor-pointer transition-colors"
          >
            <TrashIcon className="w-3.5 h-3.5" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </div>
    </div>
  );
}
