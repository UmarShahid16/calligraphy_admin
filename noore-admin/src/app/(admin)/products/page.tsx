"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Plus,
    Search,
    Package,
    Pencil,
    Trash2,
    X,
    Eye,
    Filter,
    CheckCircle2,
    AlertCircle,
    Loader2,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";
import {
    ApiClientError,
    apiRequest,
    apiRequestFull,
    type ApiMeta,
} from "@/lib/api";

interface Category {
    id: string;
    name: string;
    slug: string;
}

interface Product {
    id: string;
    categoryId: string;
    category?: Category;
    name: string;
    slug: string;
    arabicText: string | null;
    description: string | null;
    price: number;
    stock: number;
    imageUrl: string | null;
    isActive: boolean;
    createdAt?: string;
}

interface ProductsResponse {
    items: Product[];
    meta: ApiMeta;
}

interface ProductFormState {
    categoryId: string;
    name: string;
    arabicText: string;
    description: string;
    price: string;
    stock: string;
    imageUrl: string;
    isActive: boolean;
}

const emptyForm: ProductFormState = {
    categoryId: "",
    name: "",
    arabicText: "",
    description: "",
    price: "",
    stock: "0",
    imageUrl: "",
    isActive: true,
};

const PAGE_LIMIT = 20;

type DisplayStatus = "Active" | "Hidden" | "Out of Stock";

function getDisplayStatus(product: Product): DisplayStatus {
    if (!product.isActive) return "Hidden";
    if (product.stock === 0) return "Out of Stock";
    return "Active";
}

function getStatusStyle(status: DisplayStatus) {
    switch (status) {
        case "Active":
            return "bg-green-50 text-green-700";
        case "Hidden":
            return "bg-amber-50 text-amber-700";
        case "Out of Stock":
            return "bg-red-50 text-red-700";
    }
}

function buildProductsQuery(page: number, search: string, categorySlug: string) {
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", String(PAGE_LIMIT));
    if (search.trim()) params.set("search", search.trim());
    if (categorySlug !== "All") params.set("category", categorySlug);
    return `/products/admin/all?${params.toString()}`;
}

export default function ProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [meta, setMeta] = useState<ApiMeta>({
        total: 0,
        page: 1,
        limit: PAGE_LIMIT,
        pages: 0,
    });

    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("All");
    const [statusFilter, setStatusFilter] = useState("All");
    const [page, setPage] = useState(1);
    const [reloadKey, setReloadKey] = useState(0);

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState<ProductFormState>(emptyForm);
    const [formError, setFormError] = useState("");

    const [confirmation, setConfirmation] = useState<{
        title: string;
        message: string;
        confirmText: string;
        product: Product;
    } | null>(null);

    const [toast, setToast] = useState<{
        type: "success" | "error";
        title: string;
        message: string;
    } | null>(null);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setSearch(searchInput);
            setPage(1);
        }, 300);
        return () => window.clearTimeout(timer);
    }, [searchInput]);

    useEffect(() => {
        let active = true;

        const loadCategories = async () => {
            try {
                const data = await apiRequest<Category[]>("/categories");
                if (!active) return;
                setCategories(Array.isArray(data) ? data : []);
            } catch {
                // Handled gracefully when user opens modal or refreshes
            }
        };

        void loadCategories();

        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        let active = true;

        const loadProducts = async () => {
            setLoading(true);
            setLoadError("");
            try {
                const data = await apiRequest<ProductsResponse>(
                    buildProductsQuery(page, search, categoryFilter)
                );
                if (!active) return;
                setProducts(Array.isArray(data.items) ? data.items : []);
                setMeta(
                    data.meta ?? {
                        total: 0,
                        page,
                        limit: PAGE_LIMIT,
                        pages: 0,
                    }
                );
            } catch (err) {
                if (!active) return;
                setLoadError(
                    err instanceof ApiClientError
                        ? err.message
                        : "Failed to load products."
                );
            } finally {
                if (active) setLoading(false);
            }
        };

        void loadProducts();

        return () => {
            active = false;
        };
    }, [page, search, categoryFilter, reloadKey]);

    useEffect(() => {
        if (!toast) return;
        const timeoutId = window.setTimeout(() => {
            setToast(null);
        }, 5000);
        return () => window.clearTimeout(timeoutId);
    }, [toast]);

    const refreshAll = useCallback(() => {
        setReloadKey((prev) => prev + 1);
    }, []);

    const categoryById = useMemo(() => {
        const map = new Map<string, Category>();
        for (const cat of categories) {
            map.set(cat.id, cat);
        }
        return map;
    }, [categories]);

    const visibleProducts = useMemo(() => {
        if (statusFilter === "All") return products;
        return products.filter(
            (product) => getDisplayStatus(product) === statusFilter
        );
    }, [products, statusFilter]);

    const activeCount = products.filter(
        (product) => product.isActive && product.stock > 0
    ).length;

    const outOfStockCount = products.filter(
        (product) => product.stock === 0
    ).length;

    const totalStock = products.reduce(
        (sum, product) => sum + product.stock,
        0
    );

    const openAddModal = () => {
        setEditingId(null);
        setForm({
            ...emptyForm,
            categoryId: categories[0]?.id ?? "",
        });
        setFormError("");
        setShowModal(true);
    };

    const openEditModal = (product: Product) => {
        setEditingId(product.id);
        setForm({
            categoryId: product.categoryId,
            name: product.name,
            arabicText: product.arabicText ?? "",
            description: product.description ?? "",
            price: String(product.price),
            stock: String(product.stock),
            imageUrl: product.imageUrl ?? "",
            isActive: product.isActive,
        });
        setFormError("");
        setShowModal(true);
    };

    const updateField = <K extends keyof ProductFormState>(
        field: K,
        value: ProductFormState[K]
    ) => {
        setForm((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const name = form.name.trim();
        const arabicText = form.arabicText.trim();
        const description = form.description.trim();
        const imageUrl = form.imageUrl.trim();
        const parsedPrice = Number(form.price);
        const parsedStock = Number(form.stock);

        if (name.length < 2) {
            setFormError("Product name must be at least 2 characters.");
            return;
        }

        if (!form.categoryId) {
            setFormError(
                categories.length === 0
                    ? "Create a collection first before adding a product."
                    : "Please select a category."
            );
            return;
        }

        if (!Number.isInteger(parsedPrice) || parsedPrice <= 0) {
            setFormError("Price must be a positive whole number.");
            return;
        }

        if (!Number.isInteger(parsedStock) || parsedStock < 0) {
            setFormError("Stock must be 0 or a positive whole number.");
            return;
        }

        if (imageUrl && !/^https?:\/\/\S+$/i.test(imageUrl)) {
            setFormError(
                "Image URL must start with http:// or https:// (or leave it empty)."
            );
            return;
        }

        const payload = {
            categoryId: form.categoryId,
            name,
            arabicText: arabicText || null,
            description: description || null,
            price: parsedPrice,
            stock: parsedStock,
            imageUrl: imageUrl || null,
            isActive: form.isActive,
        };

        setFormError("");
        setSaving(true);
        try {
            if (editingId !== null) {
                const updated = await apiRequest<Product>(
                    `/products/${editingId}`,
                    {
                        method: "PATCH",
                        body: payload,
                    }
                );
                const category = categoryById.get(updated.categoryId);
                setProducts((prev) =>
                    prev.map((item) =>
                        item.id === editingId
                            ? { ...updated, category: updated.category ?? category }
                            : item
                    )
                );
                setToast({
                    type: "success",
                    title: "Product Updated",
                    message: `"${updated.name}" updated successfully.`,
                });
            } else {
                const created = await apiRequest<Product>("/products", {
                    method: "POST",
                    body: payload,
                });
                setToast({
                    type: "success",
                    title: "Product Created",
                    message: `"${created.name}" created successfully.`,
                });
                if (page !== 1) {
                    setPage(1);
                } else {
                    refreshAll();
                }
            }
            setShowModal(false);
        } catch (err) {
            setFormError(
                err instanceof ApiClientError
                    ? err.message
                    : "Failed to save product."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteRequest = (product: Product) => {
        setConfirmation({
            title: "Delete Product?",
            message: `Are you sure you want to delete "${product.name}"? If this product was used in past orders, the server will hide it instead of permanently deleting it.`,
            confirmText: "Yes, Delete Product",
            product,
        });
    };

    const confirmDelete = async () => {
        if (!confirmation) return;
        const target = confirmation.product;
        setDeleting(true);
        try {
            const result = await apiRequestFull<void>(`/products/${target.id}`, {
                method: "DELETE",
            });
            setConfirmation(null);
            setToast({
                type: "success",
                title: "Product Updated",
                message:
                    result.message || `"${target.name}" deleted successfully.`,
            });
            refreshAll();
        } catch (err) {
            setConfirmation(null);
            setToast({
                type: "error",
                title: "Delete Failed",
                message:
                    err instanceof ApiClientError
                        ? err.message
                        : "Failed to delete product.",
            });
        } finally {
            setDeleting(false);
        }
    };

    const getCategoryName = (product: Product) =>
        product.category?.name ??
        categoryById.get(product.categoryId)?.name ??
        "—";

    return (
        <div className="space-y-8">
            {/* PAGE HEADER */}
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                    <p className="text-[10px] uppercase tracking-[0.3em] text-[#a17c45]">
                        Store Management
                    </p>

                    <h1 className="mt-3 font-serif text-4xl text-[#171713]">
                        Products
                    </h1>

                    <p className="mt-3 text-sm text-[#777064]">
                        Manage your artwork and product inventory.
                    </p>
                </div>

                <div className="flex flex-wrap gap-3">
                    <button
                        type="button"
                        onClick={refreshAll}
                        disabled={loading}
                        className="flex items-center justify-center gap-2 border border-[#d9d0bf] bg-white px-5 py-4 text-[10px] uppercase tracking-[0.2em] text-[#777064] transition hover:border-[#a17c45] hover:text-[#171713] disabled:opacity-60"
                    >
                        <RefreshCw
                            size={15}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>

                    <button
                        type="button"
                        onClick={openAddModal}
                        className="flex items-center justify-center gap-3 bg-[#171713] px-6 py-4 text-[10px] uppercase tracking-[0.2em] text-white transition hover:bg-[#c3a16b] hover:text-[#171713]"
                    >
                        <Plus size={16} />
                        Add New Product
                    </button>
                </div>
            </div>

            {/* SUMMARY CARDS */}
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {[
                    {
                        title: "Total Products",
                        value: loading ? "—" : meta.total,
                        icon: Package,
                    },
                    {
                        title: "Active (This Page)",
                        value: loading ? "—" : activeCount,
                        icon: Eye,
                    },
                    {
                        title: "Out of Stock (Page)",
                        value: loading ? "—" : outOfStockCount,
                        icon: Package,
                    },
                    {
                        title: "Stock Units (Page)",
                        value: loading ? "—" : totalStock,
                        icon: Filter,
                    },
                ].map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div
                            key={stat.title}
                            className="border border-[#e5dfd3] bg-white p-5"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-xs uppercase tracking-wider text-[#777064]">
                                    {stat.title}
                                </p>

                                <div className="flex h-10 w-10 items-center justify-center bg-[#f5f1e8]">
                                    <Icon size={18} className="text-[#a17c45]" />
                                </div>
                            </div>

                            <h3 className="mt-5 font-serif text-3xl text-[#171713]">
                                {stat.value}
                            </h3>
                        </div>
                    );
                })}
            </div>

            {/* PRODUCT TABLE */}
            <div className="border border-[#e5dfd3] bg-white">
                <div className="flex flex-col justify-between gap-5 border-b border-[#e5dfd3] p-5 lg:flex-row lg:items-center">
                    <div>
                        <h2 className="font-serif text-2xl text-[#171713]">
                            All Products
                        </h2>

                        <p className="mt-1 text-xs text-[#777064]">
                            Manage your store inventory.
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <div className="flex items-center border border-[#d9d0bf] px-3">
                            <Search size={16} className="text-[#a17c45]" />

                            <input
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                placeholder="Search products..."
                                className="w-full bg-transparent px-3 py-3 text-xs outline-none sm:w-48"
                            />
                        </div>

                        <select
                            value={categoryFilter}
                            onChange={(e) => {
                                setCategoryFilter(e.target.value);
                                setPage(1);
                            }}
                            className="border border-[#d9d0bf] bg-white px-3 py-3 text-xs outline-none"
                        >
                            <option value="All">All Categories</option>

                            {categories.map((category) => (
                                <option key={category.id} value={category.slug}>
                                    {category.name}
                                </option>
                            ))}
                        </select>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="border border-[#d9d0bf] bg-white px-3 py-3 text-xs outline-none"
                        >
                            <option value="All">All Statuses</option>
                            <option value="Active">Active</option>
                            <option value="Hidden">Hidden</option>
                            <option value="Out of Stock">Out of Stock</option>
                        </select>
                    </div>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-24 text-[#777064]">
                        <Loader2
                            size={28}
                            className="animate-spin text-[#a17c45]"
                        />
                        <p className="mt-4 text-xs uppercase tracking-[0.2em]">
                            Loading products...
                        </p>
                    </div>
                ) : loadError ? (
                    <div className="py-20 text-center">
                        <AlertCircle
                            size={34}
                            className="mx-auto text-red-500"
                        />
                        <h3 className="mt-4 font-serif text-2xl text-[#171713]">
                            Could Not Load Products
                        </h3>
                        <p className="mt-2 text-xs text-[#777064]">
                            {loadError}
                        </p>
                        <button
                            type="button"
                            onClick={refreshAll}
                            className="mt-5 border border-[#171713] px-5 py-3 text-[10px] uppercase tracking-[0.2em] text-[#171713] transition hover:bg-[#171713] hover:text-white"
                        >
                            Try Again
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[850px] text-left">
                                <thead>
                                    <tr className="border-b border-[#e5dfd3] bg-[#faf8f3]">
                                        {[
                                            "Product",
                                            "Category",
                                            "Price",
                                            "Stock",
                                            "Status",
                                            "Actions",
                                        ].map((heading) => (
                                            <th
                                                key={heading}
                                                className="px-5 py-4 text-[9px] uppercase tracking-[0.15em] text-[#777064]"
                                            >
                                                {heading}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>

                                <tbody>
                                    {visibleProducts.map((product) => {
                                        const displayStatus =
                                            getDisplayStatus(product);

                                        return (
                                            <tr
                                                key={product.id}
                                                className="border-b border-[#eee9df] transition hover:bg-[#faf8f3]"
                                            >
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-4">
                                                        {product.imageUrl ? (
                                                            <img
                                                                src={
                                                                    product.imageUrl
                                                                }
                                                                alt={
                                                                    product.name
                                                                }
                                                                className="h-14 w-12 shrink-0 border border-[#c3a16b]/50 object-cover"
                                                            />
                                                        ) : (
                                                            <div className="flex h-14 w-12 shrink-0 items-center justify-center border border-[#c3a16b]/50 bg-[#29251d]">
                                                                <span
                                                                    dir={
                                                                        product.arabicText
                                                                            ? "rtl"
                                                                            : "ltr"
                                                                    }
                                                                    className="px-1 text-center font-serif text-xs text-[#d5b77e]"
                                                                >
                                                                    {product.arabicText ||
                                                                        product.name
                                                                            .charAt(
                                                                                0
                                                                            )
                                                                            .toUpperCase()}
                                                                </span>
                                                            </div>
                                                        )}
                                                        <div>
                                                            <p className="text-sm font-medium text-[#171713]">
                                                                {product.name}
                                                            </p>

                                                            <p className="mt-1 max-w-52 truncate text-[10px] text-[#999080]">
                                                                {product.description ||
                                                                    "No description"}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4 text-xs text-[#777064]">
                                                    {getCategoryName(product)}
                                                </td>

                                                <td className="px-5 py-4 text-xs font-medium text-[#171713]">
                                                    Rs.{" "}
                                                    {product.price.toLocaleString(
                                                        "en-PK"
                                                    )}
                                                </td>

                                                <td className="px-5 py-4 text-xs text-[#171713]">
                                                    {product.stock} units
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`inline-block px-3 py-2 text-[10px] ${getStatusStyle(displayStatus)}`}
                                                    >
                                                        {displayStatus}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                openEditModal(
                                                                    product
                                                                )
                                                            }
                                                            title="Edit product"
                                                            className="cursor-pointer text-[#a17c45] transition hover:text-[#171713]"
                                                        >
                                                            <Pencil size={16} />
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleDeleteRequest(
                                                                    product
                                                                )
                                                            }
                                                            title="Delete product"
                                                            className="cursor-pointer text-red-500 transition hover:text-red-700"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {visibleProducts.length === 0 && (
                            <div className="py-20 text-center">
                                <Package
                                    size={35}
                                    strokeWidth={1}
                                    className="mx-auto text-[#c3a16b]"
                                />

                                <h3 className="mt-4 font-serif text-2xl text-[#171713]">
                                    No Products Found
                                </h3>

                                <p className="mt-2 text-xs text-[#777064]">
                                    {meta.total === 0
                                        ? "Add your first product to get started."
                                        : "Try another search or filter."}
                                </p>
                            </div>
                        )}

                        <div className="flex flex-col items-center justify-between gap-4 border-t border-[#e5dfd3] px-5 py-4 sm:flex-row">
                            <p className="text-xs text-[#777064]">
                                Showing {visibleProducts.length} of {meta.total}{" "}
                                products
                                {meta.pages > 1
                                    ? ` (Page ${meta.page} of ${meta.pages})`
                                    : ""}
                            </p>

                            {meta.pages > 1 && (
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        disabled={page <= 1}
                                        onClick={() =>
                                            setPage((prev) =>
                                                Math.max(1, prev - 1)
                                            )
                                        }
                                        className="flex items-center gap-1 border border-[#d9d0bf] px-3 py-2 text-xs text-[#777064] transition hover:border-[#a17c45] hover:text-[#171713] disabled:opacity-40"
                                    >
                                        <ChevronLeft size={14} />
                                        Prev
                                    </button>

                                    <button
                                        type="button"
                                        disabled={page >= meta.pages}
                                        onClick={() =>
                                            setPage((prev) => prev + 1)
                                        }
                                        className="flex items-center gap-1 border border-[#d9d0bf] px-3 py-2 text-xs text-[#777064] transition hover:border-[#a17c45] hover:text-[#171713] disabled:opacity-40"
                                    >
                                        Next
                                        <ChevronRight size={14} />
                                    </button>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>

            {/* ADD / EDIT PRODUCT MODAL */}
            {showModal && (
                <div
                    className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/60 px-4 py-8 backdrop-blur-sm sm:items-center"
                    onClick={() => {
                        if (!saving) setShowModal(false);
                    }}
                >
                    <div
                        className="relative my-auto w-full max-w-2xl bg-[#f5f1e8] p-6 shadow-2xl sm:p-8"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={() => setShowModal(false)}
                            disabled={saving}
                            aria-label="Close product form"
                            className="absolute right-5 top-5 text-[#777064] hover:text-black disabled:opacity-50"
                        >
                            <X size={20} />
                        </button>

                        <p className="text-[10px] uppercase tracking-[0.25em] text-[#a17c45]">
                            Inventory Management
                        </p>

                        <h2 className="mt-3 font-serif text-3xl text-[#171713]">
                            {editingId !== null
                                ? "Edit Product"
                                : "Add New Product"}
                        </h2>

                        <p className="mt-2 text-xs text-[#777064]">
                            Enter the details of your artwork below.
                        </p>

                        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                                        Product Name *
                                    </label>

                                    <input
                                        value={form.name}
                                        onChange={(e) => {
                                            updateField("name", e.target.value);
                                            setFormError("");
                                        }}
                                        placeholder="Enter product name"
                                        className="w-full border border-[#d9d0bf] bg-white px-4 py-3 text-sm outline-none focus:border-[#a17c45]"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                                        Category *
                                    </label>

                                    <select
                                        value={form.categoryId}
                                        onChange={(e) => {
                                            updateField(
                                                "categoryId",
                                                e.target.value
                                            );
                                            setFormError("");
                                        }}
                                        className="w-full border border-[#d9d0bf] bg-white px-4 py-3 text-sm outline-none focus:border-[#a17c45]"
                                    >
                                        <option value="">
                                            Select category
                                        </option>
                                        {categories.map((category) => (
                                            <option
                                                key={category.id}
                                                value={category.id}
                                            >
                                                {category.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                                        Price (PKR) *
                                    </label>

                                    <input
                                        type="number"
                                        min="1"
                                        step="1"
                                        value={form.price}
                                        onChange={(e) => {
                                            updateField(
                                                "price",
                                                e.target.value
                                            );
                                            setFormError("");
                                        }}
                                        placeholder="18500"
                                        className="w-full border border-[#d9d0bf] bg-white px-4 py-3 text-sm outline-none focus:border-[#a17c45]"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                                        Stock Quantity
                                    </label>

                                    <input
                                        type="number"
                                        min="0"
                                        step="1"
                                        value={form.stock}
                                        onChange={(e) => {
                                            updateField(
                                                "stock",
                                                e.target.value
                                            );
                                            setFormError("");
                                        }}
                                        className="w-full border border-[#d9d0bf] bg-white px-4 py-3 text-sm outline-none focus:border-[#a17c45]"
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                                        Arabic Text (Optional)
                                    </label>

                                    <input
                                        value={form.arabicText}
                                        onChange={(e) =>
                                            updateField(
                                                "arabicText",
                                                e.target.value
                                            )
                                        }
                                        placeholder="بسم الله"
                                        dir="rtl"
                                        className="w-full border border-[#d9d0bf] bg-white px-4 py-3 text-lg outline-none focus:border-[#a17c45]"
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                                        Product Image URL (Optional)
                                    </label>

                                    <input
                                        type="url"
                                        value={form.imageUrl}
                                        onChange={(e) => {
                                            updateField(
                                                "imageUrl",
                                                e.target.value
                                            );
                                            setFormError("");
                                        }}
                                        placeholder="https://example.com/product.jpg"
                                        className="w-full border border-[#d9d0bf] bg-white px-4 py-3 text-sm outline-none focus:border-[#a17c45]"
                                    />

                                    <p className="mt-2 text-[10px] text-[#999080]">
                                        Optional — leave blank if you don&apos;t
                                        have an image URL yet. Direct upload can
                                        be added later.
                                    </p>
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                                    Description (Optional)
                                </label>

                                <textarea
                                    value={form.description}
                                    onChange={(e) =>
                                        updateField(
                                            "description",
                                            e.target.value
                                        )
                                    }
                                    rows={3}
                                    placeholder="Describe your artwork..."
                                    className="w-full resize-none border border-[#d9d0bf] bg-white px-4 py-3 text-sm outline-none focus:border-[#a17c45]"
                                />
                            </div>

                            <label className="flex cursor-pointer items-center gap-3 border border-[#d9d0bf] bg-white p-4">
                                <input
                                    type="checkbox"
                                    checked={form.isActive}
                                    onChange={(e) =>
                                        updateField(
                                            "isActive",
                                            e.target.checked
                                        )
                                    }
                                    className="h-4 w-4 accent-[#a17c45]"
                                />
                                <div>
                                    <p className="text-sm text-[#171713]">
                                        Active on Storefront
                                    </p>
                                    <p className="mt-1 text-[10px] text-[#777064]">
                                        Uncheck to hide this product from
                                        customers.
                                    </p>
                                </div>
                            </label>

                            {/* PREVIEW */}
                            <div className="flex h-36 items-center justify-center overflow-hidden border border-[#c3a16b]/50 bg-[#29251d]">
                                {form.imageUrl.trim() &&
                                /^https?:\/\/\S+$/i.test(
                                    form.imageUrl.trim()
                                ) ? (
                                    <img
                                        src={form.imageUrl.trim()}
                                        alt="Product preview"
                                        className="h-full w-full object-contain"
                                    />
                                ) : (
                                    <span
                                        dir={form.arabicText ? "rtl" : "ltr"}
                                        className="font-serif text-3xl text-[#d5b77e]"
                                    >
                                        {form.arabicText ||
                                            form.name ||
                                            "نور"}
                                    </span>
                                )}
                            </div>

                            {formError && (
                                <p className="border border-red-200 bg-red-50 p-3 text-xs text-red-600">
                                    {formError}
                                </p>
                            )}

                            <div className="flex flex-col-reverse gap-3 border-t border-[#d9d0bf] pt-5 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    disabled={saving}
                                    className="border border-[#d9d0bf] px-6 py-4 text-[10px] uppercase tracking-wider text-[#777064] hover:bg-white disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex items-center justify-center gap-2 bg-[#171713] px-7 py-4 text-[10px] uppercase tracking-[0.15em] text-white transition hover:bg-[#c3a16b] hover:text-[#171713] disabled:opacity-60"
                                >
                                    {saving ? (
                                        <Loader2
                                            size={15}
                                            className="animate-spin"
                                        />
                                    ) : (
                                        <Plus size={15} />
                                    )}
                                    {saving
                                        ? "Saving..."
                                        : editingId !== null
                                          ? "Save Changes"
                                          : "Create Product"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* TOAST */}
            {toast && (
                <div
                    role="status"
                    aria-live="polite"
                    className={`fixed left-1/2 top-24 z-[300] flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-start gap-3 border bg-white p-4 shadow-2xl ${
                        toast.type === "success"
                            ? "border-green-200"
                            : "border-red-200"
                    }`}
                >
                    {toast.type === "success" ? (
                        <CheckCircle2
                            size={22}
                            className="mt-0.5 shrink-0 text-green-600"
                        />
                    ) : (
                        <AlertCircle
                            size={22}
                            className="mt-0.5 shrink-0 text-red-600"
                        />
                    )}
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#171713]">
                            {toast.title}
                        </p>
                        <p className="mt-1 text-xs leading-5 text-[#777064]">
                            {toast.message}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setToast(null)}
                        aria-label="Dismiss notification"
                        className="text-[#999080] transition hover:text-[#171713]"
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            {/* DELETE CONFIRMATION MODAL */}
            {confirmation && (
                <div
                    className="fixed inset-0 z-[200] flex items-center justify-center bg-[#171713]/70 px-4 backdrop-blur-sm"
                    onClick={() => {
                        if (!deleting) setConfirmation(null);
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="delete-product-title"
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-md border border-[#c3a16b]/40 bg-[#f5f1e8] p-7 shadow-2xl sm:p-9"
                    >
                        <div className="flex h-14 w-14 items-center justify-center border border-red-200 bg-red-50 text-red-600">
                            <Trash2 size={24} />
                        </div>

                        <p className="mt-7 text-[9px] uppercase tracking-[0.3em] text-[#a17c45]">
                            NOORÉ INVENTORY MANAGEMENT
                        </p>

                        <h3
                            id="delete-product-title"
                            className="mt-3 font-serif text-3xl text-[#171713]"
                        >
                            {confirmation.title}
                        </h3>

                        <p className="mt-4 text-sm leading-7 text-[#777064]">
                            {confirmation.message}
                        </p>

                        <div className="my-7 h-px bg-[#d9d0bf]" />

                        <div className="flex flex-col-reverse gap-3 sm:flex-row">
                            <button
                                type="button"
                                onClick={() => setConfirmation(null)}
                                disabled={deleting}
                                className="flex-1 border border-[#d9d0bf] px-4 py-4 text-[10px] uppercase tracking-[0.15em] text-[#777064] transition hover:bg-[#eae4d8] disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={() => void confirmDelete()}
                                disabled={deleting}
                                className="flex flex-1 items-center justify-center gap-2 bg-red-700 px-4 py-4 text-[10px] uppercase tracking-[0.12em] text-white transition hover:bg-red-800 disabled:opacity-60"
                            >
                                {deleting && (
                                    <Loader2
                                        size={14}
                                        className="animate-spin"
                                    />
                                )}
                                {deleting
                                    ? "Deleting..."
                                    : confirmation.confirmText}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
