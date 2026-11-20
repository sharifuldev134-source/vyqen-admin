"use client";

import React, { useState } from "react";
import { useAdmin } from "../context/AdminContext";
import {
  useGetCategoriesQuery,
  useGetCategoryQuery,
  useUpdateCategoryMutation,
  useCreateCategoryMutation,
} from "../redux/api/adminApi";
import { Category } from "../types/admin";
import { Spinner } from "./Spinner";
import {
  LayersIcon,
  PlusIcon,
  EditIcon,
  EyeIcon,
  TrashIcon,
  SearchIcon,
  XIcon,
} from "./Icons";

export function CategoryManager({
  isAddModalOpen,
  setIsAddModalOpen,
}: {
  isAddModalOpen: boolean;
  setIsAddModalOpen: (open: boolean) => void;
}) {
  const { data: categoriesRes, isLoading, isError, refetch } =
    useGetCategoriesQuery();
  const categories: Category[] = (categoriesRes?.data ?? []).map((c: Category) => ({
    ...c,
    id: c._id,
    isActive: c.isActive ?? true,
  }));
  const {
    products,
    deleteCategory,
    showToast,
    searchTerm,
  } = useAdmin();

  const [localSearch, setLocalSearch] = useState("");
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [updateCategoryApi, { isLoading: isUpdating }] =
    useUpdateCategoryMutation();
  const [createCategoryApi, { isLoading: isCreating }] =
    useCreateCategoryMutation();
  const [addForm, setAddForm] = useState({ name: "", type: "" });
  const [viewingId, setViewingId] = useState<string | null>(null);
  const {
    data: detailRes,
    isFetching: detailLoading,
    isError: detailError,
  } = useGetCategoryQuery(viewingId ?? "", { skip: !viewingId });
  const detail = detailRes?.data;

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    title: "",
    description: "",
    displayOrder: 1,
    isActive: true,
  });

  const query = (localSearch || searchTerm).toLowerCase();
  const filteredCategories = categories.filter(
    (c) =>
      c.name.toLowerCase().includes(query) ||
      (c.title && c.title.toLowerCase().includes(query)) ||
      (c.description && c.description.toLowerCase().includes(query))
  );

  const getProductCountForCategory = (catName: string, catId: string) => {
    return products.filter(
      (p) =>
        p.category?.toLowerCase() === catName.toLowerCase() ||
        p.categoryId === catId
    ).length;
  };

  const handleOpenAdd = () => {
    setAddForm({ name: "", type: "" });
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (cat: Category) => {
    setEditingCategory(cat);
    setFormData({
      name: cat.name,
      slug: cat.slug || cat.name.toLowerCase().replace(/\s+/g, "-"),
      title: cat.title || "",
      description: cat.description || "",
      displayOrder: cat.displayOrder || 1,
      isActive: cat.isActive,
    });
  };

  const handleSaveAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = addForm.name.trim();
    if (!name) return;
    const type = addForm.type.trim();

    try {
      await createCategoryApi({ name, ...(type && { type }) }).unwrap();
      showToast(`Category "${name}" added successfully`);
      setIsAddModalOpen(false);
    } catch (err) {
      const msg = (err as { data?: { message?: string } })?.data?.message;
      showToast(msg || "Failed to create category", "error");
    }
  };

  const saveUpdate = async (
    id: string,
    body: { name?: string; displayOrder?: number; isActive?: boolean },
    successMsg: string
  ) => {
    try {
      await updateCategoryApi({ id, body }).unwrap();
      showToast(successMsg);
      return true;
    } catch (err) {
      const msg = (err as { data?: { message?: string } })?.data?.message;
      showToast(msg || "Failed to update category", "error");
      return false;
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory || !formData.name) return;

    const ok = await saveUpdate(
      editingCategory.id || editingCategory._id,
      {
        name: formData.name,
        isActive: formData.isActive,
      },
      "Category updated successfully"
    );
    if (ok) setEditingCategory(null);
  };

  const handleConfirmDelete = () => {
    if (!deletingCategory) return;
    deleteCategory(deletingCategory.id || deletingCategory._id);
    setDeletingCategory(null);
  };

  return (
    <div className="space-y-6">
      {/* Control Bar */}
      <div className="bg-[#1a0d06] p-4 rounded-3xl border border-orange-500/20 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <SearchIcon className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            placeholder="Search category name or description..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="w-full bg-stone-950/70 border border-stone-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-stone-200 placeholder-stone-500 focus:outline-none focus:border-orange-500"
          />
        </div>

        <button
          onClick={handleOpenAdd}
          className="w-full sm:w-auto px-5 py-2.5 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white text-xs font-medium flex items-center justify-center gap-2 shadow-lg shadow-orange-600/25 transition-all cursor-pointer"
        >
          <PlusIcon className="w-4 h-4" />
          <span>Add New Category</span>
        </button>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredCategories.map((category) => {
          const productCount =
            category.designCount ??
            getProductCountForCategory(category.name, category.id || category._id);

          return (
            <div
              key={category.id || category._id}
              className={`group relative rounded-3xl overflow-hidden border transition-all duration-300 ${
                category.isActive
                  ? "bg-[#180e07] border-orange-500/20 hover:border-orange-500/50 hover:shadow-xl hover:shadow-orange-950/30"
                  : "bg-stone-950/60 border-stone-800 opacity-75"
              }`}
            >
              <div className="relative h-16 w-full bg-gradient-to-br from-orange-950/60 to-stone-950">
                {/* Status Badge */}
                <div className="absolute top-3 right-3 flex items-center gap-2">
                  <button
                    onClick={() =>
                      saveUpdate(
                        category.id || category._id,
                        { isActive: !category.isActive },
                        `Category "${category.name}" ${
                          category.isActive ? "hidden" : "activated"
                        }`
                      )
                    }
                    className={`px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wider uppercase border backdrop-blur-md cursor-pointer transition-colors ${
                      category.isActive
                        ? "bg-emerald-950/80 border-emerald-500/40 text-emerald-300"
                        : "bg-stone-900/80 border-stone-700 text-stone-400"
                    }`}
                  >
                    {category.isActive ? "Active" : "Hidden"}
                  </button>
                </div>

                {/* Display Order Pill */}
                <div className="absolute top-3 left-3 px-2 py-0.5 rounded-md bg-stone-950/80 border border-stone-800 text-[10px] text-stone-400 font-mono">
                  Order #{category.displayOrder ?? 1}
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-lg font-normal text-stone-100 group-hover:text-orange-300 transition-colors">
                      {category.name}
                    </h3>
                    <p className="text-xs text-orange-400/90 font-light mt-0.5">
                      {category.type || "general"}
                    </p>
                  </div>

                  <span className="shrink-0 px-2.5 py-1 rounded-xl bg-orange-950/70 border border-orange-500/30 text-orange-300 text-xs font-medium">
                    {productCount} items
                  </span>
                </div>

                {/* Action Buttons */}
                <div className="pt-3 border-t border-orange-500/15 flex items-center justify-between">
                  <span className="text-[11px] text-stone-500">
                    Updated:{" "}
                    <span className="text-stone-400">
                      {category.updatedAt
                        ? new Date(category.updatedAt).toLocaleDateString()
                        : "-"}
                    </span>
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setViewingId(category.id || category._id)}
                      className="p-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-orange-300 border border-orange-500/15 transition-colors cursor-pointer"
                      title="View Details"
                    >
                      <EyeIcon className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => handleOpenEdit(category)}
                      className="p-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-orange-300 border border-orange-500/15 transition-colors cursor-pointer"
                      title="Edit Category"
                    >
                      <EditIcon className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => setDeletingCategory(category)}
                      className="p-2 rounded-xl bg-stone-900 hover:bg-red-950/50 text-stone-400 hover:text-red-400 border border-red-500/20 transition-colors cursor-pointer"
                      title="Delete Category"
                    >
                      <TrashIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {isLoading && <Spinner label="Loading categories..." />}
      {isError && (
        <p className="text-center text-xs text-red-400">
          Failed to load categories.{" "}
          <button onClick={() => refetch()} className="underline cursor-pointer">
            Retry
          </button>
        </p>
      )}

      {!isLoading && !isError && filteredCategories.length === 0 && (
        <div className="p-12 text-center bg-[#180e07] rounded-3xl border border-orange-500/20 space-y-3">
          <LayersIcon className="w-10 h-10 text-stone-600 mx-auto" />
          <h4 className="text-base text-stone-300 font-serif">
            No categories found
          </h4>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            Try adjusting your search query or create a new category to get
            started.
          </p>
        </div>
      )}

      {/* ===================== ADD MODAL ===================== */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#190e07] border border-orange-500/30 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between pb-3 border-b border-orange-500/20">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-orange-600/20 border border-orange-500/30 flex items-center justify-center text-orange-400">
                  <PlusIcon className="w-4 h-4" />
                </div>
                <h3 className="font-serif text-lg text-stone-100 font-light">
                  Add New Category
                </h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-200 hover:bg-stone-800"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAdd} className="space-y-4 text-xs">
              <div>
                <label className="text-stone-300 block mb-1.5 font-medium">
                  Category Name *
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Gaming Console"
                  value={addForm.name}
                  onChange={(e) =>
                    setAddForm({ ...addForm, name: e.target.value })
                  }
                  className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 placeholder-stone-600 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="text-stone-300 block mb-1.5 font-medium">
                  Type <span className="text-stone-500 font-normal">(optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. gaming"
                  value={addForm.type}
                  onChange={(e) =>
                    setAddForm({ ...addForm, type: e.target.value })
                  }
                  className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 placeholder-stone-600 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-stone-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-medium text-xs shadow-lg shadow-orange-600/30 transition-all cursor-pointer disabled:opacity-60"
                >
                  {isCreating ? "Creating..." : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================== EDIT MODAL ===================== */}
      {editingCategory && (
        <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#190e07] border border-orange-500/30 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between pb-3 border-b border-orange-500/20">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-orange-600/20 border border-orange-500/30 flex items-center justify-center text-orange-400">
                  <EditIcon className="w-4 h-4" />
                </div>
                <h3 className="font-serif text-lg text-stone-100 font-light">
                  Edit Category: {editingCategory.name}
                </h3>
              </div>
              <button
                onClick={() => setEditingCategory(null)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-200 hover:bg-stone-800"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
              <div>
                <label className="text-stone-300 block mb-1.5 font-medium">
                  Category Name *
                </label>
                <input
                  required
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 placeholder-stone-600 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="categoryActiveEdit"
                  checked={formData.isActive}
                  onChange={(e) =>
                    setFormData({ ...formData, isActive: e.target.checked })
                  }
                  className="w-4 h-4 rounded text-orange-600 bg-stone-900 border-stone-700"
                />
                <label
                  htmlFor="categoryActiveEdit"
                  className="text-stone-300 text-xs font-medium cursor-pointer"
                >
                  Active & Visible in Atelier Store
                </label>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-stone-800">
                <button
                  type="button"
                  onClick={() => setEditingCategory(null)}
                  className="px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-medium text-xs shadow-lg shadow-orange-600/30 transition-all cursor-pointer"
                >
                  {isUpdating ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================== DELETE CONFIRM MODAL ===================== */}
      {deletingCategory && (
        <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#190e07] border border-red-500/30 rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-red-950/80 border border-red-500/40 flex items-center justify-center text-red-400 mx-auto">
              <TrashIcon className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="font-serif text-xl text-stone-100">
                Delete Category?
              </h3>
              <p className="text-xs text-stone-400">
                Are you sure you want to remove{" "}
                <strong className="text-orange-300">
                  {deletingCategory.name}
                </strong>
                ?
              </p>
            </div>

            {getProductCountForCategory(
              deletingCategory.name,
              deletingCategory.id || deletingCategory._id
            ) > 0 && (
              <div className="p-3 rounded-2xl bg-amber-950/40 border border-amber-500/30 text-amber-300 text-xs text-center">
                ⚠️ Warning:{" "}
                {getProductCountForCategory(
                  deletingCategory.name,
                  deletingCategory.id || deletingCategory._id
                )}{" "}
                products are currently listed under this category!
              </div>
            )}

            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                onClick={() => setDeletingCategory(null)}
                className="px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 text-xs transition-colors"
              >
                Keep Category
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-medium text-xs shadow-lg shadow-red-600/30 transition-all cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== DETAILS MODAL ===================== */}
      {viewingId && (
        <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#190e07] border border-orange-500/30 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-orange-500/20">
              <h3 className="font-serif text-lg text-stone-100 font-light">
                Category Details
              </h3>
              <button
                onClick={() => setViewingId(null)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-200 hover:bg-stone-800"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>

            {detailLoading && (
              <p className="text-xs text-stone-500">Loading...</p>
            )}
            {detailError && (
              <p className="text-xs text-red-400">Failed to load category.</p>
            )}
            {detail && !detailLoading && (
              <dl className="text-xs space-y-2.5">
                {[
                  ["Name", detail.name],
                  ["Type", detail.type || "general"],
                  ["Items", detail.designCount ?? 0],
                  ["Display Order", detail.displayOrder ?? 0],
                  ["Status", detail.isActive ? "Active" : "Hidden"],
                  ["ID", detail._id],
                  [
                    "Created",
                    detail.createdAt
                      ? new Date(detail.createdAt).toLocaleString()
                      : "-",
                  ],
                  [
                    "Updated",
                    detail.updatedAt
                      ? new Date(detail.updatedAt).toLocaleString()
                      : "-",
                  ],
                ].map(([k, v]) => (
                  <div
                    key={k as string}
                    className="flex justify-between gap-4 border-b border-stone-800/70 pb-2"
                  >
                    <dt className="text-stone-500">{k}</dt>
                    <dd className="text-stone-200 text-right break-all">{v}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
