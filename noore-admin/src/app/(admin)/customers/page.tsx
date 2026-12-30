"use client";

import { useCallback, useEffect, useState } from "react";
import {
    Search,
    Users,
    ShoppingBag,
    Wallet,
    Eye,
    X,
    Mail,
    Phone,
    MapPin,
    CalendarDays,
    Package,
    Loader2,
    RefreshCw,
    AlertCircle,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";
import { ApiClientError, apiRequest, type ApiMeta } from "@/lib/api";

type OrderStatus =
    | "pending"
    | "confirmed"
    | "shipped"
    | "delivered"
    | "cancelled";

interface CustomerSummaryItem {
    id: string;
    name: string;
    email: string;
    joinedAt: string;
    phone: string | null;
    city: string | null;
    address: string | null;
    ordersCount: number;
    totalSpent: number;
    lastOrderAt: string | null;
}

interface CustomerOrder {
    id: string;
    total: number;
    status: OrderStatus;
    createdAt: string;
}

interface CustomerDetail extends CustomerSummaryItem {
    orders: CustomerOrder[];
}

interface CustomersResponse {
    items: CustomerSummaryItem[];
    meta: ApiMeta;
    summary: {
        totalCustomers: number;
        totalOrders: number;
        totalSpent: number;
        guestOrders: number;
    };
}

const STATUS_LABELS: Record<OrderStatus, string> = {
    pending: "Pending",
    confirmed: "Confirmed",
    shipped: "Shipped",
    delivered: "Delivered",
    cancelled: "Cancelled",
};

const PAGE_LIMIT = 20;

function formatCurrency(amount: number) {
    return `Rs. ${amount.toLocaleString("en-PK")}`;
}

function formatDate(iso: string) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString("en-PK", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

function getOrderStatusStyle(status: OrderStatus) {
    const styles: Record<OrderStatus, string> = {
        pending: "bg-amber-50 text-amber-700",
        confirmed: "bg-blue-50 text-blue-700",
        shipped: "bg-indigo-50 text-indigo-700",
        delivered: "bg-green-50 text-green-700",
        cancelled: "bg-red-50 text-red-700",
    };

    return styles[status] || "bg-gray-100 text-gray-600";
}

export default function CustomersPage() {
    const [customers, setCustomers] = useState<CustomerSummaryItem[]>([]);
    const [meta, setMeta] = useState<ApiMeta>({
        total: 0,
        page: 1,
        limit: PAGE_LIMIT,
        pages: 0,
    });
    const [summary, setSummary] = useState({
        totalCustomers: 0,
        totalOrders: 0,
        totalSpent: 0,
        guestOrders: 0,
    });

    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [reloadKey, setReloadKey] = useState(0);

    const [selectedCustomer, setSelectedCustomer] =
        useState<CustomerDetail | null>(null);
    const [detailLoading, setDetailLoading] = useState(false);
    const [detailError, setDetailError] = useState("");
    const [detailOpen, setDetailOpen] = useState(false);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setSearch(searchInput);
            setPage(1);
        }, 300);
        return () => window.clearTimeout(timer);
    }, [searchInput]);

    useEffect(() => {
        let active = true;

        const loadCustomers = async () => {
            setLoading(true);
            setLoadError("");
            try {
                const params = new URLSearchParams();
                params.set("page", String(page));
                params.set("limit", String(PAGE_LIMIT));
                if (search.trim()) params.set("search", search.trim());

                const data = await apiRequest<CustomersResponse>(
                    `/admin/customers?${params.toString()}`
                );
                if (!active) return;
                setCustomers(Array.isArray(data.items) ? data.items : []);
                setMeta(
                    data.meta ?? {
                        total: 0,
                        page,
                        limit: PAGE_LIMIT,
                        pages: 0,
                    }
                );
                setSummary(
                    data.summary ?? {
                        totalCustomers: 0,
                        totalOrders: 0,
                        totalSpent: 0,
                        guestOrders: 0,
                    }
                );
            } catch (err) {
                if (!active) return;
                setLoadError(
                    err instanceof ApiClientError
                        ? err.message
                        : "Failed to load customers."
                );
            } finally {
                if (active) setLoading(false);
            }
        };

        void loadCustomers();

        return () => {
            active = false;
        };
    }, [page, search, reloadKey]);

    const refreshCustomers = useCallback(() => {
        setReloadKey((prev) => prev + 1);
    }, []);

    const openCustomerDetail = async (customer: CustomerSummaryItem) => {
        setDetailOpen(true);
        setDetailLoading(true);
        setDetailError("");
        setSelectedCustomer({ ...customer, orders: [] });
        try {
            const detail = await apiRequest<CustomerDetail>(
                `/admin/customers/${customer.id}`
            );
            setSelectedCustomer(detail);
        } catch (err) {
            setDetailError(
                err instanceof ApiClientError
                    ? err.message
                    : "Failed to load customer order history."
            );
        } finally {
            setDetailLoading(false);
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
                        Customers
                    </h1>

                    <p className="mt-3 text-sm text-[#777064]">
                        View your registered customers and their order activity.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={refreshCustomers}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 border border-[#d9d0bf] bg-white px-5 py-4 text-[10px] uppercase tracking-[0.2em] text-[#777064] transition hover:border-[#a17c45] hover:text-[#171713] disabled:opacity-60"
                >
                    <RefreshCw
                        size={15}
                        className={loading ? "animate-spin" : ""}
                    />
                    Refresh
                </button>
            </div>

            {/* SUMMARY CARDS */}
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {[
                    {
                        title: "Registered Customers",
                        value: loading ? "—" : summary.totalCustomers,
                        icon: Users,
                    },
                    {
                        title: "Customer Orders",
                        value: loading ? "—" : summary.totalOrders,
                        icon: ShoppingBag,
                    },
                    {
                        title: "Guest Orders",
                        value: loading ? "—" : summary.guestOrders,
                        icon: Package,
                    },
                    {
                        title: "Customer Spending",
                        value: loading
                            ? "—"
                            : formatCurrency(summary.totalSpent),
                        icon: Wallet,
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

                            <h3 className="mt-5 font-serif text-2xl text-[#171713]">
                                {stat.value}
                            </h3>
                        </div>
                    );
                })}
            </div>

            {/* CUSTOMER TABLE */}
            <div className="border border-[#e5dfd3] bg-white">
                <div className="flex flex-col justify-between gap-5 border-b border-[#e5dfd3] p-5 lg:flex-row lg:items-center">
                    <div>
                        <h2 className="font-serif text-2xl text-[#171713]">
                            All Customers
                        </h2>
                        <p className="mt-1 text-xs text-[#777064]">
                            Registered customer profiles and order history.
                        </p>
                    </div>

                    <div className="flex items-center border border-[#d9d0bf] px-3">
                        <Search size={16} className="text-[#a17c45]" />
                        <input
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                            placeholder="Search by name or email..."
                            className="w-full bg-transparent px-3 py-3 text-xs outline-none sm:w-64"
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-24 text-[#777064]">
                        <Loader2
                            size={28}
                            className="animate-spin text-[#a17c45]"
                        />
                        <p className="mt-4 text-xs uppercase tracking-[0.2em]">
                            Loading customers...
                        </p>
                    </div>
                ) : loadError ? (
                    <div className="py-20 text-center">
                        <AlertCircle
                            size={34}
                            className="mx-auto text-red-500"
                        />
                        <h3 className="mt-4 font-serif text-2xl text-[#171713]">
                            Could Not Load Customers
                        </h3>
                        <p className="mt-2 text-xs text-[#777064]">
                            {loadError}
                        </p>
                        <button
                            type="button"
                            onClick={refreshCustomers}
                            className="mt-5 border border-[#171713] px-5 py-3 text-[10px] uppercase tracking-[0.2em] text-[#171713] transition hover:bg-[#171713] hover:text-white"
                        >
                            Try Again
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[820px] text-left">
                                <thead>
                                    <tr className="border-b border-[#e5dfd3] bg-[#faf8f3]">
                                        {[
                                            "Customer",
                                            "Contact",
                                            "Location",
                                            "Orders",
                                            "Total Spent",
                                            "Last Order",
                                            "Action",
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
                                    {customers.map((customer) => (
                                        <tr
                                            key={customer.id}
                                            className="border-b border-[#eee9df] transition hover:bg-[#faf8f3]"
                                        >
                                            <td className="px-5 py-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#eee8dc] font-serif text-lg text-[#a17c45]">
                                                        {customer.name
                                                            .charAt(0)
                                                            .toUpperCase()}
                                                    </div>

                                                    <div>
                                                        <p className="text-sm font-medium text-[#171713]">
                                                            {customer.name}
                                                        </p>
                                                        <p className="mt-1 text-[10px] text-[#999080]">
                                                            Joined{" "}
                                                            {formatDate(
                                                                customer.joinedAt
                                                            )}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-5 py-5">
                                                <p className="text-xs text-[#171713]">
                                                    {customer.email}
                                                </p>
                                                <p className="mt-1 text-[10px] text-[#999080]">
                                                    {customer.phone || "—"}
                                                </p>
                                            </td>

                                            <td className="px-5 py-5 text-xs text-[#777064]">
                                                {customer.city || "—"}
                                            </td>

                                            <td className="px-5 py-5 text-xs text-[#171713]">
                                                {customer.ordersCount}
                                            </td>

                                            <td className="px-5 py-5 text-xs font-medium text-[#171713]">
                                                {formatCurrency(
                                                    customer.totalSpent
                                                )}
                                            </td>

                                            <td className="px-5 py-5 text-xs text-[#777064]">
                                                {customer.lastOrderAt
                                                    ? formatDate(
                                                          customer.lastOrderAt
                                                      )
                                                    : "—"}
                                            </td>

                                            <td className="px-5 py-5">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        void openCustomerDetail(
                                                            customer
                                                        )
                                                    }
                                                    className="cursor-pointer flex items-center gap-2 text-xs text-[#a17c45] transition hover:text-[#171713]"
                                                >
                                                    <Eye size={15} />
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {customers.length === 0 && (
                            <div className="py-20 text-center">
                                <Users
                                    size={35}
                                    strokeWidth={1}
                                    className="mx-auto text-[#c3a16b]"
                                />
                                <h3 className="mt-4 font-serif text-2xl text-[#171713]">
                                    No Customers Found
                                </h3>
                                <p className="mt-2 text-xs text-[#777064]">
                                    {meta.total === 0
                                        ? "Registered customers will appear here."
                                        : "Try another search query."}
                                </p>
                            </div>
                        )}

                        <div className="flex flex-col items-center justify-between gap-4 border-t border-[#e5dfd3] px-5 py-4 sm:flex-row">
                            <p className="text-xs text-[#777064]">
                                Showing {customers.length} of {meta.total}{" "}
                                customers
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

            {/* CUSTOMER DETAILS MODAL */}
            {detailOpen && selectedCustomer && (
                <div
                    className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/60 px-4 py-8 backdrop-blur-sm sm:items-center"
                    onClick={() => setDetailOpen(false)}
                >
                    <div
                        className="relative my-auto w-full max-w-2xl bg-[#f5f1e8] p-6 shadow-2xl sm:p-8"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={() => setDetailOpen(false)}
                            aria-label="Close customer details"
                            className="absolute right-5 top-5 text-[#777064] hover:text-black"
                        >
                            <X size={20} />
                        </button>

                        <p className="text-[10px] uppercase tracking-[0.25em] text-[#a17c45]">
                            Customer Profile
                        </p>

                        <div className="mt-5 flex items-center gap-4">
                            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#171713] font-serif text-2xl text-[#d5b77e]">
                                {selectedCustomer.name.charAt(0).toUpperCase()}
                            </div>

                            <div>
                                <h2 className="font-serif text-3xl text-[#171713]">
                                    {selectedCustomer.name}
                                </h2>
                                <p className="mt-1 font-mono text-[10px] text-[#777064]">
                                    {selectedCustomer.id}
                                </p>
                            </div>
                        </div>

                        <div className="mt-7 grid gap-5 border-y border-[#d9d0bf] py-6 sm:grid-cols-2">
                            <div className="flex items-start gap-3">
                                <Mail
                                    size={17}
                                    className="mt-1 text-[#a17c45]"
                                />
                                <div>
                                    <p className="text-[10px] uppercase tracking-wider text-[#777064]">
                                        Email Address
                                    </p>
                                    <p className="mt-2 break-all text-sm text-[#171713]">
                                        {selectedCustomer.email}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <Phone
                                    size={17}
                                    className="mt-1 text-[#a17c45]"
                                />
                                <div>
                                    <p className="text-[10px] uppercase tracking-wider text-[#777064]">
                                        Phone (Latest Order)
                                    </p>
                                    <p className="mt-2 text-sm text-[#171713]">
                                        {selectedCustomer.phone || "—"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <MapPin
                                    size={17}
                                    className="mt-1 text-[#a17c45]"
                                />
                                <div>
                                    <p className="text-[10px] uppercase tracking-wider text-[#777064]">
                                        Address (Latest Order)
                                    </p>
                                    <p className="mt-2 text-sm leading-6 text-[#171713]">
                                        {selectedCustomer.address
                                            ? `${selectedCustomer.address}${selectedCustomer.city ? `, ${selectedCustomer.city}` : ""}`
                                            : "—"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <CalendarDays
                                    size={17}
                                    className="mt-1 text-[#a17c45]"
                                />
                                <div>
                                    <p className="text-[10px] uppercase tracking-wider text-[#777064]">
                                        Customer Since
                                    </p>
                                    <p className="mt-2 text-sm text-[#171713]">
                                        {formatDate(selectedCustomer.joinedAt)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* ORDER HISTORY */}
                        <div className="mt-8">
                            <div className="flex items-center justify-between">
                                <h3 className="font-serif text-2xl text-[#171713]">
                                    Order History
                                </h3>
                                <span className="text-xs text-[#777064]">
                                    {selectedCustomer.ordersCount} Orders •{" "}
                                    {formatCurrency(selectedCustomer.totalSpent)}
                                </span>
                            </div>

                            {detailLoading ? (
                                <div className="mt-4 flex items-center justify-center gap-2 border border-[#d9d0bf] bg-white p-8 text-xs text-[#777064]">
                                    <Loader2
                                        size={16}
                                        className="animate-spin text-[#a17c45]"
                                    />
                                    Loading order history...
                                </div>
                            ) : detailError ? (
                                <p className="mt-4 border border-red-200 bg-red-50 p-4 text-xs text-red-700">
                                    {detailError}
                                </p>
                            ) : selectedCustomer.orders.length > 0 ? (
                                <div className="mt-4 space-y-3">
                                    {selectedCustomer.orders.map((order) => (
                                        <div
                                            key={order.id}
                                            className="flex flex-col gap-3 border border-[#d9d0bf] bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                                        >
                                            <div className="flex items-start gap-3">
                                                <Package
                                                    size={17}
                                                    className="mt-1 text-[#a17c45]"
                                                />
                                                <div>
                                                    <p className="font-mono text-xs font-medium text-[#171713]">
                                                        #{order.id.slice(0, 8)}
                                                    </p>
                                                    <p className="mt-1 text-[10px] text-[#999080]">
                                                        {formatDate(
                                                            order.createdAt
                                                        )}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="sm:text-right">
                                                <p className="text-sm font-medium text-[#171713]">
                                                    {formatCurrency(
                                                        order.total
                                                    )}
                                                </p>
                                                <span
                                                    className={`mt-2 inline-block px-2 py-1 text-[9px] ${getOrderStatusStyle(order.status)}`}
                                                >
                                                    {
                                                        STATUS_LABELS[
                                                            order.status
                                                        ]
                                                    }
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="mt-4 border border-[#d9d0bf] bg-white p-6 text-center text-xs text-[#777064]">
                                    This customer has no orders yet.
                                </p>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={() => setDetailOpen(false)}
                            className="mt-7 w-full bg-[#171713] px-6 py-4 text-[10px] uppercase tracking-[0.2em] text-white transition hover:bg-[#c3a16b] hover:text-[#171713]"
                        >
                            Close Profile
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
