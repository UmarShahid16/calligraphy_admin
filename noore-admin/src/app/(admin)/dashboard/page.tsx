"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
    Wallet,
    ShoppingBag,
    Users,
    Package,
    AlertCircle,
    Clock,
    CalendarDays,
    Loader2,
    RefreshCw,
} from "lucide-react";
import { ApiClientError, apiRequest } from "@/lib/api";

type OrderStatus =
    | "pending"
    | "confirmed"
    | "shipped"
    | "delivered"
    | "cancelled";

interface DashboardData {
    summary: {
        totalRevenue: number;
        totalOrders: number;
        pendingOrders: number;
        activeOrders: number;
        deliveredOrders: number;
        cancelledOrders: number;
        totalCustomers: number;
        guestOrders: number;
        totalProducts: number;
        activeProducts: number;
        lowStockProducts: number;
    };
    monthlyRevenue: {
        key: string;
        month: string;
        year: number;
        revenue: number;
        orders: number;
    }[];
    recentOrders: {
        id: string;
        customerName: string;
        customerEmail: string | null;
        total: number;
        status: OrderStatus;
        userId: string | null;
        createdAt: string;
    }[];
    topProducts: {
        productId: string;
        name: string;
        categoryName: string | null;
        sold: number;
        revenue: number;
    }[];
    lowStockList: {
        id: string;
        name: string;
        stock: number;
    }[];
}

const STATUS_LABELS: Record<OrderStatus, string> = {
    pending: "Pending",
    confirmed: "Confirmed",
    shipped: "Shipped",
    delivered: "Delivered",
    cancelled: "Cancelled",
};

const formatCurrency = (amount: number) =>
    `Rs. ${amount.toLocaleString("en-PK")}`;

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

function formatMonthYear() {
    return new Date().toLocaleDateString("en-PK", {
        month: "long",
        year: "numeric",
    });
}

function formatShortDate(iso: string) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString("en-PK", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

export default function DashboardPage() {
    const [period, setPeriod] = useState<"3" | "6" | "12">("12");
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let active = true;

        const loadDashboard = async () => {
            setLoading(true);
            setLoadError("");
            try {
                const res = await apiRequest<DashboardData>(
                    `/admin/dashboard?months=${period}`
                );
                if (!active) return;
                setData(res);
            } catch (err) {
                if (!active) return;
                setLoadError(
                    err instanceof ApiClientError
                        ? err.message
                        : "Failed to load dashboard data."
                );
            } finally {
                if (active) setLoading(false);
            }
        };

        void loadDashboard();

        return () => {
            active = false;
        };
    }, [period, reloadKey]);

    const refresh = useCallback(() => {
        setReloadKey((prev) => prev + 1);
    }, []);

    const selectedData = data?.monthlyRevenue ?? [];
    const maxRevenue = Math.max(
        1,
        ...selectedData.map((item) => item.revenue)
    );
    const topMaxSold = Math.max(1, data?.topProducts[0]?.sold ?? 1);

    const summary = data?.summary;

    const stats = [
        {
            title: "Total Revenue",
            value: summary ? formatCurrency(summary.totalRevenue) : "—",
            note: summary
                ? `${summary.deliveredOrders} delivered orders`
                : "Excludes cancelled orders",
            icon: Wallet,
        },
        {
            title: "Total Orders",
            value: summary ? String(summary.totalOrders) : "—",
            note: summary
                ? `${summary.pendingOrders} pending • ${summary.cancelledOrders} cancelled`
                : "All store orders",
            icon: ShoppingBag,
        },
        {
            title: "Registered Customers",
            value: summary ? String(summary.totalCustomers) : "—",
            note: summary
                ? `${summary.guestOrders} guest orders`
                : "Customer accounts",
            icon: Users,
        },
        {
            title: "Total Products",
            value: summary ? String(summary.totalProducts) : "—",
            note: summary
                ? `${summary.activeProducts} active • ${summary.lowStockProducts} low stock`
                : "Inventory overview",
            icon: Package,
            highlight: Boolean(summary && summary.lowStockProducts > 0),
        },
    ];

    return (
        <div className="space-y-8">
            {/* HEADER */}
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                    <p className="text-[10px] uppercase tracking-[0.3em] text-[#a17c45]">
                        Overview
                    </p>

                    <h1 className="mt-3 font-serif text-4xl text-[#171713]">
                        Dashboard
                    </h1>

                    <p className="mt-3 text-sm text-[#777064]">
                        Welcome back. Here&apos;s what&apos;s happening with NOORÉ.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <button
                        type="button"
                        onClick={refresh}
                        disabled={loading}
                        className="flex items-center gap-2 border border-[#d9d0bf] bg-white px-4 py-3 text-[10px] uppercase tracking-[0.2em] text-[#777064] transition hover:border-[#a17c45] hover:text-[#171713] disabled:opacity-60"
                    >
                        <RefreshCw
                            size={14}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>

                    <div className="flex items-center gap-2 border border-[#e5dfd3] bg-white px-4 py-3 text-xs text-[#777064]">
                        <CalendarDays size={15} className="text-[#a17c45]" />
                        {formatMonthYear()}
                    </div>
                </div>
            </div>

            {loadError ? (
                <div className="border border-red-200 bg-white py-20 text-center">
                    <AlertCircle
                        size={34}
                        className="mx-auto text-red-500"
                    />
                    <h3 className="mt-4 font-serif text-2xl text-[#171713]">
                        Could Not Load Dashboard
                    </h3>
                    <p className="mt-2 text-xs text-[#777064]">{loadError}</p>
                    <button
                        type="button"
                        onClick={refresh}
                        className="mt-5 border border-[#171713] px-5 py-3 text-[10px] uppercase tracking-[0.2em] text-[#171713] transition hover:bg-[#171713] hover:text-white"
                    >
                        Try Again
                    </button>
                </div>
            ) : loading && !data ? (
                <div className="flex flex-col items-center justify-center border border-[#e5dfd3] bg-white py-28 text-[#777064]">
                    <Loader2
                        size={28}
                        className="animate-spin text-[#a17c45]"
                    />
                    <p className="mt-4 text-xs uppercase tracking-[0.2em]">
                        Loading dashboard...
                    </p>
                </div>
            ) : (
                <>
                    {/* STATISTICS */}
                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                        {stats.map((stat) => {
                            const Icon = stat.icon;

                            return (
                                <div
                                    key={stat.title}
                                    className="border border-[#e5dfd3] bg-white p-5"
                                >
                                    <div className="flex items-center justify-between">
                                        <p className="text-[10px] uppercase tracking-wider text-[#777064]">
                                            {stat.title}
                                        </p>

                                        <div className="flex h-10 w-10 items-center justify-center bg-[#f5f1e8]">
                                            <Icon
                                                size={18}
                                                className="text-[#a17c45]"
                                            />
                                        </div>
                                    </div>

                                    <h3 className="mt-5 font-serif text-2xl text-[#171713]">
                                        {stat.value}
                                    </h3>

                                    <p
                                        className={`mt-3 text-[10px] ${
                                            stat.highlight
                                                ? "text-amber-700"
                                                : "text-[#999080]"
                                        }`}
                                    >
                                        {stat.note}
                                    </p>
                                </div>
                            );
                        })}
                    </div>

                    {/* REVENUE CHART */}
                    <div className="border border-[#e5dfd3] bg-white p-5 sm:p-7">
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="font-serif text-2xl text-[#171713]">
                                    Revenue Overview
                                </h2>
                                <p className="mt-2 text-xs text-[#777064]">
                                    Monthly revenue performance (excluding
                                    cancelled orders).
                                </p>
                            </div>

                            <select
                                value={period}
                                onChange={(e) =>
                                    setPeriod(e.target.value as "3" | "6" | "12")
                                }
                                className="border border-[#d9d0bf] bg-white px-4 py-3 text-xs outline-none"
                            >
                                <option value="12">Last 12 Months</option>
                                <option value="6">Last 6 Months</option>
                                <option value="3">Last 3 Months</option>
                            </select>
                        </div>

                        <div className="mt-8 flex items-end gap-2 sm:gap-4">
                            {selectedData.map((item) => {
                                const height =
                                    item.revenue > 0
                                        ? Math.max(
                                              8,
                                              (item.revenue / maxRevenue) * 190
                                          )
                                        : 4;

                                return (
                                    <div
                                        key={item.key}
                                        className="group flex min-w-0 flex-1 flex-col items-center gap-3"
                                    >
                                        <div className="relative flex h-[200px] w-full items-end justify-center">
                                            <div
                                                className={`relative w-full max-w-12 transition-all duration-300 ${
                                                    item.revenue > 0
                                                        ? "bg-[#c3a16b] group-hover:bg-[#171713]"
                                                        : "bg-[#eee9df]"
                                                }`}
                                                style={{
                                                    height: `${height}px`,
                                                }}
                                                title={`${item.month} ${item.year}: ${formatCurrency(item.revenue)} (${item.orders} orders)`}
                                            >
                                                {item.revenue > 0 && (
                                                    <div className="absolute -top-7 left-1/2 hidden -translate-x-1/2 whitespace-nowrap text-[9px] text-[#777064] group-hover:block">
                                                        {item.revenue >= 1000
                                                            ? `${Math.round(item.revenue / 1000)}K`
                                                            : item.revenue}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <span className="text-[9px] text-[#777064] sm:text-[10px]">
                                            {item.month}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="mt-6 flex items-center justify-between border-t border-[#eee9df] pt-5">
                            <div className="flex items-center gap-2">
                                <div className="h-2 w-2 bg-[#c3a16b]" />
                                <span className="text-[10px] text-[#777064]">
                                    Revenue (PKR)
                                </span>
                            </div>
                            {loading && (
                                <span className="text-[10px] text-[#a17c45]">
                                    Updating...
                                </span>
                            )}
                        </div>
                    </div>

                    {/* LOWER SECTION */}
                    <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
                        {/* RECENT ORDERS */}
                        <div className="border border-[#e5dfd3] bg-white">
                            <div className="flex items-center justify-between border-b border-[#e5dfd3] p-5">
                                <div>
                                    <h2 className="font-serif text-2xl text-[#171713]">
                                        Recent Orders
                                    </h2>
                                    <p className="mt-1 text-xs text-[#777064]">
                                        Latest customer purchases.
                                    </p>
                                </div>

                                <Link
                                    href="/orders"
                                    className="text-[10px] text-[#a17c45] hover:underline"
                                >
                                    View All →
                                </Link>
                            </div>

                            {data && data.recentOrders.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[550px] text-left">
                                        <thead>
                                            <tr className="border-b border-[#eee9df] bg-[#faf8f3]">
                                                <th className="px-5 py-4 text-[9px] uppercase tracking-wider text-[#777064]">
                                                    Order
                                                </th>
                                                <th className="px-5 py-4 text-[9px] uppercase tracking-wider text-[#777064]">
                                                    Customer
                                                </th>
                                                <th className="px-5 py-4 text-[9px] uppercase tracking-wider text-[#777064]">
                                                    Date
                                                </th>
                                                <th className="px-5 py-4 text-[9px] uppercase tracking-wider text-[#777064]">
                                                    Amount
                                                </th>
                                                <th className="px-5 py-4 text-[9px] uppercase tracking-wider text-[#777064]">
                                                    Status
                                                </th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {data.recentOrders.map((order) => (
                                                <tr
                                                    key={order.id}
                                                    className="border-b border-[#eee9df]"
                                                >
                                                    <td className="px-5 py-4 font-mono text-xs font-medium text-[#171713]">
                                                        #{order.id.slice(0, 8)}
                                                    </td>

                                                    <td className="px-5 py-4 text-xs text-[#777064]">
                                                        {order.customerName}
                                                    </td>

                                                    <td className="px-5 py-4 text-xs text-[#999080]">
                                                        {formatShortDate(
                                                            order.createdAt
                                                        )}
                                                    </td>

                                                    <td className="px-5 py-4 text-xs text-[#171713]">
                                                        {formatCurrency(
                                                            order.total
                                                        )}
                                                    </td>

                                                    <td className="px-5 py-4">
                                                        <span
                                                            className={`inline-block px-2 py-1 text-[9px] ${statusStyle(order.status)}`}
                                                        >
                                                            {
                                                                STATUS_LABELS[
                                                                    order.status
                                                                ]
                                                            }
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="py-16 text-center text-xs text-[#777064]">
                                    No orders yet.
                                </div>
                            )}
                        </div>

                        {/* TOP PRODUCTS */}
                        <div className="border border-[#e5dfd3] bg-white">
                            <div className="border-b border-[#e5dfd3] p-5">
                                <h2 className="font-serif text-2xl text-[#171713]">
                                    Top Products
                                </h2>
                                <p className="mt-1 text-xs text-[#777064]">
                                    Best performing items (excluding cancelled
                                    orders).
                                </p>
                            </div>

                            {data && data.topProducts.length > 0 ? (
                                <div className="divide-y divide-[#eee9df]">
                                    {data.topProducts.map((product, index) => (
                                        <div
                                            key={product.productId}
                                            className="p-5"
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="flex items-start gap-3">
                                                    <span className="font-serif text-xl text-[#c3a16b]">
                                                        0{index + 1}
                                                    </span>

                                                    <div>
                                                        <p className="text-sm text-[#171713]">
                                                            {product.name}
                                                        </p>
                                                        <p className="mt-1 text-[10px] text-[#999080]">
                                                            {product.categoryName ??
                                                                "Uncategorized"}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="text-right">
                                                    <p className="text-xs font-medium text-[#171713]">
                                                        {product.sold} sold
                                                    </p>
                                                    <p className="mt-1 text-[10px] text-[#a17c45]">
                                                        {formatCurrency(
                                                            product.revenue
                                                        )}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="mt-4 h-1.5 bg-[#eee9df]">
                                                <div
                                                    className="h-full bg-[#c3a16b]"
                                                    style={{
                                                        width: `${(product.sold / topMaxSold) * 100}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="py-16 text-center text-xs text-[#777064]">
                                    No sales data yet.
                                </div>
                            )}
                        </div>
                    </div>

                    {/* QUICK ALERTS */}
                    <div className="grid gap-5 md:grid-cols-2">
                        <div className="flex items-start gap-4 border border-[#e5dfd3] bg-white p-5">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#f5f1e8]">
                                <AlertCircle
                                    size={19}
                                    className="text-[#a17c45]"
                                />
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="text-sm text-[#171713]">
                                    Low Stock Alert
                                </p>
                                <p className="mt-2 text-xs leading-6 text-[#777064]">
                                    {summary && summary.lowStockProducts > 0
                                        ? `${summary.lowStockProducts} active product(s) have 5 or fewer units left.`
                                        : "All active products are well stocked."}
                                </p>
                                {data && data.lowStockList.length > 0 && (
                                    <ul className="mt-3 space-y-1 text-xs text-[#777064]">
                                        {data.lowStockList.map((item) => (
                                            <li
                                                key={item.id}
                                                className="flex justify-between gap-2"
                                            >
                                                <span className="truncate">
                                                    {item.name}
                                                </span>
                                                <span className="shrink-0 font-medium text-amber-700">
                                                    {item.stock} left
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                                <Link
                                    href="/products"
                                    className="mt-3 inline-block text-[10px] text-[#a17c45] hover:underline"
                                >
                                    Manage Products →
                                </Link>
                            </div>
                        </div>

                        <div className="flex items-start gap-4 border border-[#e5dfd3] bg-white p-5">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#f5f1e8]">
                                <Clock size={19} className="text-[#a17c45]" />
                            </div>

                            <div>
                                <p className="text-sm text-[#171713]">
                                    Order Fulfilment
                                </p>
                                <p className="mt-2 text-xs leading-6 text-[#777064]">
                                    {summary
                                        ? `${summary.pendingOrders} pending order(s) awaiting confirmation and ${summary.activeOrders} active order(s) in progress.`
                                        : "Keep track of orders that need fulfilment."}
                                </p>
                                <Link
                                    href="/orders"
                                    className="mt-3 inline-block text-[10px] text-[#a17c45] hover:underline"
                                >
                                    Manage Orders →
                                </Link>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
