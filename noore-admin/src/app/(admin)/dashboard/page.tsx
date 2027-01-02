
"use client";

import { useEffect, useState } from "react";
import {
    Wallet,
    ShoppingBag,
    Users,
    Package,
    TrendingUp,
    ArrowUpRight,
    ArrowDownRight,
    Clock,
    CreditCard,
    AlertCircle,
    CalendarDays,
} from "lucide-react";

interface DashboardData {
    summary: {
        totalRevenue: number;
        totalOrders: number;
        pendingOrders: number;
        activeOrders: number;
        processingOrders: number;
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
        customerEmail: string;
        total: number;
        status: string;
        userId: string | null;
        createdAt: string;
    }[];
    topProducts: unknown[];
    lowStockList: unknown[];
}

const formatCurrency = (amount: number) =>
    `Rs. ${amount.toLocaleString("en-PK")}`;

function statusStyle(status: string) {
    const styles: Record<string, string> = {
        pending: "bg-amber-50 text-amber-700",
        confirmed: "bg-blue-50 text-blue-700",
        processing: "bg-purple-50 text-purple-700",
        shipped: "bg-indigo-50 text-indigo-700",
        delivered: "bg-green-50 text-green-700",
        cancelled: "bg-red-50 text-red-700",
    };

    return styles[status.toLowerCase()] || "bg-gray-100 text-gray-600";
}

export default function DashboardPage() {
    const [period, setPeriod] = useState("12");
    const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                setLoading(true);
                setError("");

                const token =
                    localStorage.getItem("noore_admin_token") ||
                    sessionStorage.getItem("noore_admin_token");

                if (!token) {
                    throw new Error("Authentication token not found. Please login again.");
                }

                const response = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/admin/dashboard?months=${period}`,
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(result.message || "Failed to load dashboard data.");
                }

                setDashboardData(result.data);
            } catch (err) {
                setError(
                    err instanceof Error ? err.message : "Something went wrong."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, [period]);

    if (loading) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <p className="text-xs tracking-widest text-[#a17c45]">
                    LOADING DASHBOARD...
                </p>
            </div>
        );
    }

    if (error || !dashboardData) {
        return (
            <div className="border border-[#e5dfd3] bg-white p-8">
                <p className="text-sm text-red-600">
                    {error || "Dashboard data could not be loaded."}
                </p>
                <button
                    onClick={() => setPeriod((current) => current)}
                    className="mt-4 text-xs text-[#a17c45] underline"
                >
                    Retry
                </button>
            </div>
        );
    }

    const { summary } = dashboardData;

    const selectedData = dashboardData.monthlyRevenue;

    const maxRevenue = Math.max(
        ...selectedData.map((item) => item.revenue),
        1
    );

    const stats = [
        {
            title: "Total Revenue",
            value: formatCurrency(summary.totalRevenue),
            change: `${summary.pendingOrders} pending orders`,
            positive: true,
            icon: Wallet,
            note: "Revenue overview",
        },
        {
            title: "Total Orders",
            value: summary.totalOrders.toString(),
            change: `${summary.activeOrders} active orders`,
            positive: true,
            icon: ShoppingBag,
            note: "Order overview",
        },
        {
            title: "Total Customers",
            value: summary.totalCustomers.toString(),
            change: `${summary.guestOrders} guest orders`,
            positive: true,
            icon: Users,
            note: "Customer overview",
        },
        {
            title: "Total Products",
            value: summary.totalProducts.toString(),
            change: `${summary.lowStockProducts} low stock`,
            positive: summary.lowStockProducts === 0,
            icon: Package,
            note: "Inventory overview",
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

                <div className="flex items-center gap-2 border border-[#e5dfd3] bg-white px-4 py-3 text-xs text-[#777064]">
                    <CalendarDays size={15} className="text-[#a17c45]" />
                    {new Date().toLocaleDateString("en-US", {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                    })}
                </div>
            </div>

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
                                    <Icon size={18} className="text-[#a17c45]" />
                                </div>
                            </div>

                            <h3 className="mt-5 font-serif text-2xl text-[#171713]">
                                {stat.value}
                            </h3>

                            <div className="mt-3 flex items-center gap-2">
                                {stat.positive ? (
                                    <ArrowUpRight size={14} className="text-green-600" />
                                ) : (
                                    <AlertCircle size={14} className="text-amber-600" />
                                )}

                                <span className={`text-[10px] ${stat.positive ? "text-green-700" : "text-amber-700"}`}>
                                    {stat.change}
                                </span>

                                <span className="text-[10px] text-[#999080]">
                                    {stat.note}
                                </span>
                            </div>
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
                            Monthly revenue performance.
                        </p>
                    </div>

                    <select
                        value={period}
                        onChange={(e) => setPeriod(e.target.value)}
                        className="border border-[#d9d0bf] bg-white px-4 py-3 text-xs outline-none"
                    >
                        <option value="12">Last 12 Months</option>
                        <option value="6">Last 6 Months</option>
                        <option value="3">Last 3 Months</option>
                    </select>
                </div>

                <div className="mt-8 flex items-end gap-2 sm:gap-4">
                    {selectedData.map((item) => {
                        const height = Math.max(
                            8,
                            (item.revenue / maxRevenue) * 190
                        );

                        return (
                            <div
                                key={item.month}
                                className="group flex min-w-0 flex-1 flex-col items-center gap-3"
                            >
                                <div className="relative flex h-[200px] w-full items-end justify-center">
                                    <div
                                        className="relative w-full max-w-12 bg-[#c3a16b] transition-all duration-300 group-hover:bg-[#171713]"
                                        style={{ height: `${height}px` }}
                                        title={`${item.month}: ${formatCurrency(item.revenue)}`}
                                    >
                                        <div className="absolute -top-7 left-1/2 hidden -translate-x-1/2 whitespace-nowrap text-[9px] text-[#777064] group-hover:block">
                                            {Math.round(item.revenue / 1000)}K
                                        </div>
                                    </div>
                                </div>

                                <span className="text-[9px] text-[#777064] sm:text-[10px]">
                                    {item.month}
                                </span>
                            </div>
                        );
                    })}
                </div>

                <div className="mt-6 flex items-center gap-2 border-t border-[#eee9df] pt-5">
                    <div className="h-2 w-2 bg-[#c3a16b]" />
                    <span className="text-[10px] text-[#777064]">
                        Revenue (PKR)
                    </span>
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

                        <a
                            href="/orders"
                            className="text-[10px] text-[#a17c45] hover:underline"
                        >
                            View All →
                        </a>
                    </div>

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
                                        Amount
                                    </th>
                                    <th className="px-5 py-4 text-[9px] uppercase tracking-wider text-[#777064]">
                                        Status
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {dashboardData.recentOrders.map((order) => (
                                    <tr
                                        key={order.id}
                                        className="border-b border-[#eee9df]"
                                    >
                                        <td className="px-5 py-4 text-xs font-medium text-[#171713]">
                                            {order.id}
                                        </td>

                                        <td className="px-5 py-4 text-xs text-[#777064]">
                                            {order.customerName}
                                        </td>

                                        <td className="px-5 py-4 text-xs text-[#777064]">
                                            {new Date(order.createdAt).toLocaleDateString("en-PK", {
                                                day: "numeric",
                                                month: "short",
                                                year: "numeric",
                                            })}
                                        </td>

                                        <td className="px-5 py-4 text-xs text-[#171713]">
                                            {formatCurrency(order.total)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className={`inline-block px-2 py-1 text-[9px] ${statusStyle(order.status)}`}>
                                                {order.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* TOP PRODUCTS */}
                <div className="border border-[#e5dfd3] bg-white">

                    <div className="border-b border-[#e5dfd3] p-5">
                        <h2 className="font-serif text-2xl text-[#171713]">
                            Top Products
                        </h2>
                        <p className="mt-1 text-xs text-[#777064]">
                            Best performing artwork.
                        </p>
                    </div>

                    <div className="divide-y divide-[#eee9df]">
                        {dashboardData.topProducts.length === 0 ? (
                            <div className="p-8 text-center">
                                <p className="text-sm text-[#777064]">
                                    No product sales data available yet.
                                </p>
                            </div>
                        ) : (
                            <div className="p-5">
                                <p className="text-xs text-[#777064]">
                                    Product sales data is available.
                                </p>
                            </div>
                        )}
                    </div>
                </div>

            </div>

            {/* QUICK ALERTS */}
            <div className="grid gap-5 md:grid-cols-2">

                <div className="flex items-start gap-4 border border-[#e5dfd3] bg-white p-5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#f5f1e8]">
                        <CreditCard size={19} className="text-[#a17c45]" />
                    </div>

                    <div>
                        <p className="text-sm text-[#171713]">
                            Payment Verification
                        </p>
                        <p className="mt-2 text-xs leading-6 text-[#777064]">
                            Bank transfer payments are awaiting verification.
                        </p>
                        <a
                            href="/orders"
                            className="mt-3 inline-block text-[10px] text-[#a17c45] hover:underline"
                        >
                            Review Orders →
                        </a>
                    </div>
                </div>

                <div className="flex items-start gap-4 border border-[#e5dfd3] bg-white p-5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#f5f1e8]">
                        <Clock size={19} className="text-[#a17c45]" />
                    </div>

                    <div>
                        <p className="text-sm text-[#171713]">
                            Order Processing
                        </p>
                        <p className="mt-2 text-xs leading-6 text-[#777064]">
                            Keep track of orders that need fulfilment.
                        </p>
                        <a
                            href="/orders"
                            className="mt-3 inline-block text-[10px] text-[#a17c45] hover:underline"
                        >
                            Manage Orders →
                        </a>
                    </div>
                </div>

            </div>

        </div>
    );
}
