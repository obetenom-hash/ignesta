"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Modal } from "@/app/admin/dashboard/components/Modal";
import { ImagePicker } from "@/app/admin/dashboard/components/ImagePicker";
import {
  createStylist,
  deleteStylist,
  setStylistActive,
  updateStylist,
  type StylistInput,
} from "@/app/actions/admin-stylists";

export type StylistRow = {
  id: string;
  name: string;
  bio: string;
  imageUrl: string;
  phone: string;
  email: string;
  isActive: boolean;
  serviceIds: string[];
};

const EMPTY_FORM: StylistInput = {
  name: "",
  bio: "",
  imageUrl: "",
  phone: "",
  email: "",
  serviceIds: [],
};

export function StaffManager({
  stylists,
  services,
}: {
  stylists: StylistRow[];
  services: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<StylistInput>(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
    setModalOpen(true);
  };

  const openEditModal = (stylist: StylistRow) => {
    setEditingId(stylist.id);
    setForm({
      name: stylist.name,
      bio: stylist.bio,
      imageUrl: stylist.imageUrl,
      phone: stylist.phone,
      email: stylist.email,
      serviceIds: stylist.serviceIds,
    });
    setError(null);
    setModalOpen(true);
  };

  const toggleService = (id: string) => {
    setForm((f) => ({
      ...f,
      serviceIds: f.serviceIds.includes(id)
        ? f.serviceIds.filter((sid) => sid !== id)
        : [...f.serviceIds, id],
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    const result = editingId
      ? await updateStylist(editingId, form)
      : await createStylist(form);
    setSaving(false);

    if (result.ok) {
      setModalOpen(false);
      router.refresh();
    } else {
      setError(result.error);
    }
  };

  const handleToggleActive = async (stylist: StylistRow) => {
    await setStylistActive(stylist.id, !stylist.isActive);
    router.refresh();
  };

  const handleDelete = async (stylist: StylistRow) => {
    const typed = window.prompt(
      `This permanently deletes "${stylist.name}" and cannot be undone. If you just want to stop them from taking new bookings, use Deactivate instead.\n\nTo confirm deletion, type their name exactly:`
    );
    if (typed === null) return;
    if (typed.trim() !== stylist.name) {
      window.alert("Name didn't match — nothing was deleted.");
      return;
    }
    const result = await deleteStylist(stylist.id);
    if (!result.ok) {
      window.alert(result.error);
      return;
    }
    router.refresh();
  };

  return (
    <div className="mt-8">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={openAddModal}
          className="flex items-center gap-2 bg-black px-5 py-2.5 text-xs font-medium tracking-wide text-white uppercase hover:bg-off-black"
        >
          <Plus size={14} />
          Add Stylist
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {stylists.map((stylist) => (
          <div
            key={stylist.id}
            className={`bg-white p-5 ${!stylist.isActive ? "opacity-50" : ""}`}
          >
            <div className="flex items-start gap-4">
              <span className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-full bg-mist">
                <Image
                  src={stylist.imageUrl}
                  alt={stylist.name}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </span>
              <div className="min-w-0">
                <p className="truncate font-serif text-lg text-black">
                  {stylist.name}
                </p>
                <p className="text-xs text-off-black/50">
                  {stylist.isActive ? "Active" : "Inactive"}
                </p>
              </div>
            </div>
            <p className="mt-3 line-clamp-2 text-sm text-off-black/70">
              {stylist.bio}
            </p>
            <p className="mt-2 text-xs text-off-black/50">
              {stylist.phone} &middot; {stylist.email}
            </p>
            <div className="mt-4 flex gap-3 border-t border-line pt-4 text-xs font-medium tracking-wide uppercase">
              <button
                type="button"
                onClick={() => openEditModal(stylist)}
                className="text-black underline underline-offset-4"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleToggleActive(stylist)}
                className="text-black underline underline-offset-4"
              >
                {stylist.isActive ? "Deactivate" : "Reactivate"}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(stylist)}
                className="flex items-center gap-1 text-red-600 underline underline-offset-4"
              >
                <Trash2 size={12} />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        title={editingId ? "Edit Stylist" : "Add Stylist"}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      >
        <div className="space-y-4">
          <div>
            <label className="text-xs tracking-wide text-off-black/60 uppercase">
              Name
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-2 w-full border border-line bg-white px-4 py-2.5 text-sm text-black outline-none focus:border-black"
            />
          </div>
          <div>
            <label className="text-xs tracking-wide text-off-black/60 uppercase">
              Bio
            </label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="mt-2 w-full border border-line bg-white px-4 py-2.5 text-sm text-black outline-none focus:border-black"
            />
          </div>
          <ImagePicker
            label="Photo"
            value={form.imageUrl}
            onChange={(url) => setForm({ ...form, imageUrl: url })}
          />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs tracking-wide text-off-black/60 uppercase">
                Phone
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="mt-2 w-full border border-line bg-white px-4 py-2.5 text-sm text-black outline-none focus:border-black"
              />
            </div>
            <div>
              <label className="text-xs tracking-wide text-off-black/60 uppercase">
                Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="mt-2 w-full border border-line bg-white px-4 py-2.5 text-sm text-black outline-none focus:border-black"
              />
            </div>
          </div>

          <div>
            <label className="text-xs tracking-wide text-off-black/60 uppercase">
              Services Offered
            </label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {services.map((service) => (
                <label
                  key={service.id}
                  className="flex items-center gap-2 text-sm text-black"
                >
                  <input
                    type="checkbox"
                    checked={form.serviceIds.includes(service.id)}
                    onChange={() => toggleService(service.id)}
                    className="h-4 w-4 accent-black"
                  />
                  {service.name}
                </label>
              ))}
            </div>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="w-full bg-black px-6 py-3 text-sm font-medium tracking-wide text-white hover:bg-off-black disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Stylist"}
          </button>
        </div>
      </Modal>
    </div>
  );
}
