"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAdmin } from "../context/AdminContext";
import {
  RefreshCwIcon,
  ShieldCheckIcon,
  UserIcon,
  FileTextIcon,
  LogOutIcon,
  PackageIcon,
  ImageIcon,
} from "./Icons";
import { useAppDispatch } from "../redux/hooks";
import { baseApi } from "../redux/api/baseApi";
import { clearAuth, USER_KEY } from "../redux/auth";
import { useCreateSettingMutation, useGetSettingsQuery, useUpdateSettingMutation, useGetMyProfileQuery, useUpdateMyProfileMutation } from "../redux/api/adminApi";
import type { TermsItem } from "../redux/api/adminApi";
import { API_BASE_URL } from "../redux/api/baseApi";

type SettingsTab = "profile" | "terms" | "returns" | "shipping" | "privacy" | "account";

type Profile = { name: string; email: string; phone: string };

// Backend returns image paths like "/images/abc.png" served from the API origin.
function resolveImage(src?: string) {
  if (!src) return "";
  // Backend may return a broken origin like "http://undefined:undefined/images/x.png"
  const broken = src.match(/^https?:\/\/undefined(?::undefined)?(\/.*)$/);
  if (broken) src = broken[1];
  if (/^(https?:|blob:|data:)/.test(src)) return src;
  return API_BASE_URL.replace(/\/api\/v1\/?$/, "") + src;
}

function readJSON<T>(key: string): T | null {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : null;
  } catch {
    return null;
  }
}

type PolicyKey = "terms" | "returns" | "shipping" | "privacy";

const POLICIES: Record<
  PolicyKey,
  { title: string; storageKey: string; hint: string; defaultText: string }
> = {
  terms: {
    title: "Terms & Conditions",
    storageKey: "vyqen_terms",
    hint: "Rules customers agree to when ordering from your store.",
    defaultText: `1. Orders & Payment
All orders are confirmed after verification by our team. Cash on delivery is available across Bangladesh.

2. Delivery
Delivery takes 2-5 working days inside Dhaka and 3-7 working days outside Dhaka. Delivery charges are shown at checkout.

3. Returns & Refunds
Damaged or incorrect products can be returned within 7 days of delivery. Custom-made items are not refundable.

4. Privacy
We only use your contact details to process orders and respond to inquiries.`,
  },
  returns: {
    title: "Return Policy",
    storageKey: "vyqen_return_policy",
    hint: "How customers can return or exchange products and get refunds.",
    defaultText: `1. Return Window
You may request a return within 7 days of receiving your order.

2. Eligible Items
Products must be unused, in their original packaging, with all tags and accessories. Damaged, defective or incorrect items are always eligible.

3. Non-returnable Items
Custom-made or personalised items, and products marked as final sale, cannot be returned.

4. How to Return
Contact us with your order number and photos of the product. Once approved, we will arrange a pickup or give you instructions to send the item back.

5. Refunds
Approved refunds are processed within 5-7 working days to your original payment method or via mobile banking for cash on delivery orders.`,
  },
  shipping: {
    title: "Shipping Policy",
    storageKey: "vyqen_shipping_policy",
    hint: "Delivery areas, times and charges shown to customers.",
    defaultText: `1. Delivery Areas
We deliver to all districts across Bangladesh.

2. Delivery Time
Inside Dhaka: 2-5 working days.
Outside Dhaka: 3-7 working days.

3. Shipping Charges
Delivery charges are calculated at checkout based on your location and shown before you confirm the order.

4. Order Processing
Orders are processed within 1-2 working days after confirmation. Custom-made items may take longer and you will be informed in advance.

5. Tracking & Delivery Issues
You will be contacted by phone before delivery. If your order is delayed or arrives damaged, please contact us within 24 hours of delivery.`,
  },
  privacy: {
    title: "Privacy Policy",
    storageKey: "vyqen_privacy_policy",
    hint: "What customer data you collect and how it is used and protected.",
    defaultText: `1. Information We Collect
We collect your name, phone number, email address and delivery address when you place an order or send an inquiry.

2. How We Use It
Your information is used only to process orders, arrange delivery, provide support and respond to inquiries.

3. Sharing
We never sell your personal data. Details are shared only with delivery partners and payment providers as needed to fulfil your order.

4. Data Security
We take reasonable steps to protect your information from unauthorised access or disclosure.

5. Your Rights
You can ask us to access, correct or delete your personal information at any time by contacting us.`,
  },
};

function TermsCard({ t }: { t: TermsItem }) {
  const { showToast } = useAdmin();
  const [updateSetting, { isLoading }] = useUpdateSettingMutation();
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(t.title);
  const [content, setContent] = useState(t.content);

  const handleSave = async () => {
    if (!title.trim() || !content.trim()) {
      showToast("Title and content are required", "error");
      return;
    }
    try {
      await updateSetting({
        id: t._id,
        body: { type: t.type, title: title.trim(), content: content.trim() },
      }).unwrap();
      showToast("Updated successfully", "success");
      setEditing(false);
    } catch {
      showToast("Failed to update", "error");
    }
  };

  const handleCancel = () => {
    setTitle(t.title);
    setContent(t.content);
    setEditing(false);
  };

  return (
    <div className="rounded-2xl bg-stone-950/60 border border-stone-800 p-5">
      {editing ? (
        <div className="space-y-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3 py-2 text-sm text-stone-100 focus:outline-none focus:border-orange-500"
          />
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={8}
            className="w-full bg-stone-950/80 border border-stone-800 rounded-xl p-3 text-sm text-stone-100 leading-relaxed focus:outline-none focus:border-orange-500 resize-y"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={handleCancel}
              disabled={isLoading}
              className="px-4 py-2 rounded-xl text-xs text-stone-400 hover:text-stone-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isLoading}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 text-white text-xs font-medium disabled:opacity-60 cursor-pointer"
            >
              {isLoading ? "Saving..." : "Save"}
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h4 className="text-stone-100 text-sm font-medium break-words">{t.title}</h4>
              <p className="text-[11px] text-stone-500 mt-0.5">
                Updated {new Date(t.updatedAt).toLocaleString()}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="px-3 py-1 rounded-lg text-xs border border-orange-500/30 text-orange-300 hover:bg-orange-500/10 cursor-pointer shrink-0"
            >
              Edit
            </button>
          </div>
          <p className="mt-3 text-sm text-stone-300 leading-relaxed whitespace-pre-wrap">
            {t.content}
          </p>
        </>
      )}
    </div>
  );
}

function PolicyList({ policyKey }: { policyKey: PolicyKey }) {
  const cfg = POLICIES[policyKey];
  const { showToast } = useAdmin();
  const { data, isLoading, isError, refetch } = useGetSettingsQuery(policyKey);
  const [createSetting, { isLoading: creating }] = useCreateSettingMutation();
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const items = data?.data ?? [];

  const handleCreate = async () => {
    if (!newTitle.trim() || !newContent.trim()) {
      showToast("Title and content are required", "error");
      return;
    }
    try {
      await createSetting({
        type: policyKey,
        title: newTitle.trim(),
        content: newContent.trim(),
      }).unwrap();
      showToast(`${cfg.title} created`, "success");
      setNewTitle("");
      setNewContent("");
      setAdding(false);
    } catch {
      showToast(`Failed to create ${cfg.title}`, "error");
    }
  };

  return (
    <div className="bg-[#180e07] rounded-3xl border border-orange-500/20 p-6 sm:p-8 space-y-4">
      <div className="flex items-start justify-between gap-3 pb-4 border-b border-orange-500/15">
        <div>
          <h3 className="font-serif text-xl text-stone-100 font-light">{cfg.title}</h3>
          <p className="text-[11px] text-stone-500 mt-0.5">
            {cfg.hint}
          </p>
        </div>
        {!adding && (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 text-white text-xs font-medium cursor-pointer shrink-0"
          >
            + Add
          </button>
        )}
      </div>

      {adding && (
        <div className="rounded-2xl bg-stone-950/60 border border-orange-500/30 p-5 space-y-3">
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Title"
            className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3 py-2 text-sm text-stone-100 focus:outline-none focus:border-orange-500"
          />
          <textarea
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="Content"
            rows={8}
            className="w-full bg-stone-950/80 border border-stone-800 rounded-xl p-3 text-sm text-stone-100 leading-relaxed focus:outline-none focus:border-orange-500 resize-y"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAdding(false)}
              disabled={creating}
              className="px-4 py-2 rounded-xl text-xs text-stone-400 hover:text-stone-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleCreate}
              disabled={creating}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 text-white text-xs font-medium disabled:opacity-60 cursor-pointer"
            >
              {creating ? "Creating..." : "Create"}
            </button>
          </div>
        </div>
      )}

      {isLoading ? (
        <p className="text-sm text-stone-500">Loading...</p>
      ) : isError ? (
        <div className="text-sm text-red-400">
          Failed to load {cfg.title}.{" "}
          <button type="button" onClick={() => refetch()} className="underline cursor-pointer">
            Retry
          </button>
        </div>
      ) : items.length === 0 ? (
        <p className="text-sm text-stone-500">No {cfg.title} found.</p>
      ) : (
        items.map((t) => <TermsCard key={t._id} t={t} />)
      )}
    </div>
  );
}

export function SettingsView() {
  const { showToast } = useAdmin();

  const router = useRouter();
  const dispatch = useAppDispatch();
  const [tab, setTab] = useState<SettingsTab>("profile");

  // Profile (stored with the logged-in user in localStorage).
  // This view only renders client-side after login, so reading storage here is safe.
  const { data: meRes, isLoading: meLoading } = useGetMyProfileQuery();
  const [updateProfile, { isLoading: saving }] = useUpdateMyProfileMutation();
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const me = meRes?.data;
  const [profile, setProfile] = useState<Profile>(() => {
    const u = readJSON<Record<string, string>>(USER_KEY);
    return { name: u?.name || "", email: u?.email || "", phone: u?.phone || "" };
  });
  // Sync from GET /user/get-user-details once it arrives (adjust state during render)
  const [syncedId, setSyncedId] = useState<string | null>(null);
  if (me && syncedId !== me._id) {
    setSyncedId(me._id);
    setProfile({
      name: me.name,
      email: me.email,
      phone: me.phone || "",
    });
  }
  const avatarSrc = imagePreview || resolveImage(me?.image);

  const initials =
    (profile.name || profile.email || "A")
      .split(/[\s@]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join("") || "A";

  const handlePickImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("Please choose an image file", "error");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast("Image must be under 5MB", "error");
      return;
    }
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await updateProfile({
        name: profile.name.trim(),
        phone: profile.phone.trim(),
        image: imageFile,
      }).unwrap();
      const prev = readJSON<Record<string, unknown>>(USER_KEY) || {};
      localStorage.setItem(
        USER_KEY,
        JSON.stringify({ ...prev, ...(res?.data || {}), name: profile.name.trim() })
      );
      setImageFile(null);
      if (imagePreview) URL.revokeObjectURL(imagePreview);
      setImagePreview("");
      showToast("Profile updated", "success");
    } catch {
      showToast("Failed to update profile", "error");
    }
  };

  const handleLogout = () => {
    if (!window.confirm("Log out of the admin dashboard?")) return;
    clearAuth();
    dispatch(baseApi.util.resetApiState());
    router.replace("/login");
  };

  const tabs: { key: SettingsTab; label: string; icon: React.ReactNode }[] = [
    { key: "profile", label: "Profile", icon: <UserIcon className="w-4 h-4" /> },
    { key: "terms", label: "Terms & Conditions", icon: <FileTextIcon className="w-4 h-4" /> },
    { key: "returns", label: "Return Policy", icon: <RefreshCwIcon className="w-4 h-4" /> },
    { key: "shipping", label: "Shipping Policy", icon: <PackageIcon className="w-4 h-4" /> },
    { key: "privacy", label: "Privacy Policy", icon: <ShieldCheckIcon className="w-4 h-4" /> },
    { key: "account", label: "Account", icon: <LogOutIcon className="w-4 h-4" /> },
  ];

  const card = "bg-[#180e07] rounded-3xl border border-orange-500/20 p-6 sm:p-8";

  return (
    <div className="max-w-4xl space-y-6">
      {/* Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-[#180e07] border border-orange-500/20 w-fit max-w-full">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-xl text-xs font-medium flex items-center gap-2 cursor-pointer transition-colors ${
              tab === t.key
                ? "bg-orange-500 text-stone-950"
                : "text-stone-400 hover:text-stone-100 hover:bg-stone-900"
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* PROFILE */}
      {tab === "profile" && (
        <form onSubmit={handleSaveProfile} className={`${card} space-y-6`}>
          <div className="flex items-center gap-5 pb-5 border-b border-orange-500/15">
            <div className="relative shrink-0">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-orange-500 to-amber-600 text-stone-950 flex items-center justify-center font-serif text-3xl overflow-hidden">
                {avatarSrc ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={avatarSrc} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  initials
                )}
              </div>
              <label
                title="Change photo"
                className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-stone-900 border border-orange-500/40 text-orange-300 hover:bg-stone-800 flex items-center justify-center cursor-pointer"
              >
                <ImageIcon className="w-4 h-4" />
                <input type="file" accept="image/*" onChange={handlePickImage} className="hidden" />
              </label>
            </div>
            <div className="min-w-0">
              <h3 className="font-serif text-2xl text-stone-100 font-light truncate">
                {meLoading && !profile.name ? "Loading..." : profile.name || "Administrator"}
              </h3>
              <p className="text-xs text-stone-400 truncate">{profile.email || "No email set"}</p>
              <span className="inline-flex items-center gap-1.5 mt-2 px-2.5 py-0.5 rounded-full bg-emerald-950/70 border border-emerald-500/30 text-[10px] uppercase tracking-wider text-emerald-300">
                <ShieldCheckIcon className="w-3 h-3" /> {me?.role || "Admin"}{me?.verified ? " · Verified" : ""}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <label className="block">
              <span className="text-stone-400 block mb-1.5 text-[11px] uppercase tracking-wider font-mono">Full name</span>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                placeholder="Your name"
                className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-4 py-2.5 text-sm text-stone-100 focus:outline-none focus:border-orange-500"
              />
            </label>
            <label className="block">
              <span className="text-stone-400 block mb-1.5 text-[11px] uppercase tracking-wider font-mono">Email (read only)</span>
              <input
                type="email"
                value={profile.email}
                readOnly
                className="w-full bg-stone-900/60 border border-stone-800 rounded-xl px-4 py-2.5 text-sm text-stone-500 cursor-not-allowed focus:outline-none"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-stone-400 block mb-1.5 text-[11px] uppercase tracking-wider font-mono">Phone number</span>
              <input
                type="tel"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                placeholder="+8801XXXXXXXXX"
                className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-4 py-2.5 text-sm text-stone-100 focus:outline-none focus:border-orange-500"
              />
            </label>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="disabled:opacity-60 px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white text-xs font-medium shadow-lg shadow-orange-600/30 transition-all cursor-pointer"
            >
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>
      )}

      {/* POLICIES */}
      {(tab === "terms" || tab === "returns" || tab === "shipping" || tab === "privacy") && (
        <PolicyList key={tab} policyKey={tab} />
      )}

      {/* ACCOUNT */}
      {tab === "account" && (
        <div className={`${card} border-red-500/20 space-y-4`}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-serif text-lg text-stone-100 font-light">Log out</h3>
              <p className="text-xs text-stone-400 font-light mt-0.5">
                Signed in as <span className="text-stone-200">{profile.email || "admin"}</span>.
                You will need to sign in again to manage the store.
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="px-5 py-2.5 rounded-xl bg-red-950/60 hover:bg-red-900/70 border border-red-500/30 text-red-300 text-xs font-medium flex items-center gap-2 cursor-pointer transition-colors"
            >
              <LogOutIcon className="w-4 h-4" />
              <span>Log out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
