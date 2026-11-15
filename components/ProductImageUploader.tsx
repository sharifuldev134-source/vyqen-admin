"use client";

import React, { useRef, useState } from "react";
import {
  UploadCloudIcon,
  TrashIcon,
  StarIcon,
  XIcon,
  AlertCircleIcon,
  CheckIcon,
} from "./Icons";

interface ProductImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  maxImages?: number;
}

// Client-side canvas compression to keep base64 strings lean (~80-180KB) and prevent storage overflow
async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 1400;
        const maxHeight = 1400;
        let { width, height } = img;

        if (width > maxWidth || height > maxHeight) {
          if (width > height) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");

        if (!ctx) {
          resolve(e.target?.result as string);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        // Convert to web-friendly JPEG data URL with 0.82 quality
        const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.82);
        resolve(compressedDataUrl);
      };

      img.onerror = () => {
        resolve(e.target?.result as string);
      };

      img.src = e.target?.result as string;
    };

    reader.onerror = () => {
      resolve("");
    };

    reader.readAsDataURL(file);
  });
}

export function ProductImageUploader({
  images = [],
  onChange,
  maxImages = 3,
}: ProductImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const remainingSlots = Math.max(0, maxImages - images.length);

  const handleProcessFiles = async (fileList: FileList | File[]) => {
    setNotice(null);
    const files = Array.from(fileList);
    const imageFiles = files.filter((f) => f.type.startsWith("image/"));

    if (imageFiles.length === 0) {
      setNotice("Please select valid image files (JPG, PNG, WEBP).");
      return;
    }

    if (images.length >= maxImages) {
      setNotice(`Maximum ${maxImages} images already uploaded.`);
      return;
    }

    const filesToTake = imageFiles.slice(0, remainingSlots);
    if (imageFiles.length > remainingSlots) {
      setNotice(
        `Only ${remainingSlots} photo(s) added. Maximum limit is ${maxImages} images.`
      );
    }

    setIsProcessing(true);
    try {
      const compressedList = await Promise.all(
        filesToTake.map((file) => compressImageFile(file))
      );
      const validResults = compressedList.filter(Boolean);
      const updated = [...images, ...validResults].slice(0, maxImages);
      onChange(updated);
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleProcessFiles(e.target.files);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (images.length < maxImages) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleProcessFiles(e.dataTransfer.files);
    }
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setNotice(null);
    const updated = images.filter((_, idx) => idx !== indexToRemove);
    onChange(updated);
  };

  const handleSetPrimary = (indexToPrimary: number) => {
    if (indexToPrimary === 0) return;
    setNotice(null);
    const updated = [...images];
    const [selected] = updated.splice(indexToPrimary, 1);
    updated.unshift(selected);
    onChange(updated);
  };

  return (
    <div className="space-y-3.5">
      {/* Header with counter badge */}
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <label className="text-stone-200 text-xs font-medium block">
            Upload Luminaire Photos from PC
          </label>
          <p className="text-[11px] text-stone-400">
            First photo is the Primary Cover. Second is Hover state. Maximum {maxImages} photos.
          </p>
        </div>

        <span
          className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-medium tracking-wide border ${
            images.length === maxImages
              ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
              : images.length > 0
              ? "bg-orange-500/10 text-orange-400 border-orange-500/30"
              : "bg-stone-800 text-stone-400 border-stone-700"
          }`}
        >
          {images.length} / {maxImages} Photos
        </span>
      </div>

      {/* Notice alert if any */}
      {notice && (
        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-orange-950/40 border border-orange-500/30 text-orange-300 text-[11px]">
          <AlertCircleIcon className="w-4 h-4 flex-shrink-0 text-orange-400" />
          <span className="flex-1">{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-stone-400 hover:text-stone-200"
          >
            <XIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Uploaded Images Cards Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {images.map((imgUrl, index) => {
            const isPrimary = index === 0;
            const isSecondary = index === 1;

            return (
              <div
                key={index}
                className={`relative group rounded-2xl overflow-hidden border transition-all ${
                  isPrimary
                    ? "border-orange-500/70 bg-stone-900/90 shadow-lg shadow-orange-950/40"
                    : "border-stone-800 bg-stone-950/70 hover:border-stone-700"
                }`}
              >
                {/* Photo Preview */}
                <div className="h-36 w-full relative bg-stone-950 flex items-center justify-center overflow-hidden">
                  <img
                    src={imgUrl}
                    alt={`Luminaire photo ${index + 1}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />

                  {/* Gradient Overlay for controls */}
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/20 to-stone-950/60 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity" />

                  {/* Top-Right: Remove Button */}
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(index)}
                    title="Remove this photo"
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-stone-900/90 border border-red-500/30 text-stone-300 hover:text-red-400 hover:bg-red-950/60 transition-colors cursor-pointer z-10"
                  >
                    <TrashIcon className="w-3.5 h-3.5" />
                  </button>

                  {/* Bottom Actions Overlay */}
                  <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between z-10">
                    {!isPrimary ? (
                      <button
                        type="button"
                        onClick={() => handleSetPrimary(index)}
                        className="px-2 py-1 rounded-lg bg-orange-600/90 hover:bg-orange-500 text-white text-[10px] font-medium flex items-center gap-1 shadow-md transition-all cursor-pointer"
                      >
                        <StarIcon className="w-3 h-3" />
                        Make Primary
                      </button>
                    ) : (
                      <span className="text-[10px] text-orange-400 font-mono font-medium flex items-center gap-1">
                        <CheckIcon className="w-3 h-3 text-orange-400" /> Cover Photo
                      </span>
                    )}
                  </div>
                </div>

                {/* Footer Label */}
                <div className="p-2 border-t border-stone-800/80 bg-stone-900/60 flex items-center justify-between text-[10px]">
                  <span className="font-medium text-stone-300">
                    {isPrimary ? (
                      <span className="text-orange-400 font-semibold flex items-center gap-1">
                        ★ 1. Primary Luminaire
                      </span>
                    ) : isSecondary ? (
                      <span className="text-amber-300">2. Secondary (Hover)</span>
                    ) : (
                      <span className="text-stone-400">3. Gallery Detail</span>
                    )}
                  </span>
                  <span className="text-stone-500 font-mono">#{index + 1}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Dropzone & PC File Selector */}
      {images.length < maxImages ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition-all ${
            isDragging
              ? "border-orange-500 bg-orange-950/30 text-orange-200 scale-[0.99]"
              : "border-stone-800 hover:border-orange-500/50 bg-stone-950/50 hover:bg-stone-900/40 text-stone-300"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            multiple
            className="hidden"
            onChange={handleFileChange}
          />

          <div className="flex flex-col items-center justify-center space-y-2">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-colors ${
                isDragging
                  ? "bg-orange-600/30 text-orange-300 border border-orange-500/50"
                  : "bg-stone-900 border border-stone-800 text-stone-400"
              }`}
            >
              <UploadCloudIcon className="w-5 h-5" />
            </div>

            <div>
              <p className="text-xs font-medium text-stone-200">
                {isProcessing
                  ? "Optimizing and loading images..."
                  : "Click to upload from your PC or drag & drop"}
              </p>
              <p className="text-[11px] text-stone-500 mt-0.5">
                PNG, JPG, WEBP • Max {maxImages} images ({remainingSlots} slot
                {remainingSlots > 1 ? "s" : ""} open)
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-3 rounded-2xl bg-stone-900/50 border border-stone-800/80 text-center">
          <p className="text-[11px] text-stone-400">
            Maximum limit of {maxImages} luminaire photos reached. To replace a photo, remove one of the photos above.
          </p>
        </div>
      )}
    </div>
  );
}
