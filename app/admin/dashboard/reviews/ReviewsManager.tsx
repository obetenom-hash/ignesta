"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Plus, Star, Trash2 } from "lucide-react";
import { Modal } from "@/app/admin/dashboard/components/Modal";
import { ImagePicker } from "@/app/admin/dashboard/components/ImagePicker";
import {
  createReview,
  deleteReview,
  updateReview,
  type ReviewInput,
} from "@/app/actions/admin-reviews";

type ReviewRow = {
  id: string;
  clientName: string;
  reviewText: string;
  rating: number;
  clientImageUrl: string | null;
  isFeatured: boolean;
};

const EMPTY_FORM: ReviewInput = {
  clientName: "",
  reviewText: "",
  rating: 5,
  clientImageUrl: "",
  isFeatured: false,
};

export function ReviewsManager({ reviews }: { reviews: ReviewRow[] }) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ReviewInput>(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (review: ReviewRow) => {
    setEditingId(review.id);
    setForm({
      clientName: review.clientName,
      reviewText: review.reviewText,
      rating: review.rating,
      clientImageUrl: review.clientImageUrl ?? "",
      isFeatured: review.isFeatured,
    });
    setError(null);
    setModalOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    const result = editingId
      ? await updateReview(editingId, form)
      : await createReview(form);
    setSaving(false);
    if (result.ok) {
      setModalOpen(false);
      router.refresh();
    } else {
      setError(result.error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this review? This cannot be undone.")) return;
    await deleteReview(id);
    router.refresh();
  };

  return (
    <div className="mt-8">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={openAdd}
          className="flex items-center gap-2 bg-black px-5 py-2.5 text-xs font-medium tracking-wide text-white uppercase hover:bg-off-black"
        >
          <Plus size={14} />
          Add Review
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {reviews.map((review) => (
          <div key={review.id} className="flex flex-col bg-white p-5">
            <div className="flex items-center justify-between">
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={14}
                    className={
                      i < review.rating
                        ? "fill-black text-black"
                        : "fill-transparent text-line"
                    }
                  />
                ))}
              </div>
              {review.isFeatured && (
                <span className="bg-black px-2 py-0.5 text-[10px] tracking-wide text-white uppercase">
                  Featured
                </span>
              )}
            </div>
            <p className="mt-3 flex-1 text-sm text-off-black/75">
              &ldquo;{review.reviewText}&rdquo;
            </p>
            <div className="mt-3 flex items-center gap-2">
              {review.clientImageUrl && (
                <span className="relative h-8 w-8 flex-shrink-0 overflow-hidden rounded-full">
                  <Image
                    src={review.clientImageUrl}
                    alt={review.clientName}
                    fill
                    sizes="32px"
                    className="object-cover"
                  />
                </span>
              )}
              <p className="text-sm font-medium text-black">{review.clientName}</p>
            </div>
            <div className="mt-4 flex gap-3 border-t border-line pt-4 text-xs font-medium tracking-wide uppercase">
              <button
                type="button"
                onClick={() => openEdit(review)}
                className="text-black underline underline-offset-4"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(review.id)}
                className="flex items-center gap-1 text-red-600 underline underline-offset-4"
              >
                <Trash2 size={12} />
                Delete
              </button>
            </div>
          </div>
        ))}
        {reviews.length === 0 && (
          <p className="col-span-full py-10 text-center text-sm text-off-black/50">
            No reviews yet.
          </p>
        )}
      </div>

      <Modal
        title={editingId ? "Edit Review" : "Add Review"}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      >
        <div className="space-y-4">
          <div>
            <label className="text-xs tracking-wide text-off-black/60 uppercase">
              Client Name
            </label>
            <input
              type="text"
              value={form.clientName}
              onChange={(e) => setForm({ ...form, clientName: e.target.value })}
              className="mt-2 w-full border border-line bg-white px-4 py-2.5 text-sm text-black outline-none focus:border-black"
            />
          </div>
          <div>
            <label className="text-xs tracking-wide text-off-black/60 uppercase">
              Review
            </label>
            <textarea
              rows={3}
              value={form.reviewText}
              onChange={(e) => setForm({ ...form, reviewText: e.target.value })}
              className="mt-2 w-full border border-line bg-white px-4 py-2.5 text-sm text-black outline-none focus:border-black"
            />
          </div>
          <div>
            <label className="text-xs tracking-wide text-off-black/60 uppercase">
              Rating
            </label>
            <div className="mt-2 flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setForm({ ...form, rating: n })}
                  aria-label={`${n} stars`}
                >
                  <Star
                    size={22}
                    className={
                      n <= form.rating
                        ? "fill-black text-black"
                        : "fill-transparent text-line"
                    }
                  />
                </button>
              ))}
            </div>
          </div>
          <ImagePicker
            label="Client Photo (optional)"
            value={form.clientImageUrl}
            onChange={(url) => setForm({ ...form, clientImageUrl: url })}
            optional
          />
          <label className="flex items-center gap-2 text-sm text-black">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              className="h-4 w-4 accent-black"
            />
            Feature on homepage
          </label>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="w-full bg-black px-6 py-3 text-sm font-medium tracking-wide text-white hover:bg-off-black disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Review"}
          </button>
        </div>
      </Modal>
    </div>
  );
}
