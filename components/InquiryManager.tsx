"use client";

import React, { useState } from "react";
import { useAdmin } from "../context/AdminContext";
import { useGetInquiryQuery } from "../redux/api/adminApi";
import { ContactInquiry, InquiryStatus } from "../types/admin";
import {
  MessageSquareIcon,
  SearchIcon,
  PhoneIcon,
  MailIcon,
  CheckIcon,
  TrashIcon,
  EyeIcon,
  ClockIcon,
  XIcon,
  ExternalLinkIcon,
  EditIcon,
  SparklesIcon,
} from "./Icons";

export function InquiryManager() {
  const {
    inquiries,
    updateInquiryStatus,
    updateInquiryNotes,
    deleteInquiry,
    searchTerm,
  } = useAdmin();

  const [localSearch, setLocalSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedInquiry, setActiveInquiry] = useState<ContactInquiry | null>(
    null
  );
  // Fetch full details from /contactus/get-single/:id; show list copy until it arrives
  const { data: detailRes } = useGetInquiryQuery(
    selectedInquiry?.id || selectedInquiry?._id || "",
    { skip: !selectedInquiry }
  );
  const activeInquiry: ContactInquiry | null = selectedInquiry
    ? detailRes?.data && detailRes.data._id === selectedInquiry._id
      ? { ...selectedInquiry, ...detailRes.data, id: detailRes.data._id }
      : selectedInquiry
    : null;
  const [deletingInquiry, setDeletingInquiry] = useState<ContactInquiry | null>(
    null
  );
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [notesText, setNotesText] = useState("");

  const query = (localSearch || searchTerm).toLowerCase();

  const filteredInquiries = inquiries.filter((inq) => {
    const matchesSearch =
      inq.name.toLowerCase().includes(query) ||
      inq.phone.toLowerCase().includes(query) ||
      (inq.email && inq.email.toLowerCase().includes(query)) ||
      inq.description.toLowerCase().includes(query);

    const matchesStatus =
      selectedStatus === "all" || inq.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: InquiryStatus) => {
    switch (status) {
      case "new":
        return "bg-amber-950/80 border-amber-500/40 text-amber-300";
      case "contacted":
        return "bg-blue-950/80 border-blue-500/40 text-blue-300";
      case "resolved":
        return "bg-emerald-950/80 border-emerald-500/40 text-emerald-300";
    }
  };

  const cleanPhoneForWhatsApp = (phone: string) => {
    const digits = phone.replace(/[^0-9]/g, "");
    if (digits.startsWith("880")) return digits;
    if (digits.startsWith("0")) return `88${digits}`;
    return `880${digits}`;
  };

  const handleSaveNotes = (id: string) => {
    updateInquiryNotes(id, notesText);
    setEditingNotesId(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Inquiry KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-[#1a0d06] p-4 sm:p-5 rounded-3xl border border-orange-500/20 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-stone-400 font-light">
              Total Inquiries
            </span>
            <MessageSquareIcon className="w-4 h-4 text-orange-400" />
          </div>
          <p className="font-serif text-2xl sm:text-3xl font-light text-stone-100 mt-2">
            {inquiries.length}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">
            From "Get In Touch" section
          </p>
        </div>

        <div className="bg-[#1a0d06] p-4 sm:p-5 rounded-3xl border border-orange-500/20 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-stone-400 font-light">
              New / Uncontacted
            </span>
            <ClockIcon className="w-4 h-4 text-amber-400" />
          </div>
          <p className="font-serif text-2xl sm:text-3xl font-light text-amber-300 mt-2">
            {inquiries.filter((i) => i.status === "new").length}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">Requires follow-up</p>
        </div>

        <div className="bg-[#1a0d06] p-4 sm:p-5 rounded-3xl border border-orange-500/20 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-stone-400 font-light">
              In Dialogue
            </span>
            <PhoneIcon className="w-4 h-4 text-blue-400" />
          </div>
          <p className="font-serif text-2xl sm:text-3xl font-light text-blue-300 mt-2">
            {inquiries.filter((i) => i.status === "contacted").length}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">Client contacted</p>
        </div>

        <div className="bg-[#1a0d06] p-4 sm:p-5 rounded-3xl border border-orange-500/20 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-stone-400 font-light">
              Resolved & Quoted
            </span>
            <CheckIcon className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="font-serif text-2xl sm:text-3xl font-light text-emerald-300 mt-2">
            {inquiries.filter((i) => i.status === "resolved").length}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">Completed inquiries</p>
        </div>
      </div>

      {/* Filter and Control Bar */}
      <div className="bg-[#1a0d06] p-4 rounded-3xl border border-orange-500/20 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <SearchIcon className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            placeholder="Search inquiries, names, emails, phone..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="w-full bg-stone-950/70 border border-stone-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-stone-200 placeholder-stone-500 focus:outline-none focus:border-orange-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full sm:w-auto bg-stone-950/70 border border-stone-800 rounded-2xl px-3.5 py-2.5 text-xs text-stone-300 focus:outline-none focus:border-orange-500 cursor-pointer"
          >
            <option value="all">All Statuses ({inquiries.length})</option>
            <option value="new">
              New ({inquiries.filter((i) => i.status === "new").length})
            </option>
            <option value="contacted">
              Contacted (
              {inquiries.filter((i) => i.status === "contacted").length})
            </option>
            <option value="resolved">
              Resolved (
              {inquiries.filter((i) => i.status === "resolved").length})
            </option>
          </select>
        </div>
      </div>

      {/* Inquiries Cards List */}
      <div className="space-y-4">
        {filteredInquiries.map((inq) => {
          const waPhone = cleanPhoneForWhatsApp(inq.phone);

          return (
            <div
              key={inq.id || inq._id}
              className={`rounded-3xl p-5 sm:p-6 border transition-all duration-300 ${
                inq.status === "new"
                  ? "bg-[#1d0e06] border-orange-500/40 shadow-lg shadow-orange-950/30"
                  : "bg-[#180e07] border-orange-500/15 hover:border-orange-500/30"
              }`}
            >
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-4 border-b border-orange-500/15">
                {/* Client Basic Details */}
                <div className="flex items-start sm:items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-orange-950/70 border border-orange-500/30 flex items-center justify-center text-orange-400 font-serif text-lg font-bold shrink-0">
                    {inq.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-serif text-lg text-stone-100 font-normal">
                        {inq.name}
                      </h3>
                      {inq.status === "new" && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500 text-stone-950 text-[10px] font-bold uppercase tracking-wider animate-pulse">
                          New Request
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-stone-400 mt-0.5">
                      Received on{" "}
                      {new Date(inq.createdAt).toLocaleDateString("en-US", {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>

                {/* Quick Communication Actions + Status Selector */}
                <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
                  {/* WhatsApp Quick Action */}
                  <a
                    href={`https://wa.me/${waPhone}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/70 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-1.5 transition-colors"
                  >
                    <PhoneIcon className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>

                  {/* Direct Call */}
                  <a
                    href={`tel:${inq.phone}`}
                    className="px-3 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-300 text-xs flex items-center gap-1.5 transition-colors"
                  >
                    <PhoneIcon className="w-3.5 h-3.5" />
                    <span>{inq.phone}</span>
                  </a>

                  {/* Direct Email */}
                  {inq.email && (
                    <a
                      href={`mailto:${inq.email}?subject=Vyqen%20Inquiry`}
                      className="px-3 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-300 text-xs flex items-center gap-1.5 transition-colors"
                    >
                      <MailIcon className="w-3.5 h-3.5" />
                      <span>Email</span>
                    </a>
                  )}

                  {/* Status Dropdown */}
                  <select
                    value={inq.status}
                    onChange={(e) =>
                      updateInquiryStatus(
                        inq.id || inq._id,
                        e.target.value as InquiryStatus
                      )
                    }
                    className={`text-[11px] font-semibold uppercase tracking-wider px-3 py-1.5 rounded-xl border cursor-pointer focus:outline-none ${getStatusBadge(
                      inq.status
                    )}`}
                  >
                    <option value="new" className="bg-stone-900 text-stone-100">
                      New
                    </option>
                    <option
                      value="contacted"
                      className="bg-stone-900 text-stone-100"
                    >
                      Contacted
                    </option>
                    <option
                      value="resolved"
                      className="bg-stone-900 text-stone-100"
                    >
                      Resolved
                    </option>
                  </select>

                  {/* Delete */}
                  <button
                    onClick={() => setDeletingInquiry(inq)}
                    className="p-2 rounded-xl bg-stone-900 hover:bg-red-950/50 text-stone-400 hover:text-red-400 border border-red-500/20 transition-colors cursor-pointer"
                    title="Delete Inquiry"
                  >
                    <TrashIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Message Description */}
              <div className="py-3.5 space-y-1.5">
                <span className="text-[10px] uppercase tracking-widest text-orange-400/80 font-mono">
                  Client Message / Spatial Specification:
                </span>
                <p className="text-xs text-stone-200 font-light leading-relaxed bg-stone-950/60 p-4 rounded-2xl border border-stone-900">
                  "{inq.description}"
                </p>
              </div>

              {/* Internal Admin Notes */}
              <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                {editingNotesId === (inq.id || inq._id) ? (
                  <div className="w-full flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Add private note for atelier staff..."
                      value={notesText}
                      onChange={(e) => setNotesText(e.target.value)}
                      className="flex-1 bg-stone-950 border border-orange-500/40 rounded-xl px-3 py-1.5 text-xs text-stone-100 focus:outline-none"
                    />
                    <button
                      onClick={() => handleSaveNotes(inq.id || inq._id)}
                      className="px-3 py-1.5 rounded-xl bg-orange-600 text-white text-xs cursor-pointer"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingNotesId(null)}
                      className="px-3 py-1.5 rounded-xl bg-stone-800 text-stone-300 text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-stone-400 text-[11px]">
                    <span className="text-orange-400/70 font-medium">
                      Atelier Note:
                    </span>
                    <span>
                      {inq.adminNotes || "No notes added yet for this client."}
                    </span>
                    <button
                      onClick={() => {
                        setEditingNotesId(inq.id || inq._id);
                        setNotesText(inq.adminNotes || "");
                      }}
                      className="text-orange-400 hover:text-orange-300 underline cursor-pointer ml-1"
                    >
                      Edit
                    </button>
                  </div>
                )}

                <button
                  onClick={() => setActiveInquiry(inq)}
                  className="text-stone-400 hover:text-stone-200 text-xs flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <EyeIcon className="w-3.5 h-3.5 text-orange-400" />
                  <span>View Full Details</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredInquiries.length === 0 && (
        <div className="p-12 text-center bg-[#180e07] rounded-3xl border border-orange-500/20 space-y-3">
          <MessageSquareIcon className="w-10 h-10 text-stone-600 mx-auto" />
          <h4 className="text-base text-stone-300 font-serif">
            No inquiries found
          </h4>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            Try adjusting your search criteria or status filter.
          </p>
        </div>
      )}

      {/* ===================== INQUIRY DETAILS MODAL ===================== */}
      {activeInquiry && (
        <div className="fixed inset-0 bg-stone-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#190e07] border border-orange-500/30 rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-orange-500/20">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-orange-400 font-mono">
                  Concierge Submission
                </span>
                <h3 className="font-serif text-2xl text-stone-100 font-light">
                  {activeInquiry.name}
                </h3>
              </div>
              <button
                onClick={() => setActiveInquiry(null)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-200 hover:bg-stone-800"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-stone-950/70 border border-orange-500/15 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 text-stone-300">
                <div>
                  <span className="text-stone-500 block text-[10px]">Phone</span>
                  <a
                    href={`tel:${activeInquiry.phone}`}
                    className="text-orange-300 font-medium hover:underline"
                  >
                    {activeInquiry.phone}
                  </a>
                </div>
                <div>
                  <span className="text-stone-500 block text-[10px]">Email</span>
                  {activeInquiry.email ? (
                    <a
                      href={`mailto:${activeInquiry.email}`}
                      className="text-stone-200 hover:underline"
                    >
                      {activeInquiry.email}
                    </a>
                  ) : (
                    <span className="text-stone-500">N/A</span>
                  )}
                </div>
                <div className="col-span-2">
                  <span className="text-stone-500 block text-[10px]">
                    Date Received
                  </span>
                  <span>{new Date(activeInquiry.createdAt).toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="space-y-1 text-xs">
              <span className="text-stone-400 font-medium">Message Body:</span>
              <div className="p-4 rounded-2xl bg-stone-950/70 border border-stone-800 text-stone-200 leading-relaxed font-light">
                {activeInquiry.description}
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between border-t border-stone-800">
              <a
                href={`https://wa.me/${cleanPhoneForWhatsApp(
                  activeInquiry.phone
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium flex items-center gap-1.5 shadow-lg shadow-emerald-600/25"
              >
                <PhoneIcon className="w-4 h-4" />
                <span>Open in WhatsApp</span>
              </a>

              <button
                onClick={() => setActiveInquiry(null)}
                className="px-6 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-200 text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== DELETE CONFIRM MODAL ===================== */}
      {deletingInquiry && (
        <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#190e07] border border-red-500/30 rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-4 shadow-2xl text-center">
            <div className="w-12 h-12 rounded-2xl bg-red-950/80 border border-red-500/40 flex items-center justify-center text-red-400 mx-auto">
              <TrashIcon className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <h3 className="font-serif text-xl text-stone-100">
                Delete Client Inquiry?
              </h3>
              <p className="text-xs text-stone-400">
                Are you sure you want to remove the message from{" "}
                <strong className="text-orange-300">
                  {deletingInquiry.name}
                </strong>
                ?
              </p>
            </div>

            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                onClick={() => setDeletingInquiry(null)}
                className="px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 text-xs transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  deleteInquiry(deletingInquiry.id || deletingInquiry._id);
                  setDeletingInquiry(null);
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
