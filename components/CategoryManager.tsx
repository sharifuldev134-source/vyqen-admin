"use client";

import React, { useState } from "react";
import { useAdmin } from "../context/AdminContext";
import { Category } from "../types/admin";
import {
  LayersIcon,
  PlusIcon,
  EditIcon,
  TrashIcon,
  SearchIcon,
  XIcon,
  CheckIcon,
  EyeIcon,
  SparklesIcon,
} from "./Icons";

export function CategoryManager({
  isAddModalOpen,
  setIsAddModalOpen,
}: {
  isAddModalOpen: boolean;
  setIsAddModalOpen: (open: boolean) => void;
}) {
  const {
    categories,
    products,
    addCategory,
    updateCategory,
    deleteCategory,
    toggleCategoryActive,
    searchTerm,
  } = useAdmin();

  const [localSearch, setLocalSearch] = useState("");
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    title: "",
    description: "",
    displayOrder: 1,
    isActive: true,
    image: "",
    accentColor: "#ea580c",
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
    setFormData({
      name: "",
      slug: "",
      title: "",
      description: "",
      displayOrder: categories.length + 1,
      isActive: true,
      image:
        "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80",
      accentColor: "#ea580c",
    });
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
      image: cat.image || "",
      accentColor: cat.accentColor || "#ea580c",
    });
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    addCategory({
      name: formData.name,
      slug:
        formData.slug ||
        formData.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-"),
      title: formData.title,
      description: formData.description,
      displayOrder: Number(formData.displayOrder),
      isActive: formData.isActive,
      image: formData.image,
      accentColor: formData.accentColor,
      designCount: 0,
    });

    setIsAddModalOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory || !formData.name) return;

    updateCategory(editingCategory.id || editingCategory._id, {
      name: formData.name,
      slug: formData.slug,
      title: formData.title,
      description: formData.description,
      displayOrder: Number(formData.displayOrder),
      isActive: formData.isActive,
      image: formData.image,
      accentColor: formData.accentColor,
    });

    setEditingCategory(null);
  };

  const handleConfirmDelete = () => {
    if (!deletingCategory) return;
    deleteCategory(deletingCategory.id || deletingCategory._id);
    setDeletingCategory(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#1a0d06] p-5 rounded-3xl border border-orange-500/20 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-stone-400 font-light">
              Total Categories
            </span>
            <LayersIcon className="w-4 h-4 text-orange-400" />
          </div>
          <p className="font-serif text-3xl font-light text-stone-100 mt-2">
            {categories.length}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">
            Active architectural product lines
          </p>
        </div>

        <div className="bg-[#1a0d06] p-5 rounded-3xl border border-orange-500/20 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-stone-400 font-light">
              Active In Store
            </span>
            <CheckIcon className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="font-serif text-3xl font-light text-stone-100 mt-2">
            {categories.filter((c) => c.isActive).length}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">
            Visible on frontend navigation
          </p>
        </div>

        <div className="bg-[#1a0d06] p-5 rounded-3xl border border-orange-500/20 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-stone-400 font-light">
              Linked Products
            </span>
            <SparklesIcon className="w-4 h-4 text-amber-400" />
          </div>
          <p className="font-serif text-3xl font-light text-stone-100 mt-2">
            {products.length}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">
            Luminaires cataloged across lines
          </p>
        </div>
      </div>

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
          const productCount = getProductCountForCategory(
            category.name,
            category.id || category._id
          );

          return (
            <div
              key={category.id || category._id}
              className={`group relative rounded-3xl overflow-hidden border transition-all duration-300 ${
                category.isActive
                  ? "bg-[#180e07] border-orange-500/20 hover:border-orange-500/50 hover:shadow-xl hover:shadow-orange-950/30"
                  : "bg-stone-950/60 border-stone-800 opacity-75"
              }`}
            >
              {/* Category Cover Image */}
              <div className="relative h-44 w-full overflow-hidden bg-stone-950">
                {category.image ? (
                  <img
                    src={category.image}
                    alt={category.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-stone-900 text-stone-600">
                    <LayersIcon className="w-12 h-12" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#180e07] via-stone-950/40 to-transparent" />

                {/* Status Badge */}
                <div className="absolute top-3 right-3 flex items-center gap-2">
                  <button
                    onClick={() =>
                      toggleCategoryActive(category.id || category._id)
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
                      {category.title || category.slug}
                    </p>
                  </div>

                  <span className="shrink-0 px-2.5 py-1 rounded-xl bg-orange-950/70 border border-orange-500/30 text-orange-300 text-xs font-medium">
                    {productCount} items
                  </span>
                </div>

                <p className="text-xs text-stone-400 font-light line-clamp-2 leading-relaxed">
                  {category.description ||
                    "Curated collection of sculptural lighting designs crafted in atelier."}
                </p>

                {/* Action Buttons */}
                <div className="pt-3 border-t border-orange-500/15 flex items-center justify-between">
                  <span className="text-[11px] text-stone-500">
                    Slug:{" "}
                    <code className="text-stone-400 font-mono">
                      /{category.slug}
                    </code>
                  </span>

                  <div className="flex items-center gap-1.5">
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

      {filteredCategories.length === 0 && (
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
                  placeholder="e.g. Sculptural Chandelier"
                  value={formData.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    setFormData({
                      ...formData,
                      name,
                      slug: name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-"),
                    });
                  }}
                  className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 placeholder-stone-600 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-stone-300 block mb-1.5 font-medium">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    placeholder="sculptural-chandelier"
                    value={formData.slug}
                    onChange={(e) =>
                      setFormData({ ...formData, slug: e.target.value })
                    }
                    className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 placeholder-stone-600 focus:outline-none focus:border-orange-500 font-mono"
                  />
                </div>

                <div>
                  <label className="text-stone-300 block mb-1.5 font-medium">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.displayOrder}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        displayOrder: Number(e.target.value),
                      })
                    }
                    className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 placeholder-stone-600 focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-stone-300 block mb-1.5 font-medium">
                  Curated Subtitle Tagline
                </label>
                <input
                  type="text"
                  placeholder="e.g. Bespoke High-Atrium Fixtures"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 placeholder-stone-600 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="text-stone-300 block mb-1.5 font-medium">
                  Cover Image URL
                </label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={formData.image}
                  onChange={(e) =>
                    setFormData({ ...formData, image: e.target.value })
                  }
                  className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 placeholder-stone-600 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="text-stone-300 block mb-1.5 font-medium">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Detailed description of this lighting collection..."
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full bg-stone-950/80 border border-stone-800 rounded-xl p-3 text-stone-100 placeholder-stone-600 focus:outline-none focus:border-orange-500 resize-none"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="categoryActive"
                  checked={formData.isActive}
                  onChange={(e) =>
                    setFormData({ ...formData, isActive: e.target.checked })
                  }
                  className="w-4 h-4 rounded text-orange-600 bg-stone-900 border-stone-700 focus:ring-0 focus:outline-none"
                />
                <label
                  htmlFor="categoryActive"
                  className="text-stone-300 text-xs font-medium cursor-pointer"
                >
                  Make Category Immediately Active & Visible on Website
                </label>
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
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-medium text-xs shadow-lg shadow-orange-600/30 transition-all cursor-pointer"
                >
                  Create Category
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-stone-300 block mb-1.5 font-medium">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) =>
                      setFormData({ ...formData, slug: e.target.value })
                    }
                    className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 font-mono focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="text-stone-300 block mb-1.5 font-medium">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.displayOrder}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        displayOrder: Number(e.target.value),
                      })
                    }
                    className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-stone-300 block mb-1.5 font-medium">
                  Curated Subtitle Tagline
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="text-stone-300 block mb-1.5 font-medium">
                  Cover Image URL
                </label>
                <input
                  type="url"
                  value={formData.image}
                  onChange={(e) =>
                    setFormData({ ...formData, image: e.target.value })
                  }
                  className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="text-stone-300 block mb-1.5 font-medium">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full bg-stone-950/80 border border-stone-800 rounded-xl p-3 text-stone-100 focus:outline-none focus:border-orange-500 resize-none"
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
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-medium text-xs shadow-lg shadow-orange-600/30 transition-all cursor-pointer"
                >
                  Save Changes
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
    </div>
  );
}
