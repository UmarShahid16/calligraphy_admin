"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
    Layers,
    ArrowUpRight,
    CheckCircle2,
    AlertCircle,
    FileText,
    ImageIcon,
    Loader2,
    RefreshCw,
} from "lucide-react";
import { ApiClientError, apiRequest } from "@/lib/api";

interface Category {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    imageUrl: string | null;
    createdAt?: string;
    updatedAt?: string;
}

interface CategoryFormState {
    name: string;
    description: string;
    imageUrl: string;
}

const emptyForm: CategoryFormState = {
    name: "",
    description: "",
    imageUrl: "",
};

export default function CollectionsPage() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [search, setSearch] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState<CategoryFormState>(emptyForm);
    const [formError, setFormError] = useState("");

    const [toast, setToast] = useState<{
        type: "success" | "error";
        title: string;
        message: string;
    } | null>(null);

    const [confirmation, setConfirmation] = useState<{
        title: string;
        message: string;
        confirmText: string;
        category: Category;
    } | null>(null);

    const fetchCategories = useCallback(async () => {
        setLoading(true);
        setLoadError("");
        try {
            const data = await apiRequest<Category[]>("/categories");
            setCategories(Array.isArray(data) ? data : []);
        } catch (err) {
            setLoadError(
                err instanceof ApiClientError
                    ? err.message
                    : "Failed to load collections."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;

        const loadInitial = async () => {
            try {
                const data = await apiRequest<Category[]>("/categories");
                if (!active) return;
                setCategories(Array.isArray(data) ? data : []);
                setLoadError("");
            } catch (err) {
                if (!active) return;
                setLoadError(
                    err instanceof ApiClientError
                        ? err.message
                        : "Failed to load collections."
                );
            } finally {
                if (active) setLoading(false);
            }
        };

        void loadInitial();

        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        if (!toast) return;
        const timeoutId = window.setTimeout(() => {
            setToast(null);
        }, 5000);
        return () => window.clearTimeout(timeoutId);
    }, [toast]);

    const filteredCategories = useMemo(() => {
        const query = search.trim().toLowerCase();
        if (!query) return categories;
        return categories.filter(
            (cat) =>
                cat.name.toLowerCase().includes(query) ||
                cat.slug.toLowerCase().includes(query) ||
                (cat.description ?? "").toLowerCase().includes(query)
        );
    }, [categories, search]);

    const withDescriptionCount = categories.filter((c) =>
        Boolean(c.description?.trim())
    ).length;

    const withImageCount = categories.filter((c) =>
        Boolean(c.imageUrl?.trim())
    ).length;

    const openAddModal = () => {
        setEditingId(null);
        setForm({ ...emptyForm });
        setFormError("");
        setShowModal(true);
    };

    const openEditModal = (category: Category) => {
        setEditingId(category.id);
        setForm({
            name: category.name,
            description: category.description ?? "",
            imageUrl: category.imageUrl ?? "",
        });
        setFormError("");
        setShowModal(true);
    };

    const updateField = <K extends keyof CategoryFormState>(
        field: K,
        value: CategoryFormState[K]
    ) => {
        setForm((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const name = form.name.trim();
        const description = form.description.trim();
        const imageUrl = form.imageUrl.trim();

        if (name.length < 2) {
            setFormError("Collection name must be at least 2 characters.");
            return;
        }

        if (imageUrl && !/^https?:\/\/\S+$/i.test(imageUrl)) {
            setFormError(
                "Image URL must start with http:// or https:// (or leave it empty)."
            );
            return;
        }

        const payload = {
            name,
            description: description || null,
            imageUrl: imageUrl || null,
        };

        setFormError("");
        setSaving(true);
        try {
            if (editingId !== null) {
                const updated = await apiRequest<Category>(
                    `/categories/${editingId}`,
                    {
                        method: "PATCH",
                        body: payload,
                    }
                );
                setCategories((prev) =>
                    prev
                        .map((item) => (item.id === editingId ? updated : item))
                        .sort((a, b) => a.name.localeCompare(b.name))
                );
                setToast({
                    type: "success",
                    title: "Collection Updated",
                    message: `"${updated.name}" updated successfully.`,
                });
            } else {
                const created = await apiRequest<Category>("/categories", {
                    method: "POST",
                    body: payload,
                });
                setCategories((prev) =>
                    [...prev, created].sort((a, b) =>
                        a.name.localeCompare(b.name)
                    )
                );
                setToast({
                    type: "success",
                    title: "Collection Created",
                    message: `"${created.name}" created successfully.`,
                });
            }
            setShowModal(false);
        } catch (err) {
            setFormError(
                err instanceof ApiClientError
                    ? err.message
                    : "Failed to save collection."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteRequest = (category: Category) => {
        setConfirmation({
            title: "Delete Collection?",
            message: `Are you sure you want to delete "${category.name}"? This action cannot be undone.`,
            confirmText: "Yes, Delete Collection",
            category,
        });
    };

    const confirmDelete = async () => {
        if (!confirmation) return;
        const target = confirmation.category;
        setDeleting(true);
        try {
            await apiRequest<void>(`/categories/${target.id}`, {
                method: "DELETE",
            });
            setCategories((prev) =>
                prev.filter((item) => item.id !== target.id)
            );
            setConfirmation(null);
            setToast({
                type: "success",
                title: "Collection Deleted",
                message: `"${target.name}" deleted successfully.`,
            });
        } catch (err) {
            setConfirmation(null);
            setToast({
                type: "error",
                title: "Delete Failed",
                message:
                    err instanceof ApiClientError
                        ? err.message
                        : "Failed to delete collection.",
            });
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="space-y-8">
            {/* PAGE HEADER */}
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                    <p className="text-[10px] uppercase tracking-[0.3em] text-[#a17c45]">
                        Store Management
                    </p>

                    <h1 className="mt-3 font-serif text-4xl text-[#171713]">
                        Collections
                    </h1>

                    <p className="mt-3 text-sm text-[#777064]">
                        Organize your artwork into curated collections.
                    </p>
                </div>

                <div className="flex flex-wrap gap-3">
                    <button
                        type="button"
                        onClick={() => void fetchCategories()}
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
                        Create Collection
                    </button>
                </div>
            </div>

            {/* SUMMARY CARDS */}
            <div className="grid gap-5 sm:grid-cols-3">
                {[
                    {
                        title: "Total Collections",
                        value: loading ? "—" : categories.length,
                        icon: Layers,
                    },
                    {
                        title: "With Description",
                        value: loading ? "—" : withDescriptionCount,
                        icon: FileText,
                    },
                    {
                        title: "With Cover Image",
                        value: loading ? "—" : withImageCount,
                        icon: ImageIcon,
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

            {/* COLLECTION LIST */}
            <div className="border border-[#e5dfd3] bg-white">
                {/* FILTER HEADER */}
                <div className="flex flex-col justify-between gap-5 border-b border-[#e5dfd3] p-5 lg:flex-row lg:items-center">
                    <div>
                        <h2 className="font-serif text-2xl text-[#171713]">
                            All Collections
                        </h2>

                        <p className="mt-1 text-xs text-[#777064]">
                            Manage your curated artwork categories.
                        </p>
                    </div>

                    <div className="flex items-center border border-[#d9d0bf] px-3">
                        <Search size={16} className="text-[#a17c45]" />

                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search collections..."
                            className="w-full bg-transparent px-3 py-3 text-xs outline-none sm:w-64"
                        />
                    </div>
                </div>

                {/* LOADING / ERROR / GRID */}
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-24 text-[#777064]">
                        <Loader2
                            size={28}
                            className="animate-spin text-[#a17c45]"
                        />
                        <p className="mt-4 text-xs uppercase tracking-[0.2em]">
                            Loading collections...
                        </p>
                    </div>
                ) : loadError ? (
                    <div className="py-20 text-center">
                        <AlertCircle
                            size={34}
                            className="mx-auto text-red-500"
                        />
                        <h3 className="mt-4 font-serif text-2xl text-[#171713]">
                            Could Not Load Collections
                        </h3>
                        <p className="mt-2 text-xs text-[#777064]">
                            {loadError}
                        </p>
                        <button
                            type="button"
                            onClick={() => void fetchCategories()}
                            className="mt-5 border border-[#171713] px-5 py-3 text-[10px] uppercase tracking-[0.2em] text-[#171713] transition hover:bg-[#171713] hover:text-white"
                        >
                            Try Again
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="grid gap-5 p-5 sm:grid-cols-2 xl:grid-cols-3">
                            {filteredCategories.map((category) => (
                                <article
                                    key={category.id}
                                    className="group overflow-hidden border border-[#e5dfd3] bg-white transition hover:border-[#c3a16b]"
                                >
                                    {/* COLLECTION COVER */}
                                    <div className="relative flex h-48 items-center justify-center overflow-hidden bg-[#29251d]">
                                        {category.imageUrl ? (
                                            <img
                                                src={category.imageUrl}
                                                alt={category.name}
                                                className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                            />
                                        ) : (
                                            <>
                                                <div className="absolute inset-5 border border-[#c3a16b]/30" />

                                                <div className="relative flex h-32 w-28 items-center justify-center border-[6px] border-[#a17c45] bg-[#e9dfca] p-2 shadow-xl transition duration-500 group-hover:scale-105">
                                                    <div className="flex h-full w-full items-center justify-center border border-[#a17c45]/40">
                                                        <span className="font-serif text-3xl text-[#72552f]">
                                                            {category.name
                                                                .charAt(0)
                                                                .toUpperCase()}
                                                        </span>
                                                    </div>
                                                </div>
                                            </>
                                        )}

                                        <div className="absolute inset-0 bg-black/10" />

                                        <span className="absolute bottom-6 left-6 text-[9px] tracking-[0.25em] text-white/80">
                                            NOORÉ COLLECTION
                                        </span>
                                    </div>

                                    {/* DETAILS */}
                                    <div className="p-5">
                                        <div className="min-w-0">
                                            <h3 className="font-serif text-2xl text-[#171713]">
                                                {category.name}
                                            </h3>

                                            <p className="mt-2 min-h-[2.5rem] text-xs leading-5 text-[#777064]">
                                                {category.description?.trim() ||
                                                    "No description added yet."}
                                            </p>
                                        </div>

                                        <div className="mt-5 flex items-center justify-between border-t border-[#eee9df] pt-4">
                                            <span className="text-[10px] uppercase tracking-wider text-[#999080]">
                                                Slug: /{category.slug}
                                            </span>

                                            <div className="flex items-center gap-4">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openEditModal(category)
                                                    }
                                                    title="Edit collection"
                                                    className="cursor-pointer text-[#a17c45] transition hover:text-[#171713]"
                                                >
                                                    <Pencil size={17} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDeleteRequest(
                                                            category
                                                        )
                                                    }
                                                    title="Delete collection"
                                                    className="cursor-pointer text-red-500 transition hover:text-red-700"
                                                >
                                                    <Trash2 size={17} />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="mt-4 flex items-center justify-between bg-[#f5f1e8] px-3 py-3">
                                            <span className="truncate text-[9px] tracking-wider text-[#777064]">
                                                ID: {category.id.slice(0, 8)}…
                                            </span>

                                            <ArrowUpRight
                                                size={15}
                                                className="shrink-0 text-[#a17c45]"
                                            />
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>

                        {filteredCategories.length === 0 && (
                            <div className="py-20 text-center">
                                <Layers
                                    size={35}
                                    strokeWidth={1}
                                    className="mx-auto text-[#c3a16b]"
                                />

                                <h3 className="mt-4 font-serif text-2xl text-[#171713]">
                                    No Collections Found
                                </h3>

                                <p className="mt-2 text-xs text-[#777064]">
                                    {categories.length === 0
                                        ? "Create your first collection to get started."
                                        : "Try another search query."}
                                </p>
                            </div>
                        )}

                        <div className="border-t border-[#e5dfd3] px-5 py-4">
                            <p className="text-xs text-[#777064]">
                                Showing {filteredCategories.length} of{" "}
                                {categories.length} collections
                            </p>
                        </div>
                    </>
                )}
            </div>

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

            {/* ADD / EDIT MODAL */}
            {showModal && (
                <div
                    className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/60 px-4 py-8 backdrop-blur-sm sm:items-center"
                    onClick={() => {
                        if (!saving) setShowModal(false);
                    }}
                >
                    <div
                        className="relative my-auto w-full max-w-xl bg-[#f5f1e8] p-6 shadow-2xl sm:p-8"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={() => setShowModal(false)}
                            disabled={saving}
                            aria-label="Close collection form"
                            className="absolute right-5 top-5 text-[#777064] hover:text-black disabled:opacity-50"
                        >
                            <X size={20} />
                        </button>

                        <p className="text-[10px] uppercase tracking-[0.25em] text-[#a17c45]">
                            Collection Management
                        </p>

                        <h2 className="mt-3 font-serif text-3xl text-[#171713]">
                            {editingId !== null
                                ? "Edit Collection"
                                : "Create Collection"}
                        </h2>

                        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                            <div>
                                <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                                    Collection Name *
                                </label>

                                <input
                                    value={form.name}
                                    onChange={(e) => {
                                        updateField("name", e.target.value);
                                        setFormError("");
                                    }}
                                    placeholder="e.g. Asma ul Husna"
                                    className="w-full border border-[#d9d0bf] bg-white px-4 py-3 text-sm outline-none focus:border-[#a17c45]"
                                />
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
                                    placeholder="Describe this collection..."
                                    className="w-full resize-none border border-[#d9d0bf] bg-white px-4 py-3 text-sm outline-none focus:border-[#a17c45]"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                                    Cover Image URL (Optional)
                                </label>

                                <input
                                    type="url"
                                    value={form.imageUrl}
                                    onChange={(e) => {
                                        updateField("imageUrl", e.target.value);
                                        setFormError("");
                                    }}
                                    placeholder="https://example.com/image.jpg"
                                    className="w-full border border-[#d9d0bf] bg-white px-4 py-3 text-sm outline-none focus:border-[#a17c45]"
                                />

                                <p className="mt-2 text-[10px] text-[#999080]">
                                    Leave blank to use the default monogram
                                    cover. Direct image upload can be added
                                    later.
                                </p>

                                {form.imageUrl.trim() &&
                                    /^https?:\/\/\S+$/i.test(
                                        form.imageUrl.trim()
                                    ) && (
                                        <div className="mt-3 border border-[#d9d0bf] bg-white p-2">
                                            <img
                                                src={form.imageUrl.trim()}
                                                alt="Cover preview"
                                                className="h-36 w-full object-cover"
                                            />
                                        </div>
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
                                          : "Create Collection"}
                                </button>
                            </div>
                        </form>
                    </div>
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
                        onClick={(e) => e.stopPropagation()}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="delete-confirmation-title"
                        className="w-full max-w-md border border-red-200/70 bg-[#f5f1e8] p-7 shadow-2xl sm:p-9"
                    >
                        <div className="flex h-14 w-14 items-center justify-center border border-red-200 bg-red-50 text-red-600">
                            <Trash2 size={25} />
                        </div>

                        <p className="mt-7 text-[9px] uppercase tracking-[0.3em] text-[#a17c45]">
                            NOORÉ MANAGEMENT
                        </p>

                        <h3
                            id="delete-confirmation-title"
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
