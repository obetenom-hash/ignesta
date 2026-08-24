"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Modal } from "@/app/admin/dashboard/components/Modal";
import { ImagePicker } from "@/app/admin/dashboard/components/ImagePicker";
import { ServiceThumb } from "@/app/components/ServiceThumb";
import { formatDuration, formatPrice } from "@/lib/format";
import {
  createService,
  deleteService,
  updateService,
  type ServiceInput,
} from "@/app/actions/admin-services";
import {
  createProduct,
  deleteProduct,
  updateProduct,
  type ProductInput,
} from "@/app/actions/admin-products";

type ServiceRow = {
  id: string;
  name: string;
  description: string;
  category: string;
  durationMinutes: number;
  price: number;
  imageUrl: string | null;
  isFeatured: boolean;
};

type ProductRow = {
  id: string;
  name: string;
  description: string;
  category: string;
  ingredients: string;
  usageDirections: string;
  price: number;
  stock: number;
  imageUrl: string;
  isFeatured: boolean;
};

const EMPTY_SERVICE: ServiceInput = {
  name: "",
  description: "",
  category: "",
  durationMinutes: 60,
  price: 0,
  imageUrl: "",
  isFeatured: false,
};

const EMPTY_PRODUCT: ProductInput = {
  name: "",
  description: "",
  category: "",
  ingredients: "",
  usageDirections: "",
  price: 0,
  stock: 0,
  imageUrl: "",
  isFeatured: false,
};

export function CatalogManager({
  services,
  products,
}: {
  services: ServiceRow[];
  products: ProductRow[];
}) {
  const [tab, setTab] = useState<"services" | "products">("services");

  return (
    <div className="mt-8">
      <div className="flex gap-2">
        {(["services", "products"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-5 py-2.5 text-xs font-medium tracking-wide uppercase ${
              tab === t ? "bg-black text-white" : "border border-line text-black"
            }`}
          >
            {t === "services" ? "Services" : "Products"}
          </button>
        ))}
      </div>

      {tab === "services" ? (
        <ServicesPanel services={services} />
      ) : (
        <ProductsPanel products={products} />
      )}
    </div>
  );
}

function ServicesPanel({ services }: { services: ServiceRow[] }) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ServiceInput>(EMPTY_SERVICE);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_SERVICE);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (service: ServiceRow) => {
    setEditingId(service.id);
    setForm({
      name: service.name,
      description: service.description,
      category: service.category,
      durationMinutes: service.durationMinutes,
      price: service.price,
      imageUrl: service.imageUrl ?? "",
      isFeatured: service.isFeatured,
    });
    setError(null);
    setModalOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    const result = editingId
      ? await updateService(editingId, form)
      : await createService(form);
    setSaving(false);
    if (result.ok) {
      setModalOpen(false);
      router.refresh();
    } else {
      setError(result.error);
    }
  };

  const handleDelete = async (service: ServiceRow) => {
    if (!window.confirm(`Delete "${service.name}"? This cannot be undone.`)) return;
    const result = await deleteService(service.id);
    if (!result.ok) {
      window.alert(result.error);
      return;
    }
    router.refresh();
  };

  return (
    <div className="mt-6">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={openAdd}
          className="flex items-center gap-2 bg-black px-5 py-2.5 text-xs font-medium tracking-wide text-white uppercase hover:bg-off-black"
        >
          <Plus size={14} />
          Add Service
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <div key={service.id} className="bg-white p-5">
            <ServiceThumb
              imageUrl={service.imageUrl}
              alt={service.name}
              sizes="(min-width: 1024px) 30vw, 90vw"
              className="aspect-video w-full"
            />
            <div className="mt-4 flex items-center justify-between">
              <span className="text-[11px] tracking-[0.2em] text-off-black/45 uppercase">
                {service.category}
              </span>
              {service.isFeatured && (
                <span className="bg-black px-2 py-0.5 text-[10px] tracking-wide text-white uppercase">
                  Featured
                </span>
              )}
            </div>
            <p className="mt-1 font-serif text-lg text-black">{service.name}</p>
            <p className="mt-1 text-sm text-off-black/60">
              {formatPrice(service.price)} &middot;{" "}
              {formatDuration(service.durationMinutes)}
            </p>
            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={() => openEdit(service)}
                className="text-xs font-medium tracking-wide text-black underline underline-offset-4 uppercase"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(service)}
                className="flex items-center gap-1 text-xs font-medium tracking-wide text-red-600 underline underline-offset-4 uppercase"
              >
                <Trash2 size={12} />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        title={editingId ? "Edit Service" : "Add Service"}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      >
        <div className="space-y-4">
          <Field label="Name">
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-2 w-full border border-line bg-white px-4 py-2.5 text-sm text-black outline-none focus:border-black"
            />
          </Field>
          <Field label="Description">
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-2 w-full border border-line bg-white px-4 py-2.5 text-sm text-black outline-none focus:border-black"
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Category">
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="mt-2 w-full border border-line bg-white px-4 py-2.5 text-sm text-black outline-none focus:border-black"
              />
            </Field>
            <Field label="Duration (minutes)">
              <input
                type="number"
                min={1}
                value={form.durationMinutes}
                onChange={(e) =>
                  setForm({ ...form, durationMinutes: Number(e.target.value) })
                }
                className="mt-2 w-full border border-line bg-white px-4 py-2.5 text-sm text-black outline-none focus:border-black"
              />
            </Field>
          </div>
          <Field label="Price (NGN)">
            <input
              type="number"
              min={0}
              value={form.price}
              onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
              className="mt-2 w-full border border-line bg-white px-4 py-2.5 text-sm text-black outline-none focus:border-black"
            />
          </Field>
          <ImagePicker
            label="Photo (optional)"
            value={form.imageUrl}
            onChange={(url) => setForm({ ...form, imageUrl: url })}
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
            {saving ? "Saving..." : "Save Service"}
          </button>
        </div>
      </Modal>
    </div>
  );
}

function ProductsPanel({ products }: { products: ProductRow[] }) {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductInput>(EMPTY_PRODUCT);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_PRODUCT);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (product: ProductRow) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description,
      category: product.category,
      ingredients: product.ingredients,
      usageDirections: product.usageDirections,
      price: product.price,
      stock: product.stock,
      imageUrl: product.imageUrl,
      isFeatured: product.isFeatured,
    });
    setError(null);
    setModalOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    const result = editingId
      ? await updateProduct(editingId, form)
      : await createProduct(form);
    setSaving(false);
    if (result.ok) {
      setModalOpen(false);
      router.refresh();
    } else {
      setError(result.error);
    }
  };

  const handleDelete = async (product: ProductRow) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    await deleteProduct(product.id);
    router.refresh();
  };

  return (
    <div className="mt-6">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={openAdd}
          className="flex items-center gap-2 bg-black px-5 py-2.5 text-xs font-medium tracking-wide text-white uppercase hover:bg-off-black"
        >
          <Plus size={14} />
          Add Product
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <div key={product.id} className="bg-white p-5">
            <div className="relative aspect-square w-full overflow-hidden bg-mist">
              <Image
                src={product.imageUrl}
                alt={product.name}
                fill
                sizes="(min-width: 1024px) 30vw, 90vw"
                className="object-cover"
              />
              {product.isFeatured && (
                <span className="absolute top-3 left-3 bg-black px-2.5 py-1 text-[10px] tracking-wide text-white uppercase">
                  Featured
                </span>
              )}
            </div>
            <p className="mt-4 font-serif text-lg text-black">{product.name}</p>
            <p className="mt-1 text-sm text-off-black/60">
              {formatPrice(product.price)} &middot; {product.stock} in stock
            </p>
            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={() => openEdit(product)}
                className="text-xs font-medium tracking-wide text-black underline underline-offset-4 uppercase"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(product)}
                className="flex items-center gap-1 text-xs font-medium tracking-wide text-red-600 underline underline-offset-4 uppercase"
              >
                <Trash2 size={12} />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        title={editingId ? "Edit Product" : "Add Product"}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      >
        <div className="space-y-4">
          <Field label="Name">
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-2 w-full border border-line bg-white px-4 py-2.5 text-sm text-black outline-none focus:border-black"
            />
          </Field>
          <Field label="Description">
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-2 w-full border border-line bg-white px-4 py-2.5 text-sm text-black outline-none focus:border-black"
            />
          </Field>
          <Field label="Category">
            <input
              type="text"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="mt-2 w-full border border-line bg-white px-4 py-2.5 text-sm text-black outline-none focus:border-black"
            />
          </Field>
          <ImagePicker
            label="Photo"
            value={form.imageUrl}
            onChange={(url) => setForm({ ...form, imageUrl: url })}
          />
          <div className="grid grid-cols-2 gap-4">
            <Field label="Price (NGN)">
              <input
                type="number"
                min={0}
                value={form.price}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                className="mt-2 w-full border border-line bg-white px-4 py-2.5 text-sm text-black outline-none focus:border-black"
              />
            </Field>
            <Field label="Stock">
              <input
                type="number"
                min={0}
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                className="mt-2 w-full border border-line bg-white px-4 py-2.5 text-sm text-black outline-none focus:border-black"
              />
            </Field>
          </div>
          <Field label="Ingredients (comma-separated)">
            <input
              type="text"
              value={form.ingredients}
              onChange={(e) => setForm({ ...form, ingredients: e.target.value })}
              className="mt-2 w-full border border-line bg-white px-4 py-2.5 text-sm text-black outline-none focus:border-black"
            />
          </Field>
          <Field label="Usage Directions">
            <textarea
              rows={2}
              value={form.usageDirections}
              onChange={(e) => setForm({ ...form, usageDirections: e.target.value })}
              className="mt-2 w-full border border-line bg-white px-4 py-2.5 text-sm text-black outline-none focus:border-black"
            />
          </Field>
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
            {saving ? "Saving..." : "Save Product"}
          </button>
        </div>
      </Modal>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs tracking-wide text-off-black/60 uppercase">
        {label}
      </label>
      {children}
    </div>
  );
}
