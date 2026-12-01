"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLoginMutation } from "../../redux/api/adminApi";
import { getAccessToken, saveAuth } from "../../redux/auth";
import { LampIcon, MailIcon, ShieldCheckIcon, EyeIcon } from "../../components/Icons";

export default function LoginPage() {
  const router = useRouter();
  const [login, { isLoading }] = useLoginMutation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (getAccessToken()) router.replace("/");
  }, [router]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const res = await login({ email, password }).unwrap();
      if (!res.success || !res.data?.accessToken) {
        setError(res.message || "Login failed");
        return;
      }
      saveAuth(res.data);
      router.replace("/");
    } catch (err) {
      const e2 = err as {
        status?: number | string;
        data?: { message?: string } | string;
        error?: string;
      };
      console.error("Login failed:", err);
      if (e2?.data && typeof e2.data === "object" && e2.data.message) {
        setError(e2.data.message);
      } else if (e2?.status === "FETCH_ERROR") {
        setError("Cannot reach the server. Check your connection or the API domain.");
      } else {
        setError(`Login failed (${e2?.status ?? "unknown error"})`);
      }
    }
  };

  const input =
    "w-full bg-[#140a04] border border-orange-500/25 rounded-xl px-4 py-3 text-sm text-stone-100 placeholder-stone-600 focus:outline-none focus:border-orange-500/70";

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#140a04]">
      <form
        autoComplete="off"
        onSubmit={onSubmit}
        className="w-full max-w-md bg-[#180e07] border border-orange-500/20 rounded-3xl p-8 shadow-2xl space-y-5"
      >
        <div className="flex flex-col items-center text-center gap-2">
          <div className="w-12 h-12 rounded-2xl bg-orange-600/20 border border-orange-500/30 flex items-center justify-center text-orange-400">
            <LampIcon className="w-6 h-6" />
          </div>
          <h1 className="font-serif text-2xl text-stone-100">Vyqen Admin</h1>
          <p className="text-xs text-stone-500">Sign in to the executive atelier</p>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-widest text-stone-400 font-mono">
            Email
          </label>
          <div className="relative">
            <input
              type="email"
              required
              autoComplete="off"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={input}
            />
            <MailIcon className="w-4 h-4 text-stone-600 absolute right-4 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-widest text-stone-400 font-mono">
            Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${input} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-500 hover:text-orange-400 transition-colors"
            >
              {showPassword ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <EyeIcon className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {error && (
          <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-500 disabled:opacity-60 text-white font-medium rounded-xl py-3 text-sm transition-colors"
        >
          <ShieldCheckIcon className="w-4 h-4" />
          {isLoading ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </div>
  );
}
