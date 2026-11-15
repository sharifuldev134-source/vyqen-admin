"use client";

import React, { useState } from "react";
import { useAdmin } from "../context/AdminContext";
import { Product } from "../types/admin";
import { ProductImageUploader } from "./ProductImageUploader";
import {
  PackageIcon,
  PlusIcon,
  EditIcon,
  TrashIcon,
  EyeIcon,
  SearchIcon,
  FilterIcon,
  XIcon,
  CheckIcon,
  SparklesIcon,
  LampIcon,
  ClockIcon,
} from "./Icons";

export function ProductManager({
  isAddModalOpen,
  setIsAddModalOpen,
}: {
  isAddModalOpen: boolean;
  setIsAddModalOpen: (open: boolean) => void;
}) {
  const {
    products,
    categories,
    addProduct,
    updateProduct,
    deleteProduct,
    toggleProductStock,
    searchTerm,
    showToast,
  } = useAdmin();

  const [localSearch, setLocalSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedStock, setSelectedStock] = useState<string>("all");
  const [selectedBadge, setSelectedBadge] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");

  // Modals & Drawers
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [previewProduct, setPreviewProduct] = useState<Product | null>(null);
  const [activePreviewImg, setActivePreviewImg] = useState<string>("");

  // Form State
  const initialFormState = {
    title: "",
    sku: "",
    category: categories[0]?.name || "Table Lamp",
    badge: "" as any,
    price: 350,
    originalPrice: 420,
    inStock: true,
    stockStatusText: "In Stock (Ready to dispatch)",
    stockQuantity: 10,
    images: [] as string[],
    image: "",
    secondaryImage: "",
    shortDescription: "",
    fullDescription: "",
    output: "650 lm",
    power: "6W Integrated Warm LED",
    craft: "Mouth-blown Amber Glass, Aged Brushed Brass",
    dimensions: "H 38cm × W 24cm × D 24cm",
    warranty: "5y Warranty",
    isInsured: true,
    designer: "Studio Vyqen",
    featuresStr:
      "Smooth capacitive 3-step touch dimming\nHand-turned solid brass base\n95+ High CRI for natural ambient warmth",
  };

  const [formData, setFormData] = useState(initialFormState);

  // Filtering
  const query = (localSearch || searchTerm).toLowerCase();
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(query) ||
      (p.sku && p.sku.toLowerCase().includes(query)) ||
      (p.category && p.category.toLowerCase().includes(query)) ||
      (p.designer && p.designer.toLowerCase().includes(query));

    const matchesCategory =
      selectedCategory === "all" ||
      p.category?.toLowerCase() === selectedCategory.toLowerCase();

    const matchesStock =
      selectedStock === "all" ||
      (selectedStock === "in_stock" ? p.inStock : !p.inStock);

    const matchesBadge =
      selectedBadge === "all" ||
      (selectedBadge === "none" ? !p.badge : p.badge === selectedBadge);

    return matchesSearch && matchesCategory && matchesStock && matchesBadge;
  });

  const handleOpenAdd = () => {
    setFormData(initialFormState);
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (prod: Product) => {
    setEditingProduct(prod);
    const existingImages: string[] = [];
    if (prod.images && Array.isArray(prod.images)) {
      prod.images.forEach((img) => {
        if (img && !existingImages.includes(img)) existingImages.push(img);
      });
    }
    if (prod.image && !existingImages.includes(prod.image)) {
      existingImages.unshift(prod.image);
    }
    if (prod.secondaryImage && !existingImages.includes(prod.secondaryImage)) {
      existingImages.push(prod.secondaryImage);
    }
    const finalImages = existingImages.slice(0, 3);

    setFormData({
      title: prod.title || prod.name,
      sku: prod.sku || "",
      category: prod.category || categories[0]?.name || "Table Lamp",
      badge: prod.badge || "",
      price: prod.price,
      originalPrice: prod.originalPrice || 0,
      inStock: prod.inStock,
      stockStatusText:
        prod.stockStatusText ||
        (prod.inStock
          ? "In Stock (Ready to dispatch)"
          : "Out of Stock (Crafting in atelier)"),
      stockQuantity: prod.stockQuantity ?? 10,
      images: finalImages,
      image: finalImages[0] || "",
      secondaryImage: finalImages[1] || finalImages[0] || "",
      shortDescription: prod.shortDescription || "",
      fullDescription: prod.fullDescription || prod.description || "",
      output: prod.specifications?.output || "650 lm",
      power: prod.specifications?.power || "6W Integrated LED",
      craft: prod.specifications?.craft || "Mouth-blown Glass & Brass",
      dimensions: prod.specifications?.dimensions || "H 38cm × W 24cm",
      warranty: prod.specifications?.warranty || "5y Warranty",
      isInsured: prod.specifications?.isInsured ?? true,
      designer: prod.designer || "Studio Vyqen",
      featuresStr: (prod.features || []).join("\n"),
    });
  };

  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title) return;

    if (!formData.images || formData.images.length === 0) {
      showToast(
        "Please upload at least 1 image for the luminaire from your PC (max 3).",
        "error"
      );
      return;
    }

    const primaryImg = formData.images[0] || "";
    const secondaryImg = formData.images[1] || primaryImg;

    const features = formData.featuresStr
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const matchedCat = categories.find(
      (c) => c.name.toLowerCase() === formData.category.toLowerCase()
    );

    addProduct({
      title: formData.title,
      name: formData.title,
      sku:
        formData.sku ||
        `VYQ-${formData.category.slice(0, 3).toUpperCase()}-${Math.floor(
          100 + Math.random() * 900
        )}`,
      category: formData.category,
      categoryId: matchedCat?.id || matchedCat?._id,
      badge: formData.badge || undefined,
      price: Number(formData.price),
      originalPrice: formData.originalPrice
        ? Number(formData.originalPrice)
        : undefined,
      inStock: formData.inStock,
      stockStatusText: formData.stockStatusText,
      stockQuantity: Number(formData.stockQuantity),
      image: primaryImg,
      secondaryImage: secondaryImg,
      images: formData.images,
      gallery: formData.images,
      shortDescription: formData.shortDescription,
      fullDescription: formData.fullDescription,
      specifications: {
        output: formData.output,
        power: formData.power,
        craft: formData.craft,
        dimensions: formData.dimensions,
        warranty: formData.warranty,
        isInsured: formData.isInsured,
      },
      features,
      designer: formData.designer,
      rating: 5.0,
      reviewsCount: 1,
    });

    setIsAddModalOpen(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !formData.title) return;

    if (!formData.images || formData.images.length === 0) {
      showToast(
        "Please upload at least 1 image for the luminaire from your PC (max 3).",
        "error"
      );
      return;
    }

    const primaryImg = formData.images[0] || "";
    const secondaryImg = formData.images[1] || primaryImg;

    const features = formData.featuresStr
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const matchedCat = categories.find(
      (c) => c.name.toLowerCase() === formData.category.toLowerCase()
    );

    updateProduct(editingProduct.id || editingProduct._id, {
      title: formData.title,
      name: formData.title,
      sku: formData.sku,
      category: formData.category,
      categoryId: matchedCat?.id || matchedCat?._id,
      badge: formData.badge || undefined,
      price: Number(formData.price),
      originalPrice: formData.originalPrice
        ? Number(formData.originalPrice)
        : undefined,
      inStock: formData.inStock,
      stockStatusText: formData.stockStatusText,
      stockQuantity: Number(formData.stockQuantity),
      image: primaryImg,
      secondaryImage: secondaryImg,
      images: formData.images,
      gallery: formData.images,
      shortDescription: formData.shortDescription,
      fullDescription: formData.fullDescription,
      specifications: {
        output: formData.output,
        power: formData.power,
        craft: formData.craft,
        dimensions: formData.dimensions,
        warranty: formData.warranty,
        isInsured: formData.isInsured,
      },
      features,
      designer: formData.designer,
    });

    setEditingProduct(null);
  };

  const handleConfirmDelete = () => {
    if (!deletingProduct) return;
    deleteProduct(deletingProduct.id || deletingProduct._id);
    setDeletingProduct(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Inventory Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-[#1a0d06] p-4 sm:p-5 rounded-3xl border border-orange-500/20 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-stone-400 font-light">
              Total Luminaires
            </span>
            <PackageIcon className="w-4 h-4 text-orange-400" />
          </div>
          <p className="font-serif text-2xl sm:text-3xl font-light text-stone-100 mt-2">
            {products.length}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">Cataloged items</p>
        </div>

        <div className="bg-[#1a0d06] p-4 sm:p-5 rounded-3xl border border-orange-500/20 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-stone-400 font-light">In Stock</span>
            <CheckIcon className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="font-serif text-2xl sm:text-3xl font-light text-emerald-300 mt-2">
            {products.filter((p) => p.inStock).length}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">Ready for dispatch</p>
        </div>

        <div className="bg-[#1a0d06] p-4 sm:p-5 rounded-3xl border border-orange-500/20 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-stone-400 font-light">
              Out of Stock
            </span>
            <ClockIcon className="w-4 h-4 text-amber-400" />
          </div>
          <p className="font-serif text-2xl sm:text-3xl font-light text-amber-300 mt-2">
            {products.filter((p) => !p.inStock).length}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">Crafting in atelier</p>
        </div>

        <div className="bg-[#1a0d06] p-4 sm:p-5 rounded-3xl border border-orange-500/20 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-stone-400 font-light">
              Average Price
            </span>
            <SparklesIcon className="w-4 h-4 text-orange-400" />
          </div>
          <p className="font-serif text-2xl sm:text-3xl font-light text-stone-100 mt-2">
            $
            {products.length
              ? Math.round(
                  products.reduce((acc, p) => acc + p.price, 0) / products.length
                )
              : 0}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">Per luminaire</p>
        </div>
      </div>

      {/* Filter and Control Bar */}
      <div className="bg-[#1a0d06] p-4 rounded-3xl border border-orange-500/20 space-y-3">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-3">
          {/* Search */}
          <div className="relative w-full lg:w-72">
            <SearchIcon className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              placeholder="Search product, SKU, designer..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="w-full bg-stone-950/70 border border-stone-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-stone-200 placeholder-stone-500 focus:outline-none focus:border-orange-500"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
            {/* Category Dropdown */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-stone-950/70 border border-stone-800 rounded-2xl px-3 py-2 text-xs text-stone-300 focus:outline-none focus:border-orange-500 cursor-pointer"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id || c._id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>

            {/* Stock Filter */}
            <select
              value={selectedStock}
              onChange={(e) => setSelectedStock(e.target.value)}
              className="bg-stone-950/70 border border-stone-800 rounded-2xl px-3 py-2 text-xs text-stone-300 focus:outline-none focus:border-orange-500 cursor-pointer"
            >
              <option value="all">All Stock Status</option>
              <option value="in_stock">In Stock Only</option>
              <option value="out_of_stock">Out of Stock</option>
            </select>

            {/* Badge Filter */}
            <select
              value={selectedBadge}
              onChange={(e) => setSelectedBadge(e.target.value)}
              className="bg-stone-950/70 border border-stone-800 rounded-2xl px-3 py-2 text-xs text-stone-300 focus:outline-none focus:border-orange-500 cursor-pointer"
            >
              <option value="all">All Badges</option>
              <option value="Best Seller">Best Seller</option>
              <option value="Artisan Choice">Artisan Choice</option>
              <option value="New">New</option>
              <option value="Limited Edition">Limited Edition</option>
              <option value="none">No Badge</option>
            </select>

            {/* View Mode */}
            <div className="flex items-center rounded-2xl border border-stone-800 bg-stone-950/70 p-1">
              <button
                onClick={() => setViewMode("table")}
                className={`px-3 py-1 rounded-xl text-xs transition-colors cursor-pointer ${
                  viewMode === "table"
                    ? "bg-orange-600 text-white font-medium"
                    : "text-stone-400 hover:text-stone-200"
                }`}
              >
                Table
              </button>
              <button
                onClick={() => setViewMode("grid")}
                className={`px-3 py-1 rounded-xl text-xs transition-colors cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-orange-600 text-white font-medium"
                    : "text-stone-400 hover:text-stone-200"
                }`}
              >
                Grid
              </button>
            </div>

            {/* Add Product Button */}
            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white text-xs font-medium flex items-center gap-1.5 shadow-lg shadow-orange-600/25 transition-all cursor-pointer ml-auto sm:ml-0"
            >
              <PlusIcon className="w-4 h-4" />
              <span>Add Product</span>
            </button>
          </div>
        </div>
      </div>

      {/* TABLE VIEW */}
      {viewMode === "table" && (
        <div className="bg-[#180e07] rounded-3xl border border-orange-500/20 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-stone-300">
              <thead className="bg-[#130904] text-[11px] uppercase tracking-wider text-orange-400/90 border-b border-orange-500/15">
                <tr>
                  <th className="py-4 px-4 sm:px-6">Luminaire</th>
                  <th className="py-4 px-4">Category</th>
                  <th className="py-4 px-4">Price</th>
                  <th className="py-4 px-4">Stock Status</th>
                  <th className="py-4 px-4">Badge</th>
                  <th className="py-4 px-4 sm:px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-500/10">
                {filteredProducts.map((prod) => (
                  <tr
                    key={prod.id || prod._id}
                    className="hover:bg-orange-950/20 transition-colors"
                  >
                    {/* Luminaire Info */}
                    <td className="py-3 px-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <img
                          src={prod.image || prod.images?.[0]}
                          alt={prod.title}
                          className="w-12 h-12 rounded-xl object-cover bg-stone-900 border border-orange-500/20 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-medium text-stone-100 truncate hover:text-orange-300">
                            {prod.title}
                          </p>
                          <p className="text-[10px] text-stone-400 font-mono mt-0.5">
                            SKU: {prod.sku || "N/A"}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-1 rounded-full bg-stone-900 border border-orange-500/20 text-orange-300 text-[11px]">
                        {prod.category}
                      </span>
                    </td>

                    {/* Price */}
                    <td className="py-3 px-4">
                      <div className="font-medium text-stone-100">
                        ${prod.price}
                      </div>
                      {prod.originalPrice && (
                        <div className="text-[10px] text-stone-500 line-through">
                          ${prod.originalPrice}
                        </div>
                      )}
                    </td>

                    {/* Stock Status Toggle */}
                    <td className="py-3 px-4">
                      <button
                        onClick={() => toggleProductStock(prod.id || prod._id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-medium tracking-wide uppercase border transition-colors cursor-pointer ${
                          prod.inStock
                            ? "bg-emerald-950/60 border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/60"
                            : "bg-red-950/60 border-red-500/40 text-red-300 hover:bg-red-900/60"
                        }`}
                        title="Click to toggle stock status"
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            prod.inStock ? "bg-emerald-400" : "bg-red-400"
                          }`}
                        />
                        <span>{prod.inStock ? "In Stock" : "Out of Stock"}</span>
                      </button>
                    </td>

                    {/* Badge */}
                    <td className="py-3 px-4">
                      {prod.badge ? (
                        <span className="px-2 py-0.5 rounded-md bg-amber-950/80 border border-amber-500/40 text-amber-300 text-[10px] uppercase tracking-wider font-semibold">
                          {prod.badge}
                        </span>
                      ) : (
                        <span className="text-stone-600 text-xs">—</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 sm:px-6 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            setPreviewProduct(prod);
                            setActivePreviewImg(prod.image || prod.images?.[0] || "");
                          }}
                          className="p-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white border border-stone-800 transition-colors cursor-pointer"
                          title="Quick View Details"
                        >
                          <EyeIcon className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleOpenEdit(prod)}
                          className="p-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-orange-300 border border-orange-500/15 transition-colors cursor-pointer"
                          title="Edit Luminaire"
                        >
                          <EditIcon className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => setDeletingProduct(prod)}
                          className="p-2 rounded-xl bg-stone-900 hover:bg-red-950/50 text-stone-400 hover:text-red-400 border border-red-500/20 transition-colors cursor-pointer"
                          title="Delete Luminaire"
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
      )}

      {/* GRID VIEW */}
      {viewMode === "grid" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProducts.map((prod) => (
            <div
              key={prod.id || prod._id}
              className="group rounded-3xl bg-[#180e07] border border-orange-500/20 hover:border-orange-500/50 overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-orange-950/30 flex flex-col"
            >
              {/* Product Image */}
              <div className="relative h-56 w-full overflow-hidden bg-stone-950">
                <img
                  src={prod.image || prod.images?.[0]}
                  alt={prod.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#180e07] via-stone-950/20 to-transparent" />

                {/* Badge */}
                {prod.badge && (
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-amber-500 text-stone-950 text-[10px] font-bold uppercase tracking-wider shadow-md">
                    {prod.badge}
                  </div>
                )}

                {/* Stock Toggle Button */}
                <button
                  onClick={() => toggleProductStock(prod.id || prod._id)}
                  className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider backdrop-blur-md border cursor-pointer ${
                    prod.inStock
                      ? "bg-emerald-950/80 border-emerald-500/40 text-emerald-300"
                      : "bg-red-950/80 border-red-500/40 text-red-300"
                  }`}
                >
                  {prod.inStock ? "In Stock" : "Out of Stock"}
                </button>
              </div>

              {/* Body */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center justify-between text-xs text-orange-400 font-light mb-1">
                    <span>{prod.category}</span>
                    <span className="font-mono text-[10px] text-stone-500">
                      {prod.sku}
                    </span>
                  </div>

                  <h3 className="font-serif text-lg text-stone-100 font-normal group-hover:text-orange-300 transition-colors">
                    {prod.title}
                  </h3>

                  <p className="text-xs text-stone-400 font-light line-clamp-2 mt-1 leading-relaxed">
                    {prod.shortDescription || prod.fullDescription}
                  </p>
                </div>

                <div className="pt-3 border-t border-orange-500/15 flex items-center justify-between">
                  <div>
                    <span className="font-serif text-xl font-light text-stone-100">
                      ${prod.price}
                    </span>
                    {prod.originalPrice && (
                      <span className="ml-2 text-xs text-stone-500 line-through">
                        ${prod.originalPrice}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setPreviewProduct(prod);
                        setActivePreviewImg(prod.image || prod.images?.[0] || "");
                      }}
                      className="p-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white border border-stone-800 cursor-pointer"
                    >
                      <EyeIcon className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleOpenEdit(prod)}
                      className="p-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-orange-300 border border-orange-500/20 cursor-pointer"
                    >
                      <EditIcon className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeletingProduct(prod)}
                      className="p-2 rounded-xl bg-stone-900 hover:bg-red-950/50 text-stone-400 hover:text-red-400 border border-red-500/20 cursor-pointer"
                    >
                      <TrashIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {filteredProducts.length === 0 && (
        <div className="p-12 text-center bg-[#180e07] rounded-3xl border border-orange-500/20 space-y-3">
          <PackageIcon className="w-10 h-10 text-stone-600 mx-auto" />
          <h4 className="text-base text-stone-300 font-serif">
            No luminaires match your criteria
          </h4>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            Try resetting your search filters or add a new lighting product.
          </p>
        </div>
      )}

      {/* ===================== ADD PRODUCT MODAL ===================== */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-stone-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#190e07] border border-orange-500/30 rounded-3xl max-w-3xl w-full p-6 sm:p-8 space-y-6 shadow-2xl overflow-y-auto max-h-[92vh]">
            <div className="flex items-center justify-between pb-3 border-b border-orange-500/20">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-orange-600/20 border border-orange-500/30 flex items-center justify-center text-orange-400">
                  <PlusIcon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif text-lg text-stone-100 font-light">
                    Add New Luminaire
                  </h3>
                  <p className="text-[11px] text-stone-400">
                    Publish a bespoke lighting design to the Vyqen catalog
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-200 hover:bg-stone-800"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAdd} className="space-y-5 text-xs">
              {/* SECTION 1: BASICS */}
              <div className="space-y-3">
                <h4 className="text-[11px] uppercase tracking-widest text-orange-400 font-semibold">
                  1. Luminaire Identification
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="sm:col-span-2">
                    <label className="text-stone-300 block mb-1 font-medium">
                      Product Title *
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Solis Amber Luminaire"
                      value={formData.title}
                      onChange={(e) =>
                        setFormData({ ...formData, title: e.target.value })
                      }
                      className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 placeholder-stone-600 focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  <div>
                    <label className="text-stone-300 block mb-1 font-medium">
                      Category *
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) =>
                        setFormData({ ...formData, category: e.target.value })
                      }
                      className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 focus:outline-none focus:border-orange-500"
                    >
                      {categories.map((c) => (
                        <option key={c.id || c._id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-stone-300 block mb-1 font-medium">
                      SKU Code
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. VYQ-TBL-001"
                      value={formData.sku}
                      onChange={(e) =>
                        setFormData({ ...formData, sku: e.target.value })
                      }
                      className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 font-mono focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  <div>
                    <label className="text-stone-300 block mb-1 font-medium">
                      Featured Badge
                    </label>
                    <select
                      value={formData.badge}
                      onChange={(e) =>
                        setFormData({ ...formData, badge: e.target.value as any })
                      }
                      className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 focus:outline-none focus:border-orange-500"
                    >
                      <option value="">No Badge</option>
                      <option value="Best Seller">Best Seller</option>
                      <option value="Artisan Choice">Artisan Choice</option>
                      <option value="New">New</option>
                      <option value="Limited Edition">Limited Edition</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-stone-300 block mb-1 font-medium">
                      Lead Designer
                    </label>
                    <input
                      type="text"
                      placeholder="Elena Rostova / Studio Vyqen"
                      value={formData.designer}
                      onChange={(e) =>
                        setFormData({ ...formData, designer: e.target.value })
                      }
                      className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 2: PRICING & INVENTORY */}
              <div className="space-y-3 pt-3 border-t border-stone-800">
                <h4 className="text-[11px] uppercase tracking-widest text-orange-400 font-semibold">
                  2. Pricing & Stock Inventory
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="text-stone-300 block mb-1 font-medium">
                      Price (USD / Store Base) *
                    </label>
                    <input
                      required
                      type="number"
                      min="0"
                      value={formData.price}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          price: Number(e.target.value),
                        })
                      }
                      className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  <div>
                    <label className="text-stone-300 block mb-1 font-medium">
                      Original / Discount Price
                    </label>
                    <input
                      type="number"
                      min="0"
                      placeholder="e.g. 420"
                      value={formData.originalPrice}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          originalPrice: Number(e.target.value),
                        })
                      }
                      className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  <div>
                    <label className="text-stone-300 block mb-1 font-medium">
                      Stock Quantity
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.stockQuantity}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          stockQuantity: Number(e.target.value),
                        })
                      }
                      className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-4 pt-1">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="inStockCheck"
                      checked={formData.inStock}
                      onChange={(e) =>
                        setFormData({ ...formData, inStock: e.target.checked })
                      }
                      className="w-4 h-4 rounded text-orange-600 bg-stone-900 border-stone-700"
                    />
                    <label
                      htmlFor="inStockCheck"
                      className="text-stone-300 cursor-pointer"
                    >
                      Product Currently In Stock
                    </label>
                  </div>
                </div>
              </div>

              {/* SECTION 3: MEDIA (DIRECT PC UPLOAD - MAX 3) */}
              <div className="space-y-3 pt-3 border-t border-stone-800">
                <h4 className="text-[11px] uppercase tracking-widest text-orange-400 font-semibold">
                  3. Imagery & Photography
                </h4>
                <ProductImageUploader
                  images={formData.images || []}
                  onChange={(imgs) =>
                    setFormData({
                      ...formData,
                      images: imgs,
                      image: imgs[0] || "",
                      secondaryImage: imgs[1] || imgs[0] || "",
                    })
                  }
                  maxImages={3}
                />
              </div>

              {/* SECTION 4: SPECIFICATIONS */}
              <div className="space-y-3 pt-3 border-t border-stone-800">
                <h4 className="text-[11px] uppercase tracking-widest text-orange-400 font-semibold">
                  4. Architectural & Electrical Specifications
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="text-stone-300 block mb-1 font-medium">
                      Light Output
                    </label>
                    <input
                      type="text"
                      placeholder="650 lm"
                      value={formData.output}
                      onChange={(e) =>
                        setFormData({ ...formData, output: e.target.value })
                      }
                      className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  <div>
                    <label className="text-stone-300 block mb-1 font-medium">
                      Power / LED
                    </label>
                    <input
                      type="text"
                      placeholder="6W Integrated LED"
                      value={formData.power}
                      onChange={(e) =>
                        setFormData({ ...formData, power: e.target.value })
                      }
                      className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  <div>
                    <label className="text-stone-300 block mb-1 font-medium">
                      Dimensions
                    </label>
                    <input
                      type="text"
                      placeholder="H 38cm × W 24cm"
                      value={formData.dimensions}
                      onChange={(e) =>
                        setFormData({ ...formData, dimensions: e.target.value })
                      }
                      className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-stone-300 block mb-1 font-medium">
                      Craftsmanship & Materials
                    </label>
                    <input
                      type="text"
                      placeholder="Mouth-blown Amber Glass, Aged Brushed Brass"
                      value={formData.craft}
                      onChange={(e) =>
                        setFormData({ ...formData, craft: e.target.value })
                      }
                      className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  <div>
                    <label className="text-stone-300 block mb-1 font-medium">
                      Warranty
                    </label>
                    <input
                      type="text"
                      placeholder="5y Warranty"
                      value={formData.warranty}
                      onChange={(e) =>
                        setFormData({ ...formData, warranty: e.target.value })
                      }
                      className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 5: DESCRIPTIONS & BULLET FEATURES */}
              <div className="space-y-3 pt-3 border-t border-stone-800">
                <h4 className="text-[11px] uppercase tracking-widest text-orange-400 font-semibold">
                  5. Curated Descriptions & Highlights
                </h4>
                <div>
                  <label className="text-stone-300 block mb-1 font-medium">
                    Short Tagline (Card Preview)
                  </label>
                  <input
                    type="text"
                    placeholder="Mouth-blown fluted amber glass with hand-finished spun brass base."
                    value={formData.shortDescription}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        shortDescription: e.target.value,
                      })
                    }
                    className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="text-stone-300 block mb-1 font-medium">
                    Full Description
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Detailed poetic description of the luminaire..."
                    value={formData.fullDescription}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        fullDescription: e.target.value,
                      })
                    }
                    className="w-full bg-stone-950/80 border border-stone-800 rounded-xl p-3 text-stone-100 focus:outline-none focus:border-orange-500 resize-none"
                  />
                </div>

                <div>
                  <label className="text-stone-300 block mb-1 font-medium">
                    Features (One per line)
                  </label>
                  <textarea
                    rows={2}
                    value={formData.featuresStr}
                    onChange={(e) =>
                      setFormData({ ...formData, featuresStr: e.target.value })
                    }
                    className="w-full bg-stone-950/80 border border-stone-800 rounded-xl p-3 text-stone-100 text-[11px] focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              {/* FOOTER BUTTONS */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-stone-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-7 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-medium text-xs shadow-lg shadow-orange-600/30 transition-all cursor-pointer"
                >
                  Publish Luminaire
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================== EDIT PRODUCT MODAL ===================== */}
      {editingProduct && (
        <div className="fixed inset-0 bg-stone-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#190e07] border border-orange-500/30 rounded-3xl max-w-3xl w-full p-6 sm:p-8 space-y-6 shadow-2xl overflow-y-auto max-h-[92vh]">
            <div className="flex items-center justify-between pb-3 border-b border-orange-500/20">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-orange-600/20 border border-orange-500/30 flex items-center justify-center text-orange-400">
                  <EditIcon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif text-lg text-stone-100 font-light">
                    Edit Luminaire: {editingProduct.title}
                  </h3>
                  <p className="text-[11px] text-stone-400">
                    Modify pricing, specifications, or imagery
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEditingProduct(null)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-200 hover:bg-stone-800"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="text-stone-300 block mb-1 font-medium">
                    Product Title *
                  </label>
                  <input
                    required
                    type="text"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="text-stone-300 block mb-1 font-medium">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 focus:outline-none focus:border-orange-500"
                  >
                    {categories.map((c) => (
                      <option key={c.id || c._id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-stone-300 block mb-1 font-medium">
                    SKU Code
                  </label>
                  <input
                    type="text"
                    value={formData.sku}
                    onChange={(e) =>
                      setFormData({ ...formData, sku: e.target.value })
                    }
                    className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 font-mono focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="text-stone-300 block mb-1 font-medium">
                    Price ($) *
                  </label>
                  <input
                    required
                    type="number"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        price: Number(e.target.value),
                      })
                    }
                    className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="text-stone-300 block mb-1 font-medium">
                    Badge
                  </label>
                  <select
                    value={formData.badge}
                    onChange={(e) =>
                      setFormData({ ...formData, badge: e.target.value as any })
                    }
                    className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 focus:outline-none focus:border-orange-500"
                  >
                    <option value="">No Badge</option>
                    <option value="Best Seller">Best Seller</option>
                    <option value="Artisan Choice">Artisan Choice</option>
                    <option value="New">New</option>
                    <option value="Limited Edition">Limited Edition</option>
                  </select>
                </div>

                <div className="sm:col-span-2 pt-2 border-t border-stone-800/80">
                  <h4 className="text-[11px] uppercase tracking-widest text-orange-400 font-semibold mb-2.5">
                    Imagery & Photography (Upload from PC - Max 3)
                  </h4>
                  <ProductImageUploader
                    images={formData.images || []}
                    onChange={(imgs) =>
                      setFormData({
                        ...formData,
                        images: imgs,
                        image: imgs[0] || "",
                        secondaryImage: imgs[1] || imgs[0] || "",
                      })
                    }
                    maxImages={3}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-stone-300 block mb-1 font-medium">
                    Short Tagline
                  </label>
                  <input
                    type="text"
                    value={formData.shortDescription}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        shortDescription: e.target.value,
                      })
                    }
                    className="w-full bg-stone-950/80 border border-stone-800 rounded-xl px-3.5 py-2.5 text-stone-100 focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-stone-300 block mb-1 font-medium">
                    Full Description
                  </label>
                  <textarea
                    rows={3}
                    value={formData.fullDescription}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        fullDescription: e.target.value,
                      })
                    }
                    className="w-full bg-stone-950/80 border border-stone-800 rounded-xl p-3 text-stone-100 focus:outline-none focus:border-orange-500 resize-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="editStockCheck"
                  checked={formData.inStock}
                  onChange={(e) =>
                    setFormData({ ...formData, inStock: e.target.checked })
                  }
                  className="w-4 h-4 rounded text-orange-600 bg-stone-900 border-stone-700"
                />
                <label
                  htmlFor="editStockCheck"
                  className="text-stone-300 cursor-pointer"
                >
                  In Stock & Ready for Dispatch
                </label>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-stone-800">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-7 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-medium text-xs shadow-lg shadow-orange-600/30 transition-all cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================== DELETE CONFIRM MODAL ===================== */}
      {deletingProduct && (
        <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-[#190e07] border border-red-500/30 rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-4 shadow-2xl text-center">
            <div className="w-12 h-12 rounded-2xl bg-red-950/80 border border-red-500/40 flex items-center justify-center text-red-400 mx-auto">
              <TrashIcon className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <h3 className="font-serif text-xl text-stone-100">
                Delete Luminaire?
              </h3>
              <p className="text-xs text-stone-400">
                Are you sure you want to remove{" "}
                <strong className="text-orange-300">
                  {deletingProduct.title}
                </strong>{" "}
                from the store catalog?
              </p>
            </div>

            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                onClick={() => setDeletingProduct(null)}
                className="px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 text-xs transition-colors"
              >
                Keep Luminaire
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

      {/* ===================== PREVIEW DETAILS DRAWER ===================== */}
      {previewProduct && (
        <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-sm z-50 flex justify-end">
          <div className="w-full max-w-md bg-[#160b05] border-l border-orange-500/25 h-full overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-orange-500/20">
              <div className="flex items-center gap-2">
                <LampIcon className="w-4 h-4 text-orange-400" />
                <span className="text-xs uppercase tracking-wider text-stone-400 font-mono">
                  Atelier Quick View
                </span>
              </div>
              <button
                onClick={() => setPreviewProduct(null)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-200 hover:bg-stone-800"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="rounded-2xl overflow-hidden bg-stone-950 border border-orange-500/20">
                <img
                  src={activePreviewImg || previewProduct.image || previewProduct.images?.[0]}
                  alt={previewProduct.title}
                  className="w-full h-64 object-cover"
                />
              </div>
              {previewProduct.images && previewProduct.images.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {previewProduct.images.slice(0, 3).map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActivePreviewImg(img)}
                      className={`relative w-16 h-16 rounded-xl overflow-hidden border transition-all cursor-pointer flex-shrink-0 ${
                        (activePreviewImg || previewProduct.image) === img
                          ? "border-orange-500 ring-2 ring-orange-500/30 scale-105"
                          : "border-stone-800 opacity-60 hover:opacity-100"
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-orange-400 font-medium">
                  {previewProduct.category}
                </span>
                {previewProduct.badge && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500 text-stone-950 text-[10px] font-bold uppercase">
                    {previewProduct.badge}
                  </span>
                )}
              </div>

              <h2 className="font-serif text-2xl text-stone-100 font-light">
                {previewProduct.title}
              </h2>

              <div className="flex items-baseline gap-2">
                <span className="font-serif text-2xl text-orange-300 font-medium">
                  ${previewProduct.price}
                </span>
                {previewProduct.originalPrice && (
                  <span className="text-xs text-stone-500 line-through">
                    ${previewProduct.originalPrice}
                  </span>
                )}
              </div>
            </div>

            <p className="text-xs text-stone-300 font-light leading-relaxed">
              {previewProduct.fullDescription || previewProduct.shortDescription}
            </p>

            {/* Specifications Card */}
            <div className="p-4 rounded-2xl bg-stone-950/70 border border-orange-500/15 space-y-2.5 text-xs">
              <h4 className="font-medium text-orange-400 uppercase tracking-wider text-[10px]">
                Architectural Specifications
              </h4>
              <div className="grid grid-cols-2 gap-2 text-stone-300">
                <div>
                  <span className="text-stone-500 block text-[10px]">Output</span>
                  <span>{previewProduct.specifications?.output || "N/A"}</span>
                </div>
                <div>
                  <span className="text-stone-500 block text-[10px]">Power</span>
                  <span>{previewProduct.specifications?.power || "N/A"}</span>
                </div>
                <div>
                  <span className="text-stone-500 block text-[10px]">Dimensions</span>
                  <span>{previewProduct.specifications?.dimensions || "N/A"}</span>
                </div>
                <div>
                  <span className="text-stone-500 block text-[10px]">Warranty</span>
                  <span>{previewProduct.specifications?.warranty || "5 Years"}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-stone-500 block text-[10px]">Craftsmanship</span>
                  <span>{previewProduct.specifications?.craft || "Handcrafted"}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                const prod = previewProduct;
                setPreviewProduct(null);
                handleOpenEdit(prod);
              }}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white text-xs font-medium shadow-lg shadow-orange-600/30 transition-all cursor-pointer"
            >
              Edit This Luminaire
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
