"use client";

import { useState, useEffect, useCallback } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { api, getFullImageUrl } from "@/services/api";
import { validateImageFile } from "@/services/imageUpload";
import { useErrorHandler } from "@/hooks/use-error-handler";
import ErrorAlert from "@/components/ErrorAlert";
import HampersHeader from "./components/HampersHeader";
import HampersSearch from "./components/HampersSearch";
import HampersList from "./components/HampersList";
import HampersFormModal from "./components/HampersFormModal";
import HampersDeleteModal from "./components/HampersDeleteModal";

import type { HamperItem, HamperFormData } from "@/types/hampers";

// Batas (MAX_PRICE dan MAX_ITEMS harus sama dengan di HampersFormModal.tsx)
const MIN_PRICE = 5000;
const MAX_PRICE = 1_000_000_000;
const MAX_ITEMS = 100;

interface ProductOption {
  id: number;
  store_id: number;
}

interface StoreOption {
  id: number;
  name: string;
}

const defaultForm: HamperFormData = {
  name: "",
  storeId: "",
  jumlahProduk: "",
  price: "",
  status: "Aktif",
  image: "",
  imageFile: null,
  description: "",
};

export default function HampersPage() {
  const [hampers, setHampers] = useState<HamperItem[]>([]);
  const [availableProducts, setAvailableProducts] = useState<ProductOption[]>(
    [],
  );
  const [availableStores, setAvailableStores] = useState<StoreOption[]>([]);
  const { error, status, handleError, clearError } = useErrorHandler();
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [storeFilter, setStoreFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(100);
  const [totalData, setTotalData] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);

  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<HamperFormData>(defaultForm);

  const fetchHampers = useCallback(async () => {
    try {
      clearError();
      setLoading(true);

      const res = await api.hampers.getAll({
        search: searchQuery || undefined,
        store_id: storeFilter ? Number(storeFilter) : undefined,
        page: currentPage,
        perPage,
      });

      if (res.success) {
        setHampers(res.data);
        setTotalData(res.pagination?.totalData ?? res.data.length);
        const nextTotalPages = res.pagination?.totalPages ?? 0;
        setTotalPages(nextTotalPages);

        if (currentPage > Math.max(nextTotalPages, 1)) {
          setCurrentPage(Math.max(nextTotalPages, 1));
        }
      }
    } catch (err) {
      console.error("Failed to load hampers:", err);
      handleError(err);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, storeFilter, currentPage, perPage, handleError, clearError]);
  const fetchProducts = useCallback(async () => {
    try {
      clearError();
      const res = await api.products.getAll();

      if (res.success) {
        setAvailableProducts(res.data);
      }
    } catch (err) {
      console.error("Failed to load products:", err);
      handleError(err);
    }
  }, [clearError, handleError]);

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

      setAvailableStores([
        ...firstPage.data,
        ...remainingPages.flatMap((page) => page.data),
      ]);
    } catch (err) {
      console.error("Failed to load products:", err);
      handleError(err);
    }
  }, [clearError, handleError]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Load data when pagination filters change.
    fetchHampers();
  }, [fetchHampers]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Load form options from the API.
    fetchProducts();
    fetchStores();
  }, [fetchProducts, fetchStores]);

  const resetForm = () => {
    setFormData({ ...defaultForm });
    setEditingId(null);
    setFormError(null);
  };

  const closeForm = () => {
    if (submitting) return;

    setIsFormOpen(false);
    resetForm();
  };

  const handleChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = event.target;
    const inputEl = event.target as HTMLInputElement;

    if (inputEl.files && inputEl.files[0]) {
      const file = inputEl.files[0];
      const imageError = validateImageFile(file);

      if (imageError) {
        inputEl.value = "";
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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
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

    // Validasi jumlah produk (boleh kosong, nanti dianggap 1)
    if (formData.jumlahProduk) {
      const itemsNumber = Number(formData.jumlahProduk);

      if (
        Number.isNaN(itemsNumber) ||
        itemsNumber < 1 ||
        itemsNumber > MAX_ITEMS
      ) {
        setFormError(`Jumlah produk harus antara 1 sampai ${MAX_ITEMS}`);
        return;
      }
    }

    setSubmitting(true);

    try {
      const storeProducts = formData.storeId
        ? availableProducts.filter(
            (p) => String(p.store_id) === String(formData.storeId),
          )
        : availableProducts;

      const count = Math.max(1, parseInt(formData.jumlahProduk, 10) || 1);

      const itemsToUse = storeProducts.slice(0, count);

      const items =
        itemsToUse.length > 0
          ? itemsToUse.map((p) => ({
              product_id: p.id,
              quantity: 1,
            }))
          : availableProducts.length > 0
            ? [
                {
                  product_id: availableProducts[0].id,
                  quantity: 1,
                },
              ]
            : [];

      const data = new FormData();

      data.append("name", formData.name.trim());
      data.append("price", formData.price);
      data.append("description", formData.description.trim());
      data.append("status", formData.status);
      data.append("items", JSON.stringify(items));

      if (formData.imageFile) {
        data.append("image", formData.imageFile);
      } else if (formData.image.startsWith("http")) {
        data.append("image", formData.image);
      }

      if (editingId !== null) {
        await api.hampers.update(editingId, data);
      } else {
        await api.hampers.create(data);
      }

      setIsFormOpen(false);
      resetForm();
      await fetchHampers();
    } catch (err: unknown) {
      console.error("Error saving hamper:", err);

      const message =
        err instanceof Error ? err.message : "Gagal menyimpan hampers";

      setFormError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (hamper: HamperItem) => {
    setEditingId(hamper.id);

    const firstItem = hamper.items?.[0];

    const storeId = firstItem
      ? String(
          availableProducts.find((p) => p.id === firstItem.product_id)
            ?.store_id || "",
        )
      : "";

    setFormData({
      name: hamper.name,
      storeId,
      jumlahProduk: String(hamper.items?.length || hamper.item_count || ""),
      // Math.floor biar harga "20000.00" dari database jadi "20000"
      price: String(Math.floor(Number(hamper.price))),
      status: hamper.status,
      image: hamper.image ? getFullImageUrl(hamper.image) || "" : "",
      imageFile: null,
      description: hamper.description || "",
    });

    setFormError(null);
    setIsFormOpen(true);
  };

  const handleDelete = async () => {
    if (deleteTargetId === null) return;

    try {
      clearError();
      await api.hampers.delete(deleteTargetId);
      setDeleteTargetId(null);
      await fetchHampers();
    } catch (err) {
      console.error("Failed to load products:", err);
      handleError(err);
    }
  };

  return (
    <div>
      <HampersHeader
        onAdd={() => {
          resetForm();
          setIsFormOpen(true);
        }}
      />

      <ErrorAlert error={error} status={status} onDismiss={clearError} />

      <HampersSearch
        searchQuery={searchQuery}
        selectedStoreFilter={storeFilter}
        stores={availableStores}
        onSearchChange={(value) => {
          setCurrentPage(1);
          setSearchQuery(value);
        }}
        onStoreFilterChange={(value) => {
          setCurrentPage(1);
          setStoreFilter(value);
        }}
      />

      <HampersList
        hampers={hampers}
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

      <HampersFormModal
        isOpen={isFormOpen}
        editingId={editingId}
        formData={formData}
        availableStores={availableStores}
        onStoreChange={(storeId) => {
          setFormData((prev) => ({ ...prev, storeId }));
        }}
        formError={formError}
        submitting={submitting}
        onClose={closeForm}
        onChange={handleChange}
        onSubmit={handleSubmit}
      />

      <HampersDeleteModal
        isOpen={deleteTargetId !== null}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
