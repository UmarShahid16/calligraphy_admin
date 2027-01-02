
"use client";

import { useEffect, useMemo, useState } from "react";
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
    ArrowUpRight,
} from "lucide-react";

type OrderStatus =
    | "Pending"
    | "Confirmed"
    | "Processing"
    | "Shipped"
    | "Delivered"
    | "Cancelled";

type PaymentStatus =
    | "Pending"
    | "Awaiting Verification"
    | "Paid"
    | "Failed"
    | "Refunded";

interface OrderItem {
    id: string;
    name: string;
    quantity: number;
    price: number;
}

interface Order {
    id: string;
    customer: string;
    email: string;
    phone: string;
    date: string;
    total: number;
    paymentMethod: "COD" | "Bank Transfer" | "Online";
    paymentStatus: PaymentStatus;
    status: OrderStatus;
    city: string;
    address: string;
    items: OrderItem[];
    receiptUrl?: string | null;
    paymentRejectionReason?: string | null;

}

interface ApiOrder {
    id: string;
    customerName: string;
    customerEmail: string | null;
    phone: string;
    address: string;
    city: string;
    total: number;
    status: string;
    paymentMethod: string;
    paymentStatus: string;
    createdAt: string;
    receiptUrl: string | null;
    paymentRejectionReason: string | null;
    items: {
        id: string;
        productId: string;
        name: string;
        price: number;
        quantity: number;
    }[];
}

interface OrdersApiResponse {
    success: boolean;
    data: {
        items: ApiOrder[];
        meta: {
            total: number;
            page: number;
            limit: number;
            pages: number;
        };
    };
}

const mapApiOrder = (item: ApiOrder): Order => ({
    id: item.id,
    customer: item.customerName,
    email: item.customerEmail || "N/A",
    phone: item.phone,
    date: new Date(item.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    }),
    total: item.total,
    paymentMethod: item.paymentMethod.toLowerCase().includes("bank")
        ? "Bank Transfer"
        : item.paymentMethod.toLowerCase() === "cod"
            ? "COD"
            : "Online",
    paymentStatus:
        item.paymentStatus === "paid"
            ? "Paid"
            : item.paymentStatus === "rejected"
                ? "Failed"
                : item.paymentMethod.toLowerCase().includes("bank") &&
                    item.receiptUrl
                    ? "Awaiting Verification"
                    : "Pending",
    status: (
        item.status.charAt(0).toUpperCase() + item.status.slice(1)
    ) as OrderStatus,
    receiptUrl: item.receiptUrl,
    paymentRejectionReason: item.paymentRejectionReason,
    city: item.city,
    address: item.address,
    items: item.items.map((orderItem) => ({
        id: orderItem.id,
        name: orderItem.name,
        quantity: orderItem.quantity,
        price: orderItem.price,
    })),
});

const initialOrders: Order[] = [
    {
        id: "NOO-00710525",
        customer: "Ahmed Khan",
        email: "ahmed@example.com",
        phone: "+92 300 1234567",
        date: "Dec 26, 2026",
        total: 18750,
        paymentMethod: "Bank Transfer",
        paymentStatus: "Awaiting Verification",
        status: "Pending",
        city: "Karachi",
        address: "DHA Phase 6, Karachi, Pakistan",
        items: [
            {
                id: "1",
                name: "The Divine Names",
                quantity: 1,
                price: 18500,
            },
        ],
    },
    {
        id: "NOO-00710526",
        customer: "Sara Ahmed",
        email: "sara@example.com",
        phone: "+92 321 4567890",
        date: "Dec 25, 2026",
        total: 24750,
        paymentMethod: "COD",
        paymentStatus: "Pending",
        status: "Confirmed",
        city: "Lahore",
        address: "Gulberg III, Lahore, Pakistan",
        items: [
            {
                id: "2",
                name: "Ayatul Kursi",
                quantity: 1,
                price: 24500,
            },
        ],
    },
    {
        id: "NOO-00710527",
        customer: "Usman Ali",
        email: "usman@example.com",
        phone: "+92 333 7654321",
        date: "Dec 24, 2026",
        total: 16750,
        paymentMethod: "Online",
        paymentStatus: "Paid",
        status: "Processing",
        city: "Islamabad",
        address: "F-7, Islamabad, Pakistan",
        items: [
            {
                id: "3",
                name: "Bismillah",
                quantity: 1,
                price: 16500,
            },
        ],
    },
    {
        id: "NOO-00710528",
        customer: "Fatima Noor",
        email: "fatima@example.com",
        phone: "+92 345 1122334",
        date: "Dec 23, 2026",
        total: 19750,
        paymentMethod: "COD",
        paymentStatus: "Pending",
        status: "Shipped",
        city: "Karachi",
        address: "Clifton, Karachi, Pakistan",
        items: [
            {
                id: "4",
                name: "Subhan Allah",
                quantity: 1,
                price: 19500,
            },
        ],
    },
    {
        id: "NOO-00710529",
        customer: "Bilal Hassan",
        email: "bilal@example.com",
        phone: "+92 312 9988776",
        date: "Dec 22, 2026",
        total: 21250,
        paymentMethod: "Bank Transfer",
        paymentStatus: "Paid",
        status: "Delivered",
        city: "Lahore",
        address: "Johar Town, Lahore, Pakistan",
        items: [
            {
                id: "5",
                name: "Alhamdulillah",
                quantity: 1,
                price: 21000,
            },
        ],
    },
];

const orderStatuses: OrderStatus[] = [
    "Pending",
    "Confirmed",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
];

const allowedStatusTransitions: Record<OrderStatus, OrderStatus[]> = {
    Pending: ["Confirmed", "Cancelled"],
    Confirmed: ["Processing", "Cancelled"],
    Processing: ["Shipped", "Cancelled"],
    Shipped: ["Delivered"],
    Delivered: [],
    Cancelled: [],
};

const paymentStatuses: PaymentStatus[] = [
    "Pending",
    "Awaiting Verification",
    "Paid",
    "Failed",
    "Refunded",
];

function statusStyle(status: string) {
    const styles: Record<string, string> = {
        Pending: "bg-amber-50 text-amber-700",
        Confirmed: "bg-blue-50 text-blue-700",
        Processing: "bg-purple-50 text-purple-700",
        Shipped: "bg-indigo-50 text-indigo-700",
        Delivered: "bg-green-50 text-green-700",
        Cancelled: "bg-red-50 text-red-700",
        "Awaiting Verification": "bg-amber-50 text-amber-700",
        Paid: "bg-green-50 text-green-700",
        Failed: "bg-red-50 text-red-700",
        Refunded: "bg-gray-100 text-gray-700",
    };

    return styles[status] || "bg-gray-100 text-gray-600";
}

export default function OrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [paymentFilter, setPaymentFilter] = useState("All");
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);


    const [confirmation, setConfirmation] = useState<{
        title: string;
        message: string;
        confirmText: string;
        danger?: boolean;
        onConfirm: () => void;
    } | null>(null);


    useEffect(() => {
        const fetchOrders = async () => {
            try {
                setLoading(true);
                setError("");

                const token =
                    localStorage.getItem("noore_admin_token") ||
                    sessionStorage.getItem("noore_admin_token");

                if (!token) {
                    throw new Error("Admin authentication token not found.");
                }

                const response = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/orders?page=1&limit=10`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                const result: OrdersApiResponse = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error("Failed to fetch orders.");
                }

                setOrders(result.data.items.map(mapApiOrder));
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Something went wrong while fetching orders."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    const filteredOrders = useMemo(() => {
        return orders.filter((order) => {
            const searchMatch =
                order.id.toLowerCase().includes(search.toLowerCase()) ||
                order.customer.toLowerCase().includes(search.toLowerCase()) ||
                order.email.toLowerCase().includes(search.toLowerCase());

            const statusMatch =
                statusFilter === "All" || order.status === statusFilter;

            const paymentMatch =
                paymentFilter === "All" ||
                order.paymentMethod === paymentFilter;

            return searchMatch && statusMatch && paymentMatch;
        });
    }, [orders, search, statusFilter, paymentFilter]);



    const updateOrderStatus = (
        orderId: string,
        status: OrderStatus
    ) => {
        const currentOrder = orders.find(
            (order) => order.id === orderId
        );

        if (!currentOrder) return;

        const allowedStatuses =
            allowedStatusTransitions[currentOrder.status];

        if (!allowedStatuses.includes(status)) {
            window.alert(
                `Cannot change order status from ${currentOrder.status} to ${status}.`
            );
            return;
        }

        if (
            (status === "Processing" || status === "Shipped") &&
            currentOrder.paymentMethod !== "COD" &&
            currentOrder.paymentStatus !== "Paid"
        ) {
            window.alert(
                `Payment must be marked as Paid before ${status.toLowerCase()} this order.`
            );
            return;
        }

        setConfirmation({
            title: "Update Order Status",
            message: `Are you sure you want to change order ${orderId} from ${currentOrder.status} to ${status}?`,
            confirmText: "Confirm Update",
            danger: status === "Cancelled",

            onConfirm: async () => {
                try {
                    const token =
                        localStorage.getItem("noore_admin_token") ||
                        sessionStorage.getItem("noore_admin_token");

                    if (!token) {
                        throw new Error("Admin authentication token not found.");
                    }

                    const response = await fetch(
                        `${process.env.NEXT_PUBLIC_API_URL}/orders/${orderId}/status`,
                        {
                            method: "PATCH",
                            headers: {
                                "Content-Type": "application/json",
                                Authorization: `Bearer ${token}`,
                            },
                            body: JSON.stringify({
                                status: status.toLowerCase(),
                            }),
                        }
                    );

                    const result = await response.json();

                    if (!response.ok || !result.success) {
                        throw new Error(
                            result.message || "Failed to update order status."
                        );
                    }

                    setOrders((prev) =>
                        prev.map((order) =>
                            order.id === orderId
                                ? { ...order, status }
                                : order
                        )
                    );

                    setSelectedOrder((prev) =>
                        prev?.id === orderId
                            ? { ...prev, status }
                            : prev
                    );

                    window.alert("Order status updated successfully.");
                } catch (err) {
                    window.alert(
                        err instanceof Error
                            ? err.message
                            : "Something went wrong while updating order status."
                    );
                }
            },
        });
    };


    const updatePaymentStatus = (
        orderId: string,
        paymentStatus: PaymentStatus
    ) => {
        setOrders((prev) =>
            prev.map((order) =>
                order.id === orderId
                    ? { ...order, paymentStatus }
                    : order
            )
        );

        setSelectedOrder((prev) =>
            prev?.id === orderId
                ? { ...prev, paymentStatus }
                : prev
        );
    };


    const handlePaymentVerification = (
        order: Order,
        approved: boolean
    ) => {
        if (order.paymentStatus !== "Awaiting Verification") {
            return;
        }

        setConfirmation({
            title: approved ? "Approve Payment" : "Reject Payment",
            message: approved
                ? `Are you sure you have verified the bank payment of Rs. ${order.total.toLocaleString("en-PK")} for order ${order.id}?`
                : `Are you sure you want to reject the bank payment for order ${order.id}?`,
            confirmText: approved
                ? "Yes, Approve Payment"
                : "Yes, Reject Payment",
            danger: !approved,

            onConfirm: async () => {
                try {
                    const token =
                        localStorage.getItem("noore_admin_token") ||
                        sessionStorage.getItem("noore_admin_token");

                    if (!token) {
                        throw new Error("Admin authentication token not found.");
                    }

                    const response = await fetch(
                        `${process.env.NEXT_PUBLIC_API_URL}/orders/${order.id}/payment`,
                        {
                            method: "PATCH",
                            headers: {
                                "Content-Type": "application/json",
                                Authorization: `Bearer ${token}`,
                            },
                            body: JSON.stringify({
                                approved,
                                ...(!approved && {
                                    reason: "Payment receipt could not be verified",
                                }),
                            }),
                        }
                    );

                    const result = await response.json();

                    if (!response.ok || !result.success) {
                        throw new Error(
                            result.message || "Payment update failed."
                        );
                    }

                    updatePaymentStatus(
                        order.id,
                        approved ? "Paid" : "Failed"
                    );

                    window.alert(
                        approved
                            ? "Payment verified successfully."
                            : "Payment rejected successfully."
                    );

                } catch (error) {
                    window.alert(
                        error instanceof Error
                            ? error.message
                            : "Something went wrong."
                    );
                }
            },
        });
    };


    const totalRevenue = orders
        .filter((order) => order.paymentStatus === "Paid")
        .reduce((sum, order) => sum + order.total, 0);

    const pendingOrders = orders.filter(
        (order) => order.status === "Pending"
    ).length;

    const bankTransfers = orders.filter(
        (order) => order.paymentStatus === "Awaiting Verification"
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

                <div className="text-xs text-[#777064]">
                    {orders.length} Total Orders
                </div>
            </div>

            {/* SUMMARY CARDS */}
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

                <div className="border border-[#e5dfd3] bg-white p-5">
                    <p className="text-xs uppercase tracking-wider text-[#777064]">
                        Total Orders
                    </p>
                    <h3 className="mt-4 font-serif text-3xl text-[#171713]">
                        {orders.length}
                    </h3>
                    <p className="mt-2 text-xs text-[#777064]">
                        All received orders
                    </p>
                </div>

                <div className="border border-[#e5dfd3] bg-white p-5">
                    <p className="text-xs uppercase tracking-wider text-[#777064]">
                        Paid Revenue
                    </p>
                    <h3 className="mt-4 font-serif text-3xl text-[#171713]">
                        Rs. {totalRevenue.toLocaleString("en-PK")}
                    </h3>
                    <p className="mt-2 text-xs text-[#777064]">
                        Orders marked as paid
                    </p>
                </div>

                <div className="border border-[#e5dfd3] bg-white p-5">
                    <p className="text-xs uppercase tracking-wider text-[#777064]">
                        Pending Orders
                    </p>
                    <h3 className="mt-4 font-serif text-3xl text-[#171713]">
                        {pendingOrders}
                    </h3>
                    <p className="mt-2 text-xs text-[#777064]">
                        Awaiting order processing
                    </p>
                </div>

            </div>

            {/* BANK TRANSFER NOTICE */}
            {bankTransfers > 0 && (
                <div className="flex flex-col gap-3 border border-[#c3a16b]/40 bg-[#eee8dc] p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <CreditCard className="shrink-0 text-[#a17c45]" size={21} />
                        <div>
                            <p className="text-sm font-medium text-[#171713]">
                                Bank transfers awaiting verification
                            </p>
                            <p className="mt-1 text-xs text-[#777064]">
                                {bankTransfers} payment(s) need review.
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={() => {
                            setPaymentFilter("Bank Transfer");

                            document.getElementById("orders-table")?.scrollIntoView({
                                behavior: "smooth",
                                block: "start",
                            });
                        }}
                        className="cursor-pointer text-left text-xs font-medium text-[#a17c45] hover:underline sm:text-right"
                    >
                        View bank transfers →
                    </button>
                </div>
            )}

            {/* ORDERS TABLE */}
            <div id="orders-table" className="scroll-mt-6 border border-[#e5dfd3] bg-white">

                {/* TABLE HEADER */}
                <div className="flex flex-col justify-between gap-5 border-b border-[#e5dfd3] p-5 lg:flex-row lg:items-center">

                    <div>
                        <h2 className="font-serif text-2xl text-[#171713]">
                            All Orders
                        </h2>
                        <p className="mt-1 text-xs text-[#777064]">
                            View and manage customer orders.
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">

                        {/* SEARCH */}
                        <div className="flex items-center border border-[#d9d0bf] px-3">
                            <Search size={16} className="text-[#a17c45]" />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search orders..."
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
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="w-full appearance-none border border-[#d9d0bf] bg-white py-3 pl-9 pr-8 text-xs outline-none"
                            >
                                <option value="All">All Statuses</option>
                                {orderStatuses.map((status) => (
                                    <option key={status} value={status}>
                                        {status}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown
                                size={14}
                                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#777064]"
                            />
                        </div>

                        {/* PAYMENT FILTER */}
                        <select
                            value={paymentFilter}
                            onChange={(e) => setPaymentFilter(e.target.value)}
                            className="border border-[#d9d0bf] bg-white px-3 py-3 text-xs outline-none"
                        >
                            <option value="All">All Payments</option>
                            <option value="COD">Cash on Delivery</option>
                            <option value="Bank Transfer">Bank Transfer</option>
                            <option value="Online">Online Payment</option>
                        </select>

                    </div>
                </div>

                {/* TABLE */}
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[950px] text-left">

                        <thead>
                            <tr className="border-b border-[#e5dfd3] bg-[#faf8f3]">
                                {[
                                    "Order ID",
                                    "Customer",
                                    "Date",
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
                            {filteredOrders.map((order) => (
                                <tr
                                    key={order.id}
                                    className="border-b border-[#eee9df] transition hover:bg-[#faf8f3]"
                                >
                                    <td className="px-5 py-5">
                                        <p className="text-xs font-medium text-[#171713]">
                                            {order.id}
                                        </p>
                                    </td>

                                    <td className="px-5 py-5">
                                        <p className="text-sm text-[#171713]">
                                            {order.customer}
                                        </p>
                                        <p className="mt-1 text-[10px] text-[#999080]">
                                            {order.email}
                                        </p>
                                    </td>

                                    <td className="px-5 py-5 text-xs text-[#777064]">
                                        {order.date}
                                    </td>

                                    <td className="px-5 py-5 text-xs font-medium text-[#171713]">
                                        Rs. {order.total.toLocaleString("en-PK")}
                                    </td>

                                    <td className="px-5 py-5">
                                        <p className="text-xs text-[#171713]">
                                            {order.paymentMethod}
                                        </p>
                                        <span className={`mt-2 inline-block px-2 py-1 text-[9px] ${statusStyle(order.paymentStatus)}`}>
                                            {order.paymentStatus}
                                        </span>
                                    </td>

                                    <td className="px-5 py-5">
                                        <span className={`inline-block px-3 py-2 text-[10px] ${statusStyle(order.status)}`}>
                                            {order.status}
                                        </span>
                                    </td>

                                    <td className="px-5 py-5">
                                        <button
                                            onClick={() => setSelectedOrder(order)}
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

                {/* EMPTY STATE */}
                {filteredOrders.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <Package size={34} strokeWidth={1} className="text-[#c3a16b]" />
                        <h3 className="mt-4 font-serif text-2xl text-[#171713]">
                            No Orders Found
                        </h3>
                        <p className="mt-2 text-xs text-[#777064]">
                            Try changing your search or filters.
                        </p>
                        <button
                            onClick={() => {
                                setSearch("");
                                setStatusFilter("All");
                                setPaymentFilter("All");
                            }}
                            className="mt-5 text-xs text-[#a17c45] underline"
                        >
                            Clear filters
                        </button>
                    </div>
                )}

                <div className="border-t border-[#e5dfd3] px-5 py-4">
                    <p className="text-xs text-[#777064]">
                        Showing {filteredOrders.length} of {orders.length} orders
                    </p>
                </div>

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
                            {selectedOrder.id}
                        </h2>

                        <div className="mt-6 grid gap-4 border-y border-[#d9d0bf] py-5 sm:grid-cols-2">

                            <div className="flex items-start gap-3">
                                <User size={17} className="mt-1 text-[#a17c45]" />
                                <div>
                                    <p className="text-[10px] uppercase tracking-wider text-[#777064]">
                                        Customer
                                    </p>
                                    <p className="mt-2 text-sm text-[#171713]">
                                        {selectedOrder.customer}
                                    </p>
                                    <p className="mt-1 text-xs text-[#777064]">
                                        {selectedOrder.email}
                                    </p>
                                    <p className="mt-1 text-xs text-[#777064]">
                                        {selectedOrder.phone}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <MapPin size={17} className="mt-1 text-[#a17c45]" />
                                <div>
                                    <p className="text-[10px] uppercase tracking-wider text-[#777064]">
                                        Delivery Address
                                    </p>
                                    <p className="mt-2 text-sm text-[#171713]">
                                        {selectedOrder.address}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <CalendarDays size={17} className="mt-1 text-[#a17c45]" />
                                <div>
                                    <p className="text-[10px] uppercase tracking-wider text-[#777064]">
                                        Order Date
                                    </p>
                                    <p className="mt-2 text-sm text-[#171713]">
                                        {selectedOrder.date}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <CreditCard size={17} className="mt-1 text-[#a17c45]" />
                                <div>
                                    <p className="text-[10px] uppercase tracking-wider text-[#777064]">
                                        Payment Method
                                    </p>
                                    <p className="mt-2 text-sm text-[#171713]">
                                        {selectedOrder.paymentMethod}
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
                                {selectedOrder.items.length > 0 ? (
                                    selectedOrder.items.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex items-center justify-between border-b border-[#d9d0bf] pb-3"
                                        >
                                            <div>
                                                <p className="text-sm text-[#171713]">
                                                    {item.name}
                                                </p>
                                                <p className="mt-1 text-xs text-[#777064]">
                                                    Quantity: {item.quantity}
                                                </p>
                                            </div>

                                            <p className="text-sm text-[#171713]">
                                                Rs. {(item.price * item.quantity).toLocaleString("en-PK")}
                                            </p>
                                        </div>
                                    ))
                                ) : (
                                    <p className="border border-[#d9d0bf] bg-white p-4 text-xs text-[#777064]">
                                        No product items are available for this order.
                                    </p>
                                )}
                            </div>

                            <div className="mt-5 flex justify-between">
                                <span className="text-sm text-[#777064]">
                                    Order Total
                                </span>
                                <span className="font-serif text-xl text-[#a17c45]">
                                    Rs. {selectedOrder.total.toLocaleString("en-PK")}
                                </span>
                            </div>
                        </div>

                        {/* BANK TRANSFER VERIFICATION */}
                        {selectedOrder.paymentMethod === "Bank Transfer" && (
                            <div className="mt-7 border border-[#d9d0bf] bg-white p-5">

                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <p className="text-[10px] uppercase tracking-[0.2em] text-[#a17c45]">
                                            Payment Verification
                                        </p>

                                        <h3 className="mt-2 font-serif text-xl text-[#171713]">
                                            Bank Transfer
                                        </h3>
                                    </div>

                                    <span
                                        className={`px-3 py-2 text-[10px] ${statusStyle(
                                            selectedOrder.paymentStatus
                                        )}`}
                                    >
                                        {selectedOrder.paymentStatus}
                                    </span>

                                    {selectedOrder.receiptUrl ? (
                                        <div className="mt-5 border border-[#e5dfd3] bg-[#faf8f3] p-4">
                                            <p className="text-xs font-medium text-[#171713]">
                                                Payment receipt uploaded
                                            </p>

                                            <p className="mt-2 text-xs text-[#777064]">
                                                Customer has submitted payment proof.
                                            </p>

                                            <a
                                                href={selectedOrder.receiptUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="mt-4 inline-block bg-[#171713] px-5 py-3 text-[10px] uppercase tracking-wider text-white transition hover:bg-[#a17c45]"
                                            >
                                                View Payment Receipt ↗
                                            </a>
                                        </div>
                                    ) : (
                                        <div className="mt-5 border border-[#e5dfd3] bg-[#faf8f3] p-4">
                                            <p className="text-xs font-medium text-[#171713]">
                                                No payment receipt uploaded
                                            </p>

                                            <p className="mt-2 text-xs leading-5 text-[#777064]">
                                                Customer has not submitted payment proof yet.
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {selectedOrder.paymentStatus === "Awaiting Verification" ? (
                                    <>
                                        <div className="mt-5 border border-[#e5dfd3] bg-[#faf8f3] p-4">
                                            <p className="text-xs font-medium text-[#171713]">
                                                Payment proof not available
                                            </p>

                                            <p className="mt-2 text-xs leading-5 text-[#777064]">
                                                No receipt image or transaction reference is
                                                currently attached to this demo order.
                                                Verify the payment externally before approving.
                                            </p>
                                        </div>

                                        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handlePaymentVerification(selectedOrder, true)
                                                }
                                                className="flex-1 bg-[#171713] px-4 py-3 text-[10px] uppercase tracking-wider text-white transition hover:bg-green-700"
                                            >
                                                Approve Payment
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handlePaymentVerification(selectedOrder, false)
                                                }
                                                className="flex-1 border border-red-300 px-4 py-3 text-[10px] uppercase tracking-wider text-red-600 transition hover:bg-red-50"
                                            >
                                                Reject Payment
                                            </button>
                                        </div>
                                    </>
                                ) : (
                                    <p className="mt-4 text-xs text-[#777064]">
                                        This payment has already been marked as{" "}
                                        <strong>{selectedOrder.paymentStatus}</strong>.
                                    </p>
                                )}

                            </div>
                        )}

                        {/* UPDATE ORDER STATUS */}
                        <div className="mt-7 grid gap-5 border-t border-[#d9d0bf] pt-6 sm:grid-cols-2">

                            <div>
                                <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                                    Order Status
                                </label>

                                <select
                                    value={selectedOrder.status}
                                    onChange={(e) =>
                                        updateOrderStatus(
                                            selectedOrder.id,
                                            e.target.value as OrderStatus
                                        )
                                    }
                                    disabled={
                                        allowedStatusTransitions[selectedOrder.status].length === 0
                                    }
                                    className="w-full border border-[#d9d0bf] bg-white p-3 text-xs outline-none focus:border-[#a17c45] disabled:cursor-not-allowed disabled:bg-[#eee9df]"
                                >
                                    <option value={selectedOrder.status}>
                                        {selectedOrder.status}
                                    </option>

                                    {allowedStatusTransitions[selectedOrder.status].map((status) => (
                                        <option key={status} value={status}>
                                            {status}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                                    Payment Status
                                </label>

                                <select
                                    value={selectedOrder.paymentStatus}
                                    onChange={(e) =>
                                        updatePaymentStatus(
                                            selectedOrder.id,
                                            e.target.value as PaymentStatus
                                        )
                                    }
                                    className="w-full border border-[#d9d0bf] bg-white p-3 text-xs outline-none focus:border-[#a17c45]"
                                >
                                    {paymentStatuses.map((status) => (
                                        <option key={status} value={status}>
                                            {status}
                                        </option>
                                    ))}
                                </select>
                            </div>

                        </div>

                        <p className="mt-4 text-[10px] leading-5 text-[#999080]">
                            Changes currently update local demo data only.
                            They are not saved to a backend or database.
                        </p>

                        <button
                            onClick={() => setSelectedOrder(null)}
                            className="mt-6 flex w-full items-center justify-center gap-2 bg-[#171713] px-5 py-4 text-[10px] uppercase tracking-[0.2em] text-white transition hover:bg-[#c3a16b] hover:text-[#171713]"
                        >
                            Close Details
                            <ArrowUpRight size={15} />
                        </button>

                    </div>
                </div>
            )}

            {confirmation && (
                <div
                    className="fixed inset-0 z-[200] flex items-center justify-center bg-[#171713]/70 px-4 backdrop-blur-sm"
                    onClick={() => setConfirmation(null)}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-md animate-in fade-in zoom-in-95 duration-200 border border-[#c3a16b]/40 bg-[#f5f1e8] p-7 shadow-2xl sm:p-9"
                    >
                        {/* ICON */}
                        <div className={`flex h-14 w-14 items-center justify-center border ${confirmation.danger
                            ? "border-red-200 bg-red-50 text-red-600"
                            : "border-[#c3a16b]/40 bg-[#eee8dc] text-[#a17c45]"
                            }`}>
                            {confirmation.danger ? (
                                <X size={25} />
                            ) : (
                                <CreditCard size={25} />
                            )}
                        </div>

                        {/* HEADING */}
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

                        {/* ACTION BUTTONS */}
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
                                className={`flex-1 px-4 py-4 text-[10px] uppercase tracking-[0.12em] text-white transition ${confirmation.danger
                                    ? "bg-red-700 hover:bg-red-800"
                                    : "bg-[#171713] hover:bg-[#a17c45]"
                                    }`}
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
