"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImageIcon, Upload, X } from "lucide-react";
import { Modal } from "@/app/admin/dashboard/components/Modal";

type MediaImage = { url: string; source: string };

export function ImagePicker({
  label,
  value,
  onChange,
  optional = false,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  optional?: boolean;
}) {
  const [browseOpen, setBrowseOpen] = useState(false);
  const [images, setImages] = useState<MediaImage[] | null>(null);
  const [loadingImages, setLoadingImages] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const openBrowse = async () => {
    setBrowseOpen(true);
    setLoadingImages(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/media");
      const data = await res.json();
      setImages(data.images ?? []);
    } catch {
      setError("Could not load existing images.");
    } finally {
      setLoadingImages(false);
    }
  };

  const handleFileSelected = async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Upload failed.");
        return;
      }
      onChange(data.url);
    } catch {
      setError("Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <label className="text-xs tracking-wide text-off-black/60 uppercase">
        {label}
      </label>

      <div className="mt-2 flex items-start gap-3">
        <span className="relative h-16 w-16 flex-shrink-0 overflow-hidden bg-mist">
          {value ? (
            <Image src={value} alt="" fill sizes="64px" className="object-cover" />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-off-black/30">
              <ImageIcon size={20} />
            </span>
          )}
        </span>

        <div className="flex flex-1 flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-1.5 border border-line px-3 py-2 text-xs font-medium tracking-wide text-black uppercase hover:border-black disabled:opacity-60"
            >
              <Upload size={12} />
              {uploading ? "Uploading..." : "Upload"}
            </button>
            <button
              type="button"
              onClick={openBrowse}
              className="border border-line px-3 py-2 text-xs font-medium tracking-wide text-black uppercase hover:border-black"
            >
              Choose Existing
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="flex items-center gap-1 px-2 text-xs text-off-black/50 hover:text-black"
              >
                <X size={12} />
                Clear
              </button>
            )}
          </div>
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={optional ? "Leave blank for no image" : "/uploads/example.jpg"}
            className="w-full border border-line bg-white px-3 py-2 text-xs text-black outline-none focus:border-black"
          />
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFileSelected(file);
          e.target.value = "";
        }}
      />

      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}

      <Modal title="Choose an Image" open={browseOpen} onClose={() => setBrowseOpen(false)}>
        {loadingImages && (
          <p className="text-sm text-off-black/50">Loading images&hellip;</p>
        )}
        {!loadingImages && images && images.length === 0 && (
          <p className="text-sm text-off-black/50">No images found yet.</p>
        )}
        {!loadingImages && images && images.length > 0 && (
          <div className="grid max-h-96 grid-cols-4 gap-2 overflow-y-auto">
            {images.map((img) => (
              <button
                key={img.url}
                type="button"
                onClick={() => {
                  onChange(img.url);
                  setBrowseOpen(false);
                }}
                className="relative aspect-square overflow-hidden bg-mist transition-shadow hover:ring-2 hover:ring-black"
              >
                <Image src={img.url} alt="" fill sizes="100px" className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
