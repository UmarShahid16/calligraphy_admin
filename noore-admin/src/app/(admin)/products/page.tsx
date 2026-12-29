
"use client";

import { useEffect, useMemo, useState } from "react";
import {
    Plus,
    Search,
    Package,
    Pencil,
    Trash2,
    X,
    Eye,
    ImagePlus,
    Filter,
    CheckCircle2,
} from "lucide-react";

type ProductStatus = "Active" | "Draft" | "Out of Stock";

interface Product {
    id: number;
    name: string;
    category: string;
    price: number;
    stock: number;
    artwork: string;
    color: string;
    description: string;
    status: ProductStatus;
    imageUrl?: string;
}

const initialProducts: Product[] = [
    {
        id: 1,
        name: "The Divine Names",
        category: "Asma ul Husna",
        price: 18500,
        stock: 12,
        artwork: "الله",
        color: "#29251d",
        description: "A timeless expression of divine beauty.",
        status: "Active",
    },
    {
        id: 2,
        name: "Ayatul Kursi",
        category: "Quranic Verses",
        price: 24500,
        stock: 8,
        artwork: "آية الكرسي",
        color: "#353025",
        description: "A beautiful Quranic composition.",
        status: "Active",
    },
    {
        id: 3,
        name: "Bismillah",
        category: "Bismillah",
        price: 16500,
        stock: 0,
        artwork: "بسم الله",
        color: "#29261f",
        description: "The beauty of a sacred beginning.",
        status: "Out of Stock",
    },
    {
        id: 4,
        name: "Subhan Allah",
        category: "Asma ul Husna",
        price: 19500,
        stock: 15,
        artwork: "سبحان الله",
        color: "#403326",
        description: "An elegant expression of remembrance.",
        status: "Active",
    },
    {
        id: 5,
        name: "Alhamdulillah",
        category: "Quranic Verses",
        price: 21000,
        stock: 6,
        artwork: "الحمد لله",
        color: "#302c24",
        description: "Art inspired by gratitude.",
        status: "Draft",
    },
    {
        id: 6,
        name: "Sacred Expressions",
        category: "Modern Islamic Art",
        price: 22500,
        stock: 10,
        artwork: "نور",
        color: "#383025",
        description: "Traditional art with a modern spirit.",
        status: "Active",
    },
];

const categories = [
    "Asma ul Husna",
    "Quranic Verses",
    "Bismillah",
    "Modern Islamic Art",
];

const emptyProduct: Omit<Product, "id"> = {
    name: "",
    category: "Asma ul Husna",
    price: 0,
    stock: 0,
    artwork: "",
    color: "#29251d",
    description: "",
    status: "Active",
    imageUrl: "",
};

function getStatusStyle(status: ProductStatus) {
    switch (status) {
        case "Active":
            return "bg-green-50 text-green-700";
        case "Draft":
            return "bg-amber-50 text-amber-700";
        case "Out of Stock":
            return "bg-red-50 text-red-700";
    }
}

export default function ProductsPage() {
    const [products, setProducts] = useState<Product[]>(initialProducts);
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("All");
    const [statusFilter, setStatusFilter] = useState("All");

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [form, setForm] = useState<Omit<Product, "id">>(emptyProduct);
    const [formError, setFormError] = useState("");

    const [confirmation, setConfirmation] = useState<{
        title: string;
        message: string;
        confirmText: string;
        onConfirm: () => void;
    } | null>(null);
    const [successMessage, setSuccessMessage] = useState("");

    useEffect(() => {
        if (!successMessage) return;

        const timeoutId = window.setTimeout(() => {
            setSuccessMessage("");
        }, 5000);

        return () => window.clearTimeout(timeoutId);
    }, [successMessage]);

    const filteredProducts = useMemo(() => {
        return products.filter((product) => {
            const matchesSearch =
                product.name.toLowerCase().includes(search.toLowerCase()) ||
                product.category.toLowerCase().includes(search.toLowerCase());

            const matchesCategory =
                categoryFilter === "All" ||
                product.category === categoryFilter;

            const matchesStatus =
                statusFilter === "All" ||
                product.status === statusFilter;

            return matchesSearch && matchesCategory && matchesStatus;
        });
    }, [products, search, categoryFilter, statusFilter]);

    const activeCount = products.filter(
        (product) => product.status === "Active"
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
        setForm({ ...emptyProduct });
        setFormError("");
        setShowModal(true);
    };

    const openEditModal = (product: Product) => {
        setEditingId(product.id);

        const { id, ...productData } = product;

        setForm({ ...productData });
        setFormError("");
        setShowModal(true);
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!form.name.trim()) {
            setFormError("Product name is required.");
            return;
        }

        if (!form.artwork.trim()) {
            setFormError("Artwork text is required.");
            return;
        }

        if (form.price <= 0) {
            setFormError("Enter a valid product price.");
            return;
        }

        if (form.stock < 0) {
            setFormError("Stock cannot be negative.");
            return;
        }

        const productStatus: ProductStatus =
            form.stock === 0 && form.status === "Active"
                ? "Out of Stock"
                : form.status;

        const productData = {
            ...form,
            status: productStatus,
        };

        if (editingId !== null) {
            setProducts((prev) =>
                prev.map((product) =>
                    product.id === editingId
                        ? { ...productData, id: editingId }
                        : product
                )
            );
        } else {
            const newProduct: Product = {
                ...productData,
                id: Math.max(0, ...products.map((p) => p.id)) + 1,
            };

            setProducts((prev) => [newProduct, ...prev]);
        }

        setShowModal(false);
        setFormError("");
    };

    const handleDelete = (product: Product) => {
        setConfirmation({
            title: "Delete Product?",
            message: `Are you sure you want to permanently delete "${product.name}"? This action cannot be undone.`,
            confirmText: "Yes, Delete Product",
            onConfirm: () => {
                setProducts((prev) =>
                    prev.filter((item) => item.id !== product.id)
                );
                setSuccessMessage(`"${product.name}" deleted successfully.`);
            },
        });
    };

    const updateField = <K extends keyof Omit<Product, "id">>(
        field: K,
        value: Omit<Product, "id">[K]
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

                <button
                    onClick={openAddModal}
                    className="flex items-center justify-center gap-3 bg-[#171713] px-6 py-4 text-[10px] uppercase tracking-[0.2em] text-white transition hover:bg-[#c3a16b] hover:text-[#171713]"
                >
                    <Plus size={16} />
                    Add New Product
                </button>
            </div>

            {/* SUMMARY CARDS */}
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

                {[
                    {
                        title: "Total Products",
                        value: products.length,
                        icon: Package,
                    },
                    {
                        title: "Active Products",
                        value: activeCount,
                        icon: Eye,
                    },
                    {
                        title: "Out of Stock",
                        value: outOfStockCount,
                        icon: Package,
                    },
                    {
                        title: "Total Stock Units",
                        value: totalStock,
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
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search products..."
                                className="w-full bg-transparent px-3 py-3 text-xs outline-none sm:w-48"
                            />
                        </div>

                        <select
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            className="border border-[#d9d0bf] bg-white px-3 py-3 text-xs outline-none"
                        >
                            <option value="All">All Categories</option>

                            {categories.map((category) => (
                                <option key={category} value={category}>
                                    {category}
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
                            <option value="Draft">Draft</option>
                            <option value="Out of Stock">Out of Stock</option>
                        </select>

                    </div>
                </div>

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
                            {filteredProducts.map((product) => (
                                <tr
                                    key={product.id}
                                    className="border-b border-[#eee9df] transition hover:bg-[#faf8f3]"
                                >

                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-4">
                                            {product.imageUrl ? (
                                                <img
                                                    src={product.imageUrl}
                                                    alt={product.name}
                                                    className="h-14 w-12 shrink-0 border border-[#c3a16b]/50 object-cover"
                                                />
                                            ) : (
                                                <div
                                                    className="flex h-14 w-12 shrink-0 items-center justify-center border border-[#c3a16b]/50"
                                                    style={{ backgroundColor: product.color }}
                                                >
                                                    <span
                                                        dir="rtl"
                                                        className="px-1 text-center font-serif text-sm text-[#d5b77e]"
                                                    >
                                                        {product.artwork}
                                                    </span>
                                                </div>
                                            )}
                                            <div>
                                                <p className="text-sm font-medium text-[#171713]">
                                                    {product.name}
                                                </p>

                                                <p className="mt-1 max-w-48 truncate text-[10px] text-[#999080]">
                                                    {product.description}
                                                </p>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="px-5 py-4 text-xs text-[#777064]">
                                        {product.category}
                                    </td>

                                    <td className="px-5 py-4 text-xs font-medium text-[#171713]">
                                        Rs. {product.price.toLocaleString("en-PK")}
                                    </td>

                                    <td className="px-5 py-4 text-xs text-[#171713]">
                                        {product.stock} units
                                    </td>

                                    <td className="px-5 py-4">
                                        <span
                                            className={`inline-block px-3 py-2 text-[10px] ${getStatusStyle(product.status)}`}
                                        >
                                            {product.status}
                                        </span>
                                    </td>

                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">

                                            <button
                                                onClick={() => openEditModal(product)}
                                                title="Edit product"
                                                className="cursor-pointer text-[#a17c45] transition hover:text-[#171713]"
                                            >
                                                <Pencil size={16} />
                                            </button>

                                            <button
                                                onClick={() => handleDelete(product)}
                                                title="Delete product"
                                                className="cursor-pointer text-red-500 transition hover:text-red-700"
                                            >
                                                <Trash2 size={16} />
                                            </button>

                                        </div>
                                    </td>

                                </tr>
                            ))}
                        </tbody>

                    </table>
                </div>

                {filteredProducts.length === 0 && (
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
                            Try another search or filter.
                        </p>
                    </div>
                )}

                <div className="border-t border-[#e5dfd3] px-5 py-4">
                    <p className="text-xs text-[#777064]">
                        Showing {filteredProducts.length} of {products.length} products
                    </p>
                </div>

            </div>

            {/* ADD / EDIT PRODUCT MODAL */}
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
                            aria-label="Close product form"
                            className="absolute right-5 top-5 text-[#777064] hover:text-black"
                        >
                            <X size={20} />
                        </button>

                        <p className="text-[10px] uppercase tracking-[0.25em] text-[#a17c45]">
                            Inventory Management
                        </p>

                        <h2 className="mt-3 font-serif text-3xl text-[#171713]">
                            {editingId !== null ? "Edit Product" : "Add New Product"}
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
                                        onChange={(e) => updateField("name", e.target.value)}
                                        placeholder="Enter product name"
                                        className="w-full border border-[#d9d0bf] bg-white px-4 py-3 text-sm outline-none focus:border-[#a17c45]"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                                        Category *
                                    </label>

                                    <select
                                        value={form.category}
                                        onChange={(e) => updateField("category", e.target.value)}
                                        className="w-full border border-[#d9d0bf] bg-white px-4 py-3 text-sm outline-none focus:border-[#a17c45]"
                                    >
                                        {categories.map((category) => (
                                            <option key={category} value={category}>
                                                {category}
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
                                        value={form.price || ""}
                                        onChange={(e) => updateField("price", Number(e.target.value))}
                                        placeholder="18500"
                                        className="w-full border border-[#d9d0bf] bg-white px-4 py-3 text-sm outline-none focus:border-[#a17c45]"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                                        Stock Quantity *
                                    </label>

                                    <input
                                        type="number"
                                        min="0"
                                        value={form.stock}
                                        onChange={(e) => updateField("stock", Number(e.target.value))}
                                        className="w-full border border-[#d9d0bf] bg-white px-4 py-3 text-sm outline-none focus:border-[#a17c45]"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                                        Arabic Artwork *
                                    </label>

                                    <input
                                        value={form.artwork}
                                        onChange={(e) => updateField("artwork", e.target.value)}
                                        placeholder="بسم الله"
                                        dir="rtl"
                                        className="w-full border border-[#d9d0bf] bg-white px-4 py-3 text-lg outline-none focus:border-[#a17c45]"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                                        Artwork Background
                                    </label>

                                    <div className="flex gap-3">
                                        <input
                                            type="color"
                                            value={form.color}
                                            onChange={(e) => updateField("color", e.target.value)}
                                            className="h-12 w-14 cursor-pointer border border-[#d9d0bf] bg-white p-1"
                                        />

                                        <input
                                            value={form.color}
                                            onChange={(e) => updateField("color", e.target.value)}
                                            className="min-w-0 flex-1 border border-[#d9d0bf] bg-white px-3 text-xs outline-none"
                                        />
                                    </div>
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                                        Product Image
                                    </label>

                                    <div className="border border-dashed border-[#c3a16b] bg-white p-5">
                                        <label className="flex cursor-pointer flex-col items-center justify-center gap-3 py-5">
                                            <ImagePlus size={30} className="text-[#a17c45]" />

                                            <span className="text-xs font-medium text-[#171713]">
                                                Click to upload product image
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
                                                <div className="flex items-start justify-between gap-3">
                                                    <p className="text-[10px] uppercase tracking-wider text-[#777064]">
                                                        Selected Image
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
                                                    alt="Product preview"
                                                    className="mt-3 h-40 w-full object-contain bg-[#f5f1e8]"
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>

                            </div>

                            <div>
                                <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                                    Description
                                </label>

                                <textarea
                                    value={form.description}
                                    onChange={(e) => updateField("description", e.target.value)}
                                    rows={3}
                                    placeholder="Describe your artwork..."
                                    className="w-full resize-none border border-[#d9d0bf] bg-white px-4 py-3 text-sm outline-none focus:border-[#a17c45]"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                                    Product Status
                                </label>

                                <select
                                    value={form.status}
                                    onChange={(e) => updateField("status", e.target.value as ProductStatus)}
                                    className="w-full border border-[#d9d0bf] bg-white px-4 py-3 text-sm outline-none focus:border-[#a17c45]"
                                >
                                    <option value="Active">Active</option>
                                    <option value="Draft">Draft</option>
                                    <option value="Out of Stock">Out of Stock</option>
                                </select>
                            </div>

                            {/* PREVIEW */}
                            <div
                                className="flex h-40 items-center justify-center overflow-hidden border border-[#c3a16b]/50"
                                style={{ backgroundColor: form.color }}
                            >
                                {form.imageUrl ? (
                                    <img
                                        src={form.imageUrl}
                                        alt="Artwork preview"
                                        className="h-full w-full object-contain"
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
                                    {editingId !== null ? "Save Changes" : "Create Product"}
                                </button>

                            </div>

                        </form>

                    </div>
                </div>
            )}

            {/* PRODUCT DELETE SUCCESS TOAST */}
            {successMessage && (
                <div
                    role="status"
                    aria-live="polite"
                    className="fixed left-1/2 top-24 z-[300] flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-start gap-3 border border-green-200 bg-white p-4 shadow-2xl animate-in slide-in-from-top-3 fade-in duration-200"
                >
                    <CheckCircle2 size={22} className="mt-0.5 shrink-0 text-green-600" />
                    <div className="min-w-0 flex-1">
                        <p className=" text-sm font-semibold text-[#171713]">
                            Product Deleted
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

            {/* CUSTOM DELETE CONFIRMATION MODAL */}
            {confirmation && (
                <div
                    className="fixed inset-0 z-[200] flex items-center justify-center bg-[#171713]/70 px-4 backdrop-blur-sm"
                    onClick={() => setConfirmation(null)}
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
