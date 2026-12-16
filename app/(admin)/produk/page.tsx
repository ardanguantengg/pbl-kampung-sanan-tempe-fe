"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Plus } from "lucide-react";
import { api, getFullImageUrl } from "@/services/api";
import { validateImageFile } from "@/services/imageUpload";
import { useErrorHandler } from "@/hooks/use-error-handler";
import ErrorAlert from "@/components/ErrorAlert";
import type { ProductItem, ProductFormData, StoreOption } from "@/types/produk";

import ProductToolbar from "./components/ProductToolbar";
import ProductTable from "./components/ProductTable";
import ProductForm from "./components/ProductForm";
import DeleteConfirmation from "./components/DeleteConfirmation";

// Batas harga (MAX harus sama dengan di ProductForm.tsx)
const MIN_PRICE = 5000;
const MAX_PRICE = 1_000_000_000;

export default function ProdukPage() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [stores, setStores] = useState<StoreOption[]>([]);
  const [loading, setLoading] = useState(false);
  const { error, status, handleError, clearError } = useErrorHandler();
  const [searchQuery, setSearchQuery] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [selectedStoreFilter, setSelectedStoreFilter] =
    useState<string>("Semua");
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(100);
  const [totalData, setTotalData] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);

  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState<ProductFormData>({
    store_id: "",
    name: "",
    price: "",
    variant: "",
    size: "250g",
    description: "",
    status: "Tersedia",
    image: "",
    imageFile: null,
  });

  const fetchStores = useCallback(async () => {
    try {
      clearError();
      const perPage = 100;
      const firstPage = await api.stores.getAll({ page: 1, perPage });

      if (!firstPage.success) {
        throw new Error("Gagal mengambil daftar toko");
      }

      const remainingPages = await Promise.all(
        Array.from(
          { length: firstPage.pagination.totalPages - 1 },
          (_, index) => api.stores.getAll({ page: index + 2, perPage }),
        ),
      );

      if (remainingPages.some((page) => !page.success)) {
        throw new Error("Gagal mengambil daftar toko");
      }

      const allStores = [
        ...firstPage.data,
        ...remainingPages.flatMap((page) => page.data),
      ];

      setStores(allStores);

      if (allStores.length > 0) {
        setFormData((prev) => ({
          ...prev,
          store_id: prev.store_id || String(allStores[0].id),
        }));
      }
    } catch (err) {
      console.error("Failed to load stores:", err);
      handleError(err);
    }
  }, [clearError, handleError]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Load data when pagination filters change.
    fetchStores();
  }, [fetchStores]);

  const fetchProducts = useCallback(async () => {
    try {
      clearError();
      setLoading(true);

      const res = await api.products.getAll({
        search: appliedSearch || undefined,
        store_id:
          selectedStoreFilter !== "Semua"
            ? parseInt(selectedStoreFilter, 10)
            : undefined,
        page: currentPage,
        perPage,
      });

      if (res.success) {
        setProducts(res.data);
        setTotalData(res.pagination?.totalData ?? res.data.length);
        const nextTotalPages = res.pagination?.totalPages ?? 0;
        setTotalPages(nextTotalPages);

        if (currentPage > Math.max(nextTotalPages, 1)) {
          setCurrentPage(Math.max(nextTotalPages, 1));
        }
      }
    } catch (err) {
      console.error("Failed to load products:", err);
      handleError(err);
    } finally {
      setLoading(false);
    }
  }, [
    appliedSearch,
    selectedStoreFilter,
    currentPage,
    perPage,
    handleError,
    clearError,
  ]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Load data when pagination filters change.
    fetchProducts();
  }, [fetchProducts]);

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextSearch = searchQuery.trim();

    if (nextSearch === appliedSearch && currentPage === 1) {
      fetchProducts();
      return;
    }

    setCurrentPage(1);
    setAppliedSearch(nextSearch);
  };

  const resetForm = () => {
    setFormData({
      store_id: stores.length > 0 ? String(stores[0].id) : "",
      name: "",
      price: "",
      variant: "",
      size: "250g",
      description: "",
      status: "Tersedia",
      image: "",
      imageFile: null,
    });

    setEditingId(null);
    setFormError(null);
  };

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = event.target;
    const inputElement = event.target as HTMLInputElement;

    if (inputElement.files && inputElement.files[0]) {
      const file = inputElement.files[0];
      const imageError = validateImageFile(file);

      if (imageError) {
        inputElement.value = "";
        setFormError(imageError);
        return;
      }

      const fileUrl = URL.createObjectURL(file);
      setFormError(null);

      setFormData((prev) => ({
        ...prev,
        image: fileUrl,
        imageFile: file,
      }));

      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    clearError();

    // Validasi harga (minimal & maksimal)
    const priceNumber = Number(formData.price);

    if (!formData.price || Number.isNaN(priceNumber)) {
      setFormError("Harga wajib diisi");
      return;
    }

    if (priceNumber < MIN_PRICE) {
      setFormError(`Harga minimal Rp ${MIN_PRICE.toLocaleString("en-US")}`);
      return;
    }

    if (priceNumber > MAX_PRICE) {
      setFormError(`Harga maksimal Rp ${MAX_PRICE.toLocaleString("en-US")}`);
      return;
    }

    setSubmitting(true);

    try {
      const data = new FormData();

      data.append("store_id", formData.store_id);
      data.append("name", formData.name.trim());
      data.append("price", formData.price);
      data.append("variant", formData.variant.trim());
      data.append("size", formData.size.trim());
      data.append("description", formData.description.trim());
      data.append("status", formData.status);

      if (formData.imageFile) {
        data.append("image", formData.imageFile);
      } else if (formData.image.startsWith("http")) {
        data.append("image", formData.image);
      }

      if (editingId !== null) {
        await api.products.update(editingId, data);
      } else {
        await api.products.create(data);
      }

      setIsFormOpen(false);
      resetForm();
      await fetchProducts();
    } catch (err: unknown) {
      console.error("Error saving product:", err);

      setFormError(
        err instanceof Error ? err.message : "Gagal menyimpan data produk",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (product: ProductItem) => {
    setEditingId(product.id);

    setFormData({
      store_id: String(product.store_id),
      name: product.name,
      // Math.floor biar harga "20000.00" dari database jadi "20000"
      price: String(Math.floor(Number(product.price))),
      variant: product.variant || "",
      size: product.size || "",
      description: product.description || "",
      status: product.status,
      image: product.image ? getFullImageUrl(product.image) || "" : "",
      imageFile: null,
    });

    setFormError(null);
    setIsFormOpen(true);
  };

  const handleDelete = async () => {
    if (deleteTargetId === null) return;

    try {
      clearError();
      await api.products.delete(deleteTargetId);

      setDeleteTargetId(null);
      await fetchProducts();
    } catch (err) {
      console.error("Failed to delete product:", err);
      handleError(err);
    }
  };

  return (
    <div>
      <ErrorAlert error={error} status={status} onDismiss={clearError} />
      <div className="page-title-row">
        <div>
          <h1>Manajemen Produk Olahan Tempe</h1>
          <p>
            Kelola katalog seluruh produk keripik tempe dari setiap toko di
            Sentra Sanan.
          </p>
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={() => {
            resetForm();
            setIsFormOpen(true);
          }}
        >
          <Plus size={17} />
          Tambah Produk
        </button>
      </div>

      <ProductToolbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedStoreFilter={selectedStoreFilter}
        setSelectedStoreFilter={(value) => {
          setCurrentPage(1);
          setSelectedStoreFilter(value);
        }}
        stores={stores}
        onSearch={handleSearch}
      />

      <ProductTable
        products={products}
        loading={loading}
        totalData={totalData}
        currentPage={currentPage}
        perPage={perPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        onPerPageChange={(value) => {
          setCurrentPage(1);
          setPerPage(value);
        }}
        onEdit={handleEdit}
        onDelete={setDeleteTargetId}
      />

      <ProductForm
        isOpen={isFormOpen}
        editingId={editingId}
        formData={formData}
        stores={stores}
        formError={formError}
        submitting={submitting}
        onClose={() => {
          if (!submitting) {
            setIsFormOpen(false);
            setFormError(null);
          }
        }}
        onChange={handleChange}
        onSubmit={handleSubmit}
      />

      <DeleteConfirmation
        isOpen={deleteTargetId !== null}
        onCancel={() => setDeleteTargetId(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
