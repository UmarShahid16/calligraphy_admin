
"use client";

import { useEffect, useMemo, useState } from "react";
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
    Layers,
    Eye,
    Star,
    Package,
    ArrowUpRight,
    ImagePlus,
    CheckCircle2,
} from "lucide-react";

type CollectionStatus = "Active" | "Draft";

interface Collection {
    id: number;
    name: string;
    slug: string;
    description: string;
    artwork: string;
    color: string;
    productCount: number;
    status: CollectionStatus;
    featured: boolean;
    imageUrl?: string;
}

const initialCollections: Collection[] = [
    {
        id: 1,
        name: "Asma ul Husna",
        slug: "asma-ul-husna",
        description: "A beautiful collection celebrating the 99 names of Allah.",
        artwork: "الله",
        color: "#29251d",
        productCount: 2,
        status: "Active",
        featured: true,
    },
    {
        id: 2,
        name: "Quranic Verses",
        slug: "quranic-verses",
        description: "Timeless Quranic verses expressed through elegant calligraphy.",
        artwork: "القرآن",
        color: "#353025",
        productCount: 2,
        status: "Active",
        featured: true,
    },
    {
        id: 3,
        name: "Bismillah",
        slug: "bismillah",
        description: "Sacred beginnings captured in beautiful artistic compositions.",
        artwork: "بسم الله",
        color: "#29261f",
        productCount: 1,
        status: "Active",
        featured: false,
    },
    {
        id: 4,
        name: "Modern Islamic Art",
        slug: "modern-islamic-art",
        description: "A contemporary interpretation of Islamic artistic expression.",
        artwork: "نور",
        color: "#403326",
        productCount: 1,
        status: "Active",
        featured: true,
    },
];

const emptyCollection: Omit<Collection, "id"> = {
    name: "",
    slug: "",
    description: "",
    artwork: "",
    color: "#29251d",
    productCount: 0,
    status: "Active",
    featured: false,
    imageUrl: "",
};

function slugify(value: string) {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}

export default function CollectionsPage() {
    const [collections, setCollections] =
        useState<Collection[]>(initialCollections);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);

    const [form, setForm] =
        useState<Omit<Collection, "id">>(emptyCollection);

    const [formError, setFormError] = useState("");

    const [successMessage, setSuccessMessage] = useState("");

    useEffect(() => {
        if (!successMessage) return;

        const timeoutId = window.setTimeout(() => {
            setSuccessMessage("");
        }, 5000);

        return () => window.clearTimeout(timeoutId);
    }, [successMessage]);

    const [confirmation, setConfirmation] = useState<{
        title: string;
        message: string;
        confirmText: string;
        onConfirm: () => void;
    } | null>(null);

    const filteredCollections = useMemo(() => {
        return collections.filter((collection) => {
            const matchesSearch =
                collection.name.toLowerCase().includes(search.toLowerCase()) ||
                collection.description.toLowerCase().includes(search.toLowerCase());

            const matchesStatus =
                statusFilter === "All" ||
                collection.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [collections, search, statusFilter]);

    const activeCount = collections.filter(
        (collection) => collection.status === "Active"
    ).length;

    const featuredCount = collections.filter(
        (collection) => collection.featured
    ).length;

    const totalProducts = collections.reduce(
        (sum, collection) => sum + collection.productCount,
        0
    );

    const openAddModal = () => {
        setEditingId(null);
        setForm({ ...emptyCollection });
        setFormError("");
        setShowModal(true);
    };

    const openEditModal = (collection: Collection) => {
        const { id, ...collectionData } = collection;

        setEditingId(id);
        setForm({ ...collectionData });
        setFormError("");
        setShowModal(true);
    };

    const updateField = <K extends keyof Omit<Collection, "id">>(
        field: K,
        value: Omit<Collection, "id">[K]
    ) => {
        setForm((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleImageChange = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setFormError("Please select a valid image file.");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setFormError("Image size must be less than 5MB.");
            e.target.value = "";
            return;
        }

        const imageUrl = URL.createObjectURL(file);

        updateField("imageUrl", imageUrl);
        setFormError("");
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!form.name.trim()) {
            setFormError("Collection name is required.");
            return;
        }

        if (!form.description.trim()) {
            setFormError("Collection description is required.");
            return;
        }

        if (!form.artwork.trim()) {
            setFormError("Artwork text is required.");
            return;
        }

        const slug = slugify(form.name);

        const duplicate = collections.some(
            (collection) =>
                collection.slug === slug &&
                collection.id !== editingId
        );

        if (duplicate) {
            setFormError("A collection with this name already exists.");
            return;
        }

        const collectionData = {
            ...form,
            slug,
        };

        if (editingId !== null) {
            setCollections((prev) =>
                prev.map((collection) =>
                    collection.id === editingId
                        ? { ...collectionData, id: editingId }
                        : collection
                )
            );
        } else {
            const newCollection: Collection = {
                ...collectionData,
                id: Math.max(0, ...collections.map((item) => item.id)) + 1,
            };

            setCollections((prev) => [newCollection, ...prev]);
        }

        setShowModal(false);
        setFormError("");
    };

    const handleDelete = (collection: Collection) => {
        setConfirmation({
            title: "Delete Collection?",
            message: `Are you sure you want to delete "${collection.name}"? This action cannot be undone.`,
            confirmText: "Yes, Delete Collection",
            onConfirm: () => {
                setCollections((prev) =>
                    prev.filter((item) => item.id !== collection.id)
                );
                setSuccessMessage(`"${collection.name}" deleted successfully.`);
            },
        });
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

                <button
                    onClick={openAddModal}
                    className="flex items-center justify-center gap-3 bg-[#171713] px-6 py-4 text-[10px] uppercase tracking-[0.2em] text-white transition hover:bg-[#c3a16b] hover:text-[#171713]"
                >
                    <Plus size={16} />
                    Create Collection
                </button>
            </div>

            {/* SUMMARY CARDS */}
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {[
                    {
                        title: "Total Collections",
                        value: collections.length,
                        icon: Layers,
                    },
                    {
                        title: "Active Collections",
                        value: activeCount,
                        icon: Eye,
                    },
                    {
                        title: "Featured Collections",
                        value: featuredCount,
                        icon: Star,
                    },
                    {
                        title: "Assigned Products",
                        value: totalProducts,
                        icon: Package,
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

                    <div className="flex flex-col gap-3 sm:flex-row">

                        <div className="flex items-center border border-[#d9d0bf] px-3">
                            <Search size={16} className="text-[#a17c45]" />

                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search collections..."
                                className="w-full bg-transparent px-3 py-3 text-xs outline-none sm:w-52"
                            />
                        </div>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="border border-[#d9d0bf] bg-white px-3 py-3 text-xs outline-none"
                        >
                            <option value="All">All Statuses</option>
                            <option value="Active">Active</option>
                            <option value="Draft">Draft</option>
                        </select>

                    </div>
                </div>

                {/* COLLECTION GRID */}
                <div className="grid gap-5 p-5 sm:grid-cols-2 xl:grid-cols-3">

                    {filteredCollections.map((collection) => (
                        <article
                            key={collection.id}
                            className="group overflow-hidden border border-[#e5dfd3] bg-white transition hover:border-[#c3a16b]"
                        >

                            {/* ARTWORK PREVIEW */}
                            {/* COLLECTION COVER */}
                            <div
                                className="relative flex h-52 items-center justify-center overflow-hidden"
                                style={{ backgroundColor: collection.color }}
                            >
                                {collection.imageUrl ? (
                                    <img
                                        src={collection.imageUrl}
                                        alt={collection.name}
                                        className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                    />
                                ) : (
                                    <>
                                        <div className="absolute inset-5 border border-[#c3a16b]/30" />

                                        <div className="relative flex h-36 w-28 items-center justify-center border-[6px] border-[#a17c45] bg-[#e9dfca] p-2 shadow-xl transition duration-500 group-hover:scale-105">
                                            <div className="flex h-full w-full items-center justify-center border border-[#a17c45]/40">
                                                <span
                                                    dir="rtl"
                                                    className="px-1 text-center font-serif text-2xl text-[#72552f]"
                                                >
                                                    {collection.artwork}
                                                </span>
                                            </div>
                                        </div>
                                    </>
                                )}

                                <div className="absolute inset-0 bg-black/10" />

                                <span className="absolute bottom-7 left-7 text-[9px] tracking-[0.25em] text-white/80">
                                    NOORÉ COLLECTION
                                </span>

                                {collection.featured && (
                                    <span className="absolute right-7 top-7 flex items-center gap-1 bg-[#c3a16b] px-3 py-2 text-[9px] uppercase tracking-wider text-[#171713]">
                                        <Star size={11} />
                                        Featured
                                    </span>
                                )}
                            </div>

                            {/* DETAILS */}
                            <div className="p-5">

                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <h3 className="font-serif text-2xl text-[#171713]">
                                            {collection.name}
                                        </h3>

                                        <p className="mt-2 text-xs text-[#777064]">
                                            {collection.description}
                                        </p>
                                    </div>

                                    <span
                                        className={`shrink-0 px-3 py-2 text-[9px] ${collection.status === "Active"
                                            ? "bg-green-50 text-green-700"
                                            : "bg-amber-50 text-amber-700"
                                            }`}
                                    >
                                        {collection.status}
                                    </span>
                                </div>

                                <div className="mt-5 flex items-center justify-between border-t border-[#eee9df] pt-4">
                                    <div>
                                        <p className="text-xs text-[#777064]">
                                            Products
                                        </p>
                                        <p className="mt-1 text-sm font-medium text-[#171713]">
                                            {collection.productCount} items
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-4">
                                        <button
                                            onClick={() => openEditModal(collection)}
                                            title="Edit collection"
                                            className="cursor-pointer text-[#a17c45] transition hover:text-[#171713]"
                                        >
                                            <Pencil size={17} />
                                        </button>

                                        <button
                                            onClick={() => handleDelete(collection)}
                                            title="Delete collection"
                                            className="cursor-pointer text-red-500 transition hover:text-red-700"
                                        >
                                            <Trash2 size={17} />
                                        </button>
                                    </div>
                                </div>

                                <div className="mt-4 flex items-center justify-between bg-[#f5f1e8] px-3 py-3">
                                    <span className="text-[9px] tracking-wider text-[#777064]">
                                        /{collection.slug}
                                    </span>

                                    <ArrowUpRight
                                        size={15}
                                        className="text-[#a17c45]"
                                    />
                                </div>

                            </div>
                        </article>
                    ))}

                </div>

                {filteredCollections.length === 0 && (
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
                            Try another search or status filter.
                        </p>
                    </div>
                )}

                <div className="border-t border-[#e5dfd3] px-5 py-4">
                    <p className="text-xs text-[#777064]">
                        Showing {filteredCollections.length} of {collections.length} collections
                    </p>
                </div>

            </div>

            {/* COLLECTION DELETE SUCCESS TOAST */}
            {successMessage && (
                <div
                    role="status"
                    aria-live="polite"
                    className="fixed left-1/2 top-24 z-[300] flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-start gap-3 border border-green-200 bg-white p-4 shadow-2xl animate-in slide-in-from-top-3 fade-in duration-200"
                >
                    <CheckCircle2
                        size={22}
                        className="mt-0.5 shrink-0 text-green-600"
                    />

                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#171713]">
                            Collection Deleted
                        </p>

                        <p className="mt-1 text-xs leading-5 text-[#777064]">
                            {successMessage}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setSuccessMessage("")}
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
                    onClick={() => setShowModal(false)}
                >
                    <div
                        className="relative my-auto w-full max-w-2xl bg-[#f5f1e8] p-6 shadow-2xl sm:p-8"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <button
                            onClick={() => setShowModal(false)}
                            aria-label="Close collection form"
                            className="absolute right-5 top-5 text-[#777064] hover:text-black"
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
                                    Description *
                                </label>

                                <textarea
                                    value={form.description}
                                    onChange={(e) =>
                                        updateField("description", e.target.value)
                                    }
                                    rows={3}
                                    placeholder="Describe this collection..."
                                    className="w-full resize-none border border-[#d9d0bf] bg-white px-4 py-3 text-sm outline-none focus:border-[#a17c45]"
                                />
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">

                                <div>
                                    <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                                        Arabic Artwork *
                                    </label>

                                    <input
                                        value={form.artwork}
                                        onChange={(e) =>
                                            updateField("artwork", e.target.value)
                                        }
                                        dir="rtl"
                                        placeholder="نور"
                                        className="w-full border border-[#d9d0bf] bg-white px-4 py-3 text-lg outline-none focus:border-[#a17c45]"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                                        Background Color
                                    </label>

                                    <div className="flex gap-3">
                                        <input
                                            type="color"
                                            value={form.color}
                                            onChange={(e) =>
                                                updateField("color", e.target.value)
                                            }
                                            className="h-12 w-14 cursor-pointer border border-[#d9d0bf] bg-white p-1"
                                        />

                                        <input
                                            value={form.color}
                                            onChange={(e) =>
                                                updateField("color", e.target.value)
                                            }
                                            className="min-w-0 flex-1 border border-[#d9d0bf] bg-white px-3 text-xs outline-none"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                                        Product Count
                                    </label>

                                    <input
                                        type="number"
                                        min="0"
                                        value={form.productCount}
                                        onChange={(e) =>
                                            updateField(
                                                "productCount",
                                                Math.max(0, Number(e.target.value))
                                            )
                                        }
                                        className="w-full border border-[#d9d0bf] bg-white px-4 py-3 text-sm outline-none focus:border-[#a17c45]"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                                        Collection Status
                                    </label>

                                    <select
                                        value={form.status}
                                        onChange={(e) =>
                                            updateField(
                                                "status",
                                                e.target.value as CollectionStatus
                                            )
                                        }
                                        className="w-full border border-[#d9d0bf] bg-white px-4 py-3 text-sm outline-none focus:border-[#a17c45]"
                                    >
                                        <option value="Active">Active</option>
                                        <option value="Draft">Draft</option>
                                    </select>
                                </div>

                            </div>

                            {/* COLLECTION COVER IMAGE */}
                            <div>
                                <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                                    Collection Cover Image
                                </label>

                                <div className="border border-dashed border-[#c3a16b] bg-white p-5">
                                    <label className="flex cursor-pointer flex-col items-center justify-center gap-3 py-5">
                                        <ImagePlus size={30} className="text-[#a17c45]" />

                                        <span className="text-xs font-medium text-[#171713]">
                                            Click to upload cover image
                                        </span>

                                        <span className="text-[10px] text-[#999080]">
                                            PNG, JPG, WEBP — Maximum 5MB
                                        </span>

                                        <input
                                            type="file"
                                            accept="image/png,image/jpeg,image/webp"
                                            onChange={handleImageChange}
                                            className="hidden"
                                        />
                                    </label>

                                    {form.imageUrl && (
                                        <div className="mt-4 border-t border-[#e5dfd3] pt-4">
                                            <div className="flex items-center justify-between">
                                                <p className="text-[10px] uppercase tracking-wider text-[#777064]">
                                                    Selected Cover
                                                </p>

                                                <button
                                                    type="button"
                                                    onClick={() => updateField("imageUrl", "")}
                                                    className="text-xs text-red-500 hover:text-red-700"
                                                >
                                                    Remove Image
                                                </button>
                                            </div>

                                            <img
                                                src={form.imageUrl}
                                                alt="Collection cover preview"
                                                className="mt-3 h-44 w-full object-cover"
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>

                            <label className="flex cursor-pointer items-center gap-3 border border-[#d9d0bf] bg-white p-4">
                                <input
                                    type="checkbox"
                                    checked={form.featured}
                                    onChange={(e) =>
                                        updateField("featured", e.target.checked)
                                    }
                                    className="h-4 w-4 accent-[#a17c45]"
                                />
                                <div>
                                    <p className="text-sm text-[#171713]">
                                        Featured Collection
                                    </p>
                                    <p className="mt-1 text-[10px] text-[#777064]">
                                        Highlight this collection on the storefront.
                                    </p>
                                </div>
                            </label>

                            {/* PREVIEW */}
                            <div className="border border-[#d9d0bf] p-4">
                                <p className="mb-3 text-[9px] uppercase tracking-[0.2em] text-[#777064]">
                                    Collection Preview
                                </p>

                                <div
                                    className="flex h-40 items-center justify-center overflow-hidden border border-[#c3a16b]/40"
                                    style={{ backgroundColor: form.color }}
                                >
                                    {form.imageUrl ? (
                                        <img
                                            src={form.imageUrl}
                                            alt="Collection preview"
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <span
                                            dir="rtl"
                                            className="font-serif text-4xl text-[#d5b77e]"
                                        >
                                            {form.artwork || "نور"}
                                        </span>
                                    )}
                                </div>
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
                                    className="border border-[#d9d0bf] px-6 py-4 text-[10px] uppercase tracking-wider text-[#777064] hover:bg-white"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="flex items-center justify-center gap-2 bg-[#171713] px-7 py-4 text-[10px] uppercase tracking-[0.15em] text-white transition hover:bg-[#c3a16b] hover:text-[#171713]"
                                >
                                    <Plus size={15} />
                                    {editingId !== null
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
                    onClick={() => setConfirmation(null)}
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
                                className="flex-1 border border-[#d9d0bf] px-4 py-4 text-[10px] uppercase tracking-[0.15em] text-[#777064] transition hover:bg-[#eae4d8]"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    const action = confirmation.onConfirm;
                                    setConfirmation(null);
                                    action();
                                }}
                                className="flex-1 bg-red-700 px-4 py-4 text-[10px] uppercase tracking-[0.12em] text-white transition hover:bg-red-800"
                            >
                                {confirmation.confirmText}
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
