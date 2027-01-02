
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
    id: string;
    categoryId: string;
    name: string;
    category: string;
    price: number;
    stock: number;
    artwork: string;
    color: string;
    description: string;
    status: ProductStatus;
    imageUrl?: string | null;
}

interface ApiCategory {
    id: string;
    name: string;
    slug: string;
}

interface ApiProduct {
    id: string;
    categoryId: string;
    name: string;
    arabicText: string | null;
    description: string | null;
    price: number;
    stock: number;
    imageUrl: string | null;
    isActive: boolean;
    category: {
        id: string;
        name: string;
        slug: string;
    };
    images: {
        id: string;
        url: string;
        publicId: string | null;
        sortOrder: number;
    }[];
}

interface ProductsApiResponse {
    success: boolean;
    data: {
        items: ApiProduct[];
        meta: {
            total: number;
            page: number;
            limit: number;
            pages: number;
        };
    };
}

interface CategoriesApiResponse {
    success: boolean;
    data: ApiCategory[];
}

const emptyProduct: Omit<Product, "id"> = {
    name: "",
    category: "Asma ul Husna",
    categoryId: "",
    price: 0,
    stock: 0,
    artwork: "",
    color: "#29251d",
    description: "",
    status: "Active",
    imageUrl: "",
};

const mapApiProduct = (item: ApiProduct): Product => ({
    id: item.id,
    categoryId: item.categoryId,
    name: item.name,
    category: item.category.name,
    price: Number(item.price),
    stock: item.stock,
    artwork: item.arabicText || "",
    color: "#29251d",
    description: item.description || "",
    status:
        item.stock === 0
            ? "Out of Stock"
            : item.isActive
                ? "Active"
                : "Draft",
    imageUrl: item.imageUrl || item.images?.[0]?.url || "",
});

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
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<ApiCategory[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("All");
    const [statusFilter, setStatusFilter] = useState("All");

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState<Omit<Product, "id">>(emptyProduct);
    const [formError, setFormError] = useState("");

    const [confirmation, setConfirmation] = useState<{
        title: string;
        message: string;
        confirmText: string;
        onConfirm: () => void;
    } | null>(null);
    const [successMessage, setSuccessMessage] = useState("");
    const [successTitle, setSuccessTitle] = useState("Product Updated");
    const [isProcessing, setIsProcessing] = useState(false);
    const [processingMessage, setProcessingMessage] = useState("");

    useEffect(() => {
        if (!successMessage) return;

        const timeoutId = window.setTimeout(() => {
            setSuccessMessage("");
        }, 5000);

        return () => window.clearTimeout(timeoutId);
    }, [successMessage]);



    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError("");

                const token =
                    localStorage.getItem("noore_admin_token") ||
                    sessionStorage.getItem("noore_admin_token");

                if (!token) {
                    throw new Error("Admin authentication token not found.");
                }

                const [productsResponse, categoriesResponse] =
                    await Promise.all([
                        fetch(
                            `${process.env.NEXT_PUBLIC_API_URL}/products/admin/all?page=1&limit=100`,
                            {
                                headers: {
                                    Authorization: `Bearer ${token}`,
                                },
                            }
                        ),
                        fetch(
                            `${process.env.NEXT_PUBLIC_API_URL}/categories`
                        ),
                    ]);

                const productsResult: ProductsApiResponse =
                    await productsResponse.json();

                const categoriesResult: CategoriesApiResponse =
                    await categoriesResponse.json();

                if (!productsResponse.ok || !productsResult.success) {
                    throw new Error("Failed to fetch products.");
                }

                if (!categoriesResponse.ok || !categoriesResult.success) {
                    throw new Error("Failed to fetch categories.");
                }

                setProducts(
                    productsResult.data.items.map(mapApiProduct)
                );

                setCategories(categoriesResult.data);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Something went wrong while fetching data."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);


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

        const firstCategory = categories[0];

        setForm({
            ...emptyProduct,
            categoryId: firstCategory?.id || "",
            category: firstCategory?.name || "",
        });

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


    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setFormError("");

        if (!form.name.trim()) {
            setFormError("Product name is required.");
            return;
        }

        if (!form.categoryId) {
            setFormError("Please select a category.");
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

        setIsProcessing(true);
        setProcessingMessage(
            editingId !== null ? "Updating your artwork..." : "Creating your artwork..."
        );

        try {
            const token =
                localStorage.getItem("noore_admin_token") ||
                sessionStorage.getItem("noore_admin_token");

            if (!token) {
                throw new Error("Admin authentication token not found.");
            }


            let uploadedImageUrl = form.imageUrl || null;

            if (uploadedImageUrl?.startsWith("data:image/")) {
                const uploadResponse = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/admin/uploads/product-image`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${token}`,
                        },
                        body: JSON.stringify({
                            file: uploadedImageUrl,
                        }),
                    }
                );

                const uploadResult = await uploadResponse.json();

                if (!uploadResponse.ok || !uploadResult.success) {
                    throw new Error(
                        uploadResult.message || "Image upload failed."
                    );
                }

                uploadedImageUrl = uploadResult.data.url;
            }


            const productPayload = {
                categoryId: form.categoryId,
                name: form.name.trim(),
                arabicText: form.artwork.trim(),
                description: form.description.trim() || null,
                price: form.price,
                stock: form.stock,
                imageUrl: uploadedImageUrl,
                isActive: form.status !== "Draft",
            };

            const response = await fetch(
                editingId
                    ? `${process.env.NEXT_PUBLIC_API_URL}/products/${editingId}`
                    : `${process.env.NEXT_PUBLIC_API_URL}/products`,
                {
                    method: editingId ? "PATCH" : "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(productPayload),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to save product."
                );
            }

            // Refresh products from database
            const refreshResponse = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/products/admin/all?page=1&limit=100`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const refreshResult: ProductsApiResponse =
                await refreshResponse.json();

            if (!refreshResponse.ok || !refreshResult.success) {
                throw new Error("Product saved, but refreshing the list failed.");
            }

            setProducts(refreshResult.data.items.map(mapApiProduct));

            setShowModal(false);
            setFormError("");

            setSuccessTitle(
                editingId !== null ? "Product Updated" : "Product Created"
            );

            setSuccessMessage(
                editingId
                    ? `"${form.name}" updated successfully.`
                    : `"${form.name}" created successfully.`
            );

        } catch (err) {
            setFormError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong while saving the product."
            );
        }
        finally {
            setIsProcessing(false);
            setProcessingMessage("");
        }
    };



    const handleDelete = (product: Product) => {
        setConfirmation({
            title: "Delete Product?",
            message: `Are you sure you want to permanently delete "${product.name}"? This action cannot be undone.`,
            confirmText: "Yes, Delete Product",
            onConfirm: async () => {
                setIsProcessing(true);
                setProcessingMessage("Removing product from your collection...");
                try {
                    const token =
                        localStorage.getItem("noore_admin_token") ||
                        sessionStorage.getItem("noore_admin_token");

                    if (!token) {
                        throw new Error("Admin authentication token not found.");
                    }

                    const response = await fetch(
                        `${process.env.NEXT_PUBLIC_API_URL}/products/${product.id}`,
                        {
                            method: "DELETE",
                            headers: {
                                Authorization: `Bearer ${token}`,
                            },
                        }
                    );

                    const result = await response.json();

                    if (!response.ok || !result.success) {
                        throw new Error(
                            result.message || "Failed to delete product."
                        );
                    }

                    const refreshResponse = await fetch(
                        `${process.env.NEXT_PUBLIC_API_URL}/products/admin/all?page=1&limit=100`,
                        {
                            headers: {
                                Authorization: `Bearer ${token}`,
                            },
                        }
                    );

                    const refreshResult: ProductsApiResponse =
                        await refreshResponse.json();

                    if (!refreshResponse.ok || !refreshResult.success) {
                        throw new Error("Product deleted, but refreshing the list failed.");
                    }

                    setProducts(
                        refreshResult.data.items.map(mapApiProduct)
                    );

                    setSuccessTitle("Product Deleted");

                    setSuccessMessage(
                        result.message || `"${product.name}" deleted successfully.`
                    );
                } catch (err) {
                    window.alert(
                        err instanceof Error
                            ? err.message
                            : "Something went wrong while deleting the product."
                    );
                }
                finally {
                    setIsProcessing(false);
                    setProcessingMessage("");
                }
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

        const reader = new FileReader();

        reader.onload = () => {
            if (typeof reader.result === "string") {
                updateField("imageUrl", reader.result);
                setFormError("");
            }
        };

        reader.onerror = () => {
            setFormError("Failed to read the selected image.");
        };

        reader.readAsDataURL(file);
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
                                <option key={category.id} value={category.name}>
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
                            <option value="Draft">Draft</option>
                            <option value="Out of Stock">Out of Stock</option>
                        </select>

                    </div>
                </div>

                <div className="overflow-x-auto">


                    {loading && (
                        <div className="border-b border-[#e5dfd3] bg-[#faf8f3] px-5 py-4">
                            <p className="text-xs text-[#777064]">
                                Loading products...
                            </p>
                        </div>
                    )}

                    {error && (
                        <div className="border-b border-red-200 bg-red-50 px-5 py-4">
                            <p className="text-xs text-red-600">
                                {error}
                            </p>
                            <button
                                type="button"
                                onClick={() => window.location.reload()}
                                className="mt-2 text-xs font-medium text-red-700 underline"
                            >
                                Retry
                            </button>
                        </div>
                    )}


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

                {!loading && !error && filteredProducts.length === 0 && (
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
                                        value={form.categoryId}
                                        onChange={(e) => {
                                            const selectedCategory = categories.find(
                                                (category) => category.id === e.target.value
                                            );

                                            updateField("categoryId", e.target.value);
                                            updateField("category", selectedCategory?.name || "");
                                        }}
                                        className="w-full border border-[#d9d0bf] bg-white px-4 py-3 text-sm outline-none focus:border-[#a17c45]"
                                    >
                                        {categories.map((category) => (
                                            <option key={category.id} value={category.id}>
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
                            {successTitle}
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


            {isProcessing && (
                <div className="fixed inset-0 z-[500] flex items-center justify-center bg-[#171713]/75 px-4 backdrop-blur-sm">
                    <div className="w-full max-w-sm border border-[#c3a16b]/40 bg-[#f5f1e8] px-8 py-10 text-center shadow-2xl">

                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#c3a16b]/40">
                            <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-[#d9d0bf] border-t-[#a17c45]" />
                        </div>

                        <p className="mt-7 text-[10px] uppercase tracking-[0.3em] text-[#a17c45]">
                            NOORÉ — INVENTORY
                        </p>

                        <h3 className="mt-3 font-serif text-2xl text-[#171713]">
                            Please Wait
                        </h3>

                        <p className="mt-3 text-xs text-[#777064]">
                            {processingMessage}
                        </p>

                        <div className="mx-auto mt-7 h-px w-20 bg-[#c3a16b]" />
                    </div>
                </div>
            )}


        </div>
    );
}
