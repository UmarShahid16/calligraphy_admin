"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Search,
    SlidersHorizontal,
    Eye,
    X,
    Package,
    CalendarDays,
    User,
    MapPin,
    CreditCard,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ArrowUpRight,
    Loader2,
    RefreshCw,
    CheckCircle2,
    AlertCircle,
} from "lucide-react";
import { ApiClientError, apiRequest, type ApiMeta } from "@/lib/api";

type OrderStatus =
    | "pending"
    | "confirmed"
    | "shipped"
    | "delivered"
    | "cancelled";

interface OrderItem {
    id: string;
    orderId: string;
    productId: string;
    name: string;
    price: number;
    quantity: number;
}

interface OrderUser {
    id: string;
    name: string;
    email: string;
}

interface Order {
    id: string;
    userId: string | null;
    user?: OrderUser | null;
    status: OrderStatus;
    paymentMethod: string;
    subtotal: number;
    shippingFee: number;
    shippingNote?: string | null;
    total: number;
    customerName: string;
    customerEmail: string | null;
    phone: string;
    address: string;
    city: string;
    items: OrderItem[];
    createdAt: string;
}

interface OrdersResponse {
    items: Order[];
    meta: ApiMeta;
}

const ORDER_STATUSES: OrderStatus[] = [
    "pending",
    "confirmed",
    "shipped",
    "delivered",
    "cancelled",
];

const STATUS_LABELS: Record<OrderStatus, string> = {
    pending: "Pending",
    confirmed: "Confirmed",
    shipped: "Shipped",
    delivered: "Delivered",
    cancelled: "Cancelled",
};

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
    pending: ["confirmed", "cancelled"],
    confirmed: ["shipped", "cancelled"],
    shipped: ["delivered"],
    delivered: [],
    cancelled: [],
};

const PAGE_LIMIT = 20;

function statusStyle(status: OrderStatus) {
    const styles: Record<OrderStatus, string> = {
        pending: "bg-amber-50 text-amber-700",
        confirmed: "bg-blue-50 text-blue-700",
        shipped: "bg-indigo-50 text-indigo-700",
        delivered: "bg-green-50 text-green-700",
        cancelled: "bg-red-50 text-red-700",
    };
    return styles[status] || "bg-gray-100 text-gray-600";
}

function formatDate(iso: string) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return date.toLocaleDateString("en-PK", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

function formatPaymentMethod(method: string) {
    return method.toLowerCase() === "cod"
        ? "Cash on Delivery (COD)"
        : method.toUpperCase();
}

export default function OrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [meta, setMeta] = useState<ApiMeta>({
        total: 0,
        page: 1,
        limit: PAGE_LIMIT,
        pages: 0,
    });
    const [page, setPage] = useState(1);
    const [reloadKey, setReloadKey] = useState(0);

    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [updating, setUpdating] = useState(false);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState<"All" | OrderStatus>("All");
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

    const [confirmation, setConfirmation] = useState<{
        title: string;
        message: string;
        confirmText: string;
        danger?: boolean;
        orderId: string;
        nextStatus: OrderStatus;
    } | null>(null);

    const [toast, setToast] = useState<{
        type: "success" | "error";
        title: string;
        message: string;
    } | null>(null);

    useEffect(() => {
        let active = true;

        const loadOrders = async () => {
            setLoading(true);
            setLoadError("");
            try {
                const data = await apiRequest<OrdersResponse>(
                    `/orders?page=${page}&limit=${PAGE_LIMIT}`
                );
                if (!active) return;
                setOrders(Array.isArray(data.items) ? data.items : []);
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
                        : "Failed to load orders."
                );
            } finally {
                if (active) setLoading(false);
            }
        };

        void loadOrders();

        return () => {
            active = false;
        };
    }, [page, reloadKey]);

    useEffect(() => {
        if (!toast) return;
        const timer = window.setTimeout(() => setToast(null), 5000);
        return () => window.clearTimeout(timer);
    }, [toast]);

    const refreshOrders = useCallback(() => {
        setReloadKey((prev) => prev + 1);
    }, []);

    const filteredOrders = useMemo(() => {
        const query = search.trim().toLowerCase();
        return orders.filter((order) => {
            const email = (
                order.customerEmail ??
                order.user?.email ??
                ""
            ).toLowerCase();
            const searchMatch =
                !query ||
                order.id.toLowerCase().includes(query) ||
                order.customerName.toLowerCase().includes(query) ||
                order.phone.toLowerCase().includes(query) ||
                order.city.toLowerCase().includes(query) ||
                email.includes(query);

            const statusMatch =
                statusFilter === "All" || order.status === statusFilter;

            return searchMatch && statusMatch;
        });
    }, [orders, search, statusFilter]);

    const requestStatusChange = (order: Order, nextStatus: OrderStatus) => {
        if (nextStatus === order.status) return;
        const allowed = ALLOWED_TRANSITIONS[order.status];
        if (!allowed.includes(nextStatus)) {
            setToast({
                type: "error",
                title: "Invalid Status Change",
                message: `Cannot change order from ${STATUS_LABELS[order.status]} to ${STATUS_LABELS[nextStatus]}.`,
            });
            return;
        }

        setConfirmation({
            title:
                nextStatus === "cancelled"
                    ? "Cancel Order?"
                    : "Update Order Status?",
            message:
                nextStatus === "cancelled"
                    ? `Are you sure you want to cancel order #${order.id.slice(0, 8)}? Product stock will be restored automatically.`
                    : `Change order #${order.id.slice(0, 8)} from ${STATUS_LABELS[order.status]} to ${STATUS_LABELS[nextStatus]}?`,
            confirmText:
                nextStatus === "cancelled"
                    ? "Yes, Cancel Order"
                    : "Confirm Update",
            danger: nextStatus === "cancelled",
            orderId: order.id,
            nextStatus,
        });
    };

    const confirmStatusChange = async () => {
        if (!confirmation) return;
        const { orderId, nextStatus } = confirmation;
        setUpdating(true);
        try {
            const updated = await apiRequest<Order>(
                `/orders/${orderId}/status`,
                {
                    method: "PATCH",
                    body: { status: nextStatus },
                }
            );
            setOrders((prev) =>
                prev.map((order) =>
                    order.id === orderId
                        ? { ...updated, user: updated.user ?? order.user }
                        : order
                )
            );
            setSelectedOrder((prev) =>
                prev?.id === orderId
                    ? { ...updated, user: updated.user ?? prev.user }
                    : prev
            );
            setConfirmation(null);
            setToast({
                type: "success",
                title: "Order Status Updated",
                message: `Order #${orderId.slice(0, 8)} is now ${STATUS_LABELS[updated.status]}.`,
            });
        } catch (err) {
            setConfirmation(null);
            setToast({
                type: "error",
                title: "Update Failed",
                message:
                    err instanceof ApiClientError
                        ? err.message
                        : "Failed to update order status.",
            });
        } finally {
            setUpdating(false);
        }
    };

    const pageRevenue = orders
        .filter((order) => order.status !== "cancelled")
        .reduce((sum, order) => sum + order.total, 0);

    const pendingOrders = orders.filter(
        (order) => order.status === "pending"
    ).length;

    const deliveredOrders = orders.filter(
        (order) => order.status === "delivered"
    ).length;

    return (
        <div className="space-y-8">
            {/* PAGE HEADER */}
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                    <p className="text-[10px] uppercase tracking-[0.3em] text-[#a17c45]">
                        Store Management
                    </p>

                    <h1 className="mt-3 font-serif text-4xl text-[#171713]">
                        Orders
                    </h1>

                    <p className="mt-3 text-sm text-[#777064]">
                        Manage and track your customer orders.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={refreshOrders}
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
                <div className="border border-[#e5dfd3] bg-white p-5">
                    <p className="text-xs uppercase tracking-wider text-[#777064]">
                        Total Orders
                    </p>
                    <h3 className="mt-4 font-serif text-3xl text-[#171713]">
                        {loading ? "—" : meta.total}
                    </h3>
                    <p className="mt-2 text-xs text-[#777064]">
                        All received orders
                    </p>
                </div>

                <div className="border border-[#e5dfd3] bg-white p-5">
                    <p className="text-xs uppercase tracking-wider text-[#777064]">
                        Revenue (This Page)
                    </p>
                    <h3 className="mt-4 font-serif text-3xl text-[#171713]">
                        {loading
                            ? "—"
                            : `Rs. ${pageRevenue.toLocaleString("en-PK")}`}
                    </h3>
                    <p className="mt-2 text-xs text-[#777064]">
                        Excluding cancelled orders
                    </p>
                </div>

                <div className="border border-[#e5dfd3] bg-white p-5">
                    <p className="text-xs uppercase tracking-wider text-[#777064]">
                        Pending (This Page)
                    </p>
                    <h3 className="mt-4 font-serif text-3xl text-[#171713]">
                        {loading ? "—" : pendingOrders}
                    </h3>
                    <p className="mt-2 text-xs text-[#777064]">
                        Awaiting confirmation
                    </p>
                </div>

                <div className="border border-[#e5dfd3] bg-white p-5">
                    <p className="text-xs uppercase tracking-wider text-[#777064]">
                        Delivered (This Page)
                    </p>
                    <h3 className="mt-4 font-serif text-3xl text-[#171713]">
                        {loading ? "—" : deliveredOrders}
                    </h3>
                    <p className="mt-2 text-xs text-[#777064]">
                        Completed deliveries
                    </p>
                </div>
            </div>

            {/* ORDERS TABLE */}
            <div
                id="orders-table"
                className="scroll-mt-6 border border-[#e5dfd3] bg-white"
            >
                {/* TABLE HEADER */}
                <div className="flex flex-col justify-between gap-5 border-b border-[#e5dfd3] p-5 lg:flex-row lg:items-center">
                    <div>
                        <h2 className="font-serif text-2xl text-[#171713]">
                            All Orders
                        </h2>
                        <p className="mt-1 text-xs text-[#777064]">
                            View and update customer order statuses.
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                        {/* SEARCH */}
                        <div className="flex items-center border border-[#d9d0bf] px-3">
                            <Search size={16} className="text-[#a17c45]" />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search orders on page..."
                                className="w-full bg-transparent px-3 py-3 text-xs outline-none sm:w-52"
                            />
                        </div>

                        {/* STATUS FILTER */}
                        <div className="relative">
                            <SlidersHorizontal
                                size={15}
                                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#a17c45]"
                            />
                            <select
                                value={statusFilter}
                                onChange={(e) =>
                                    setStatusFilter(
                                        e.target.value as "All" | OrderStatus
                                    )
                                }
                                className="w-full appearance-none border border-[#d9d0bf] bg-white py-3 pl-9 pr-8 text-xs outline-none"
                            >
                                <option value="All">All Statuses</option>
                                {ORDER_STATUSES.map((status) => (
                                    <option key={status} value={status}>
                                        {STATUS_LABELS[status]}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown
                                size={14}
                                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#777064]"
                            />
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-24 text-[#777064]">
                        <Loader2
                            size={28}
                            className="animate-spin text-[#a17c45]"
                        />
                        <p className="mt-4 text-xs uppercase tracking-[0.2em]">
                            Loading orders...
                        </p>
                    </div>
                ) : loadError ? (
                    <div className="py-20 text-center">
                        <AlertCircle
                            size={34}
                            className="mx-auto text-red-500"
                        />
                        <h3 className="mt-4 font-serif text-2xl text-[#171713]">
                            Could Not Load Orders
                        </h3>
                        <p className="mt-2 text-xs text-[#777064]">
                            {loadError}
                        </p>
                        <button
                            type="button"
                            onClick={refreshOrders}
                            className="mt-5 border border-[#171713] px-5 py-3 text-[10px] uppercase tracking-[0.2em] text-[#171713] transition hover:bg-[#171713] hover:text-white"
                        >
                            Try Again
                        </button>
                    </div>
                ) : (
                    <>
                        {/* TABLE */}
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[920px] text-left">
                                <thead>
                                    <tr className="border-b border-[#e5dfd3] bg-[#faf8f3]">
                                        {[
                                            "Order ID",
                                            "Customer",
                                            "Date",
                                            "Items",
                                            "Total",
                                            "Payment",
                                            "Order Status",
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
                                    {filteredOrders.map((order) => {
                                        const displayEmail =
                                            order.customerEmail ??
                                            order.user?.email ??
                                            "No email";
                                        const itemCount = order.items.reduce(
                                            (sum, item) => sum + item.quantity,
                                            0
                                        );

                                        return (
                                            <tr
                                                key={order.id}
                                                className="border-b border-[#eee9df] transition hover:bg-[#faf8f3]"
                                            >
                                                <td className="px-5 py-5">
                                                    <p
                                                        title={order.id}
                                                        className="font-mono text-xs font-medium text-[#171713]"
                                                    >
                                                        #{order.id.slice(0, 8)}
                                                    </p>
                                                    <span className="mt-1 inline-block text-[9px] uppercase tracking-wider text-[#999080]">
                                                        {order.userId
                                                            ? "Account"
                                                            : "Guest"}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-5">
                                                    <p className="text-sm text-[#171713]">
                                                        {order.customerName}
                                                    </p>
                                                    <p className="mt-1 text-[10px] text-[#999080]">
                                                        {displayEmail}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-5 text-xs text-[#777064]">
                                                    {formatDate(order.createdAt)}
                                                </td>

                                                <td className="px-5 py-5 text-xs text-[#777064]">
                                                    {itemCount} item
                                                    {itemCount === 1 ? "" : "s"}
                                                </td>

                                                <td className="px-5 py-5 text-xs font-medium text-[#171713]">
                                                    Rs.{" "}
                                                    {order.total.toLocaleString(
                                                        "en-PK"
                                                    )}
                                                </td>

                                                <td className="px-5 py-5 text-xs text-[#171713]">
                                                    {order.paymentMethod.toUpperCase()}
                                                </td>

                                                <td className="px-5 py-5">
                                                    <span
                                                        className={`inline-block px-3 py-2 text-[10px] ${statusStyle(order.status)}`}
                                                    >
                                                        {
                                                            STATUS_LABELS[
                                                                order.status
                                                            ]
                                                        }
                                                    </span>
                                                </td>

                                                <td className="px-5 py-5">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setSelectedOrder(
                                                                order
                                                            )
                                                        }
                                                        className="cursor-pointer flex items-center gap-2 text-xs text-[#a17c45] transition hover:text-[#171713]"
                                                    >
                                                        <Eye size={15} />
                                                        View
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* EMPTY STATE */}
                        {filteredOrders.length === 0 && (
                            <div className="flex flex-col items-center justify-center py-20 text-center">
                                <Package
                                    size={34}
                                    strokeWidth={1}
                                    className="text-[#c3a16b]"
                                />
                                <h3 className="mt-4 font-serif text-2xl text-[#171713]">
                                    No Orders Found
                                </h3>
                                <p className="mt-2 text-xs text-[#777064]">
                                    {meta.total === 0
                                        ? "Customer orders will appear here once placed."
                                        : "Try changing your search or status filter."}
                                </p>
                                {(search || statusFilter !== "All") && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearch("");
                                            setStatusFilter("All");
                                        }}
                                        className="mt-5 text-xs text-[#a17c45] underline"
                                    >
                                        Clear filters
                                    </button>
                                )}
                            </div>
                        )}

                        <div className="flex flex-col items-center justify-between gap-4 border-t border-[#e5dfd3] px-5 py-4 sm:flex-row">
                            <p className="text-xs text-[#777064]">
                                Showing {filteredOrders.length} of {meta.total}{" "}
                                orders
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

            {/* ORDER DETAILS MODAL */}
            {selectedOrder && (
                <div
                    className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/60 px-4 py-8 backdrop-blur-sm sm:items-center"
                    onClick={() => setSelectedOrder(null)}
                >
                    <div
                        className="relative my-auto w-full max-w-2xl bg-[#f5f1e8] p-6 shadow-2xl sm:p-8"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={() => setSelectedOrder(null)}
                            className="absolute right-5 top-5 text-[#777064] hover:text-black"
                            aria-label="Close order details"
                        >
                            <X size={20} />
                        </button>

                        <p className="text-[10px] uppercase tracking-[0.25em] text-[#a17c45]">
                            Order Information
                        </p>

                        <h2 className="mt-3 font-serif text-3xl text-[#171713]">
                            #{selectedOrder.id.slice(0, 8)}
                        </h2>
                        <p className="mt-1 font-mono text-[10px] text-[#999080]">
                            {selectedOrder.id}
                        </p>

                        <div className="mt-6 grid gap-4 border-y border-[#d9d0bf] py-5 sm:grid-cols-2">
                            <div className="flex items-start gap-3">
                                <User
                                    size={17}
                                    className="mt-1 text-[#a17c45]"
                                />
                                <div>
                                    <p className="text-[10px] uppercase tracking-wider text-[#777064]">
                                        Customer{" "}
                                        <span className="text-[#a17c45]">
                                            (
                                            {selectedOrder.userId
                                                ? "Account"
                                                : "Guest"}
                                            )
                                        </span>
                                    </p>
                                    <p className="mt-2 text-sm text-[#171713]">
                                        {selectedOrder.customerName}
                                    </p>
                                    {(selectedOrder.customerEmail ||
                                        selectedOrder.user?.email) && (
                                        <p className="mt-1 text-xs text-[#777064]">
                                            {selectedOrder.customerEmail ??
                                                selectedOrder.user?.email}
                                        </p>
                                    )}
                                    <p className="mt-1 text-xs text-[#777064]">
                                        {selectedOrder.phone}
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
                                        Delivery Address
                                    </p>
                                    <p className="mt-2 text-sm text-[#171713]">
                                        {selectedOrder.address}
                                    </p>
                                    <p className="mt-1 text-xs text-[#777064]">
                                        {selectedOrder.city}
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
                                        Order Date
                                    </p>
                                    <p className="mt-2 text-sm text-[#171713]">
                                        {formatDate(selectedOrder.createdAt)}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <CreditCard
                                    size={17}
                                    className="mt-1 text-[#a17c45]"
                                />
                                <div>
                                    <p className="text-[10px] uppercase tracking-wider text-[#777064]">
                                        Payment Method
                                    </p>
                                    <p className="mt-2 text-sm text-[#171713]">
                                        {formatPaymentMethod(
                                            selectedOrder.paymentMethod
                                        )}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* ORDER ITEMS */}
                        <div className="mt-6">
                            <h3 className="font-serif text-xl text-[#171713]">
                                Ordered Items
                            </h3>

                            <div className="mt-4 space-y-3">
                                {selectedOrder.items.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-center justify-between border-b border-[#d9d0bf] pb-3"
                                    >
                                        <div>
                                            <p className="text-sm text-[#171713]">
                                                {item.name}
                                            </p>
                                            <p className="mt-1 text-xs text-[#777064]">
                                                Qty: {item.quantity} × Rs.{" "}
                                                {item.price.toLocaleString(
                                                    "en-PK"
                                                )}
                                            </p>
                                        </div>

                                        <p className="text-sm text-[#171713]">
                                            Rs.{" "}
                                            {(
                                                item.price * item.quantity
                                            ).toLocaleString("en-PK")}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-5 space-y-2 text-xs text-[#777064]">
                                <div className="flex justify-between">
                                    <span>Subtotal</span>
                                    <span>
                                        Rs.{" "}
                                        {selectedOrder.subtotal.toLocaleString(
                                            "en-PK"
                                        )}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Shipping Fee</span>
                                    <span>
                                        {selectedOrder.shippingNote
                                            ? "TBD (Confirm via message)"
                                            : `Rs. ${selectedOrder.shippingFee.toLocaleString("en-PK")}`}
                                    </span>
                                </div>
                                {selectedOrder.shippingNote && (
                                    <p className="border border-[#c3a16b]/40 bg-white px-3 py-2 text-[11px] text-[#72552f]">
                                        {selectedOrder.shippingNote}
                                    </p>
                                )}
                                <div className="flex justify-between border-t border-[#d9d0bf] pt-3">
                                    <span className="text-sm text-[#171713]">
                                        Order Total
                                    </span>
                                    <span className="font-serif text-xl text-[#a17c45]">
                                        Rs.{" "}
                                        {selectedOrder.total.toLocaleString(
                                            "en-PK"
                                        )}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* UPDATE ORDER STATUS */}
                        <div className="mt-7 border-t border-[#d9d0bf] pt-6">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <label className="block text-[10px] uppercase tracking-wider text-[#777064]">
                                        Update Order Status
                                    </label>
                                    <p className="mt-1 text-[10px] text-[#999080]">
                                        {ALLOWED_TRANSITIONS[
                                            selectedOrder.status
                                        ].length === 0
                                            ? "This order is in a final state and cannot be changed."
                                            : "Cancelling automatically restores product stock."}
                                    </p>
                                </div>

                                <select
                                    value={selectedOrder.status}
                                    onChange={(e) =>
                                        requestStatusChange(
                                            selectedOrder,
                                            e.target.value as OrderStatus
                                        )
                                    }
                                    disabled={
                                        updating ||
                                        ALLOWED_TRANSITIONS[
                                            selectedOrder.status
                                        ].length === 0
                                    }
                                    className="border border-[#d9d0bf] bg-white p-3 text-xs outline-none focus:border-[#a17c45] disabled:cursor-not-allowed disabled:bg-[#eee9df] sm:w-52"
                                >
                                    <option value={selectedOrder.status}>
                                        {STATUS_LABELS[selectedOrder.status]}
                                    </option>

                                    {ALLOWED_TRANSITIONS[
                                        selectedOrder.status
                                    ].map((status) => (
                                        <option key={status} value={status}>
                                            {STATUS_LABELS[status]}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => setSelectedOrder(null)}
                            className="mt-6 flex w-full items-center justify-center gap-2 bg-[#171713] px-5 py-4 text-[10px] uppercase tracking-[0.2em] text-white transition hover:bg-[#c3a16b] hover:text-[#171713]"
                        >
                            Close Details
                            <ArrowUpRight size={15} />
                        </button>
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

            {/* STATUS CONFIRMATION MODAL */}
            {confirmation && (
                <div
                    className="fixed inset-0 z-[200] flex items-center justify-center bg-[#171713]/70 px-4 backdrop-blur-sm"
                    onClick={() => {
                        if (!updating) setConfirmation(null);
                    }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-md border border-[#c3a16b]/40 bg-[#f5f1e8] p-7 shadow-2xl sm:p-9"
                    >
                        <div
                            className={`flex h-14 w-14 items-center justify-center border ${
                                confirmation.danger
                                    ? "border-red-200 bg-red-50 text-red-600"
                                    : "border-[#c3a16b]/40 bg-[#eee8dc] text-[#a17c45]"
                            }`}
                        >
                            {confirmation.danger ? (
                                <X size={25} />
                            ) : (
                                <CreditCard size={25} />
                            )}
                        </div>

                        <p className="mt-7 text-[9px] uppercase tracking-[0.3em] text-[#a17c45]">
                            NOORÉ MANAGEMENT
                        </p>

                        <h3 className="mt-3 font-serif text-3xl text-[#171713]">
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
                                disabled={updating}
                                className="flex-1 border border-[#d9d0bf] px-4 py-4 text-[10px] uppercase tracking-[0.15em] text-[#777064] transition hover:bg-[#eae4d8] disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={() => void confirmStatusChange()}
                                disabled={updating}
                                className={`flex flex-1 items-center justify-center gap-2 px-4 py-4 text-[10px] uppercase tracking-[0.12em] text-white transition disabled:opacity-60 ${
                                    confirmation.danger
                                        ? "bg-red-700 hover:bg-red-800"
                                        : "bg-[#171713] hover:bg-[#a17c45]"
                                }`}
                            >
                                {updating && (
                                    <Loader2
                                        size={14}
                                        className="animate-spin"
                                    />
                                )}
                                {updating
                                    ? "Updating..."
                                    : confirmation.confirmText}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
