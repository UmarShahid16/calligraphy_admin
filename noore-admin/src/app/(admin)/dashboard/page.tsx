
"use client";

import { useState } from "react";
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

const monthlyRevenue = [
    { month: "Jan", revenue: 42000, orders: 18 },
    { month: "Feb", revenue: 55000, orders: 23 },
    { month: "Mar", revenue: 48000, orders: 20 },
    { month: "Apr", revenue: 72000, orders: 29 },
    { month: "May", revenue: 65000, orders: 26 },
    { month: "Jun", revenue: 85000, orders: 35 },
    { month: "Jul", revenue: 78000, orders: 31 },
    { month: "Aug", revenue: 95000, orders: 39 },
    { month: "Sep", revenue: 88000, orders: 36 },
    { month: "Oct", revenue: 110000, orders: 45 },
    { month: "Nov", revenue: 102000, orders: 42 },
    { month: "Dec", revenue: 125000, orders: 51 },
];

const recentOrders = [
    {
        id: "NOO-00710525",
        customer: "Ahmed Khan",
        date: "Dec 26, 2026",
        amount: 18750,
        status: "Pending",
    },
    {
        id: "NOO-00710526",
        customer: "Sara Ahmed",
        date: "Dec 25, 2026",
        amount: 24750,
        status: "Confirmed",
    },
    {
        id: "NOO-00710527",
        customer: "Usman Ali",
        date: "Dec 24, 2026",
        amount: 16750,
        status: "Processing",
    },
    {
        id: "NOO-00710528",
        customer: "Fatima Noor",
        date: "Dec 23, 2026",
        amount: 19750,
        status: "Shipped",
    },
    {
        id: "NOO-00710529",
        customer: "Bilal Hassan",
        date: "Dec 22, 2026",
        amount: 21250,
        status: "Delivered",
    },
];

const topProducts = [
    { name: "The Divine Names", category: "Asma ul Husna", sold: 42, revenue: 777000 },
    { name: "Ayatul Kursi", category: "Quranic Verses", sold: 35, revenue: 857500 },
    { name: "Bismillah", category: "Bismillah", sold: 28, revenue: 462000 },
    { name: "Subhan Allah", category: "Asma ul Husna", sold: 21, revenue: 409500 },
];

const formatCurrency = (amount: number) =>
    `Rs. ${amount.toLocaleString("en-PK")}`;

function statusStyle(status: string) {
    const styles: Record<string, string> = {
        Pending: "bg-amber-50 text-amber-700",
        Confirmed: "bg-blue-50 text-blue-700",
        Processing: "bg-purple-50 text-purple-700",
        Shipped: "bg-indigo-50 text-indigo-700",
        Delivered: "bg-green-50 text-green-700",
    };

    return styles[status] || "bg-gray-100 text-gray-600";
}

export default function DashboardPage() {
    const [period, setPeriod] = useState("12");

    const selectedData =
        period === "6"
            ? monthlyRevenue.slice(-6)
            : period === "3"
                ? monthlyRevenue.slice(-3)
                : monthlyRevenue;

    const maxRevenue = Math.max(...selectedData.map((item) => item.revenue));

    const stats = [
        {
            title: "Total Revenue",
            value: "Rs. 125,000",
            change: "+12.8%",
            positive: true,
            icon: Wallet,
            note: "Compared to last month",
        },
        {
            title: "Total Orders",
            value: "128",
            change: "+8.2%",
            positive: true,
            icon: ShoppingBag,
            note: "Compared to last month",
        },
        {
            title: "Total Customers",
            value: "86",
            change: "+5.4%",
            positive: true,
            icon: Users,
            note: "Compared to last month",
        },
        {
            title: "Total Products",
            value: "24",
            change: "3 low stock",
            positive: false,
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
                    December 2026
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
                                {recentOrders.map((order) => (
                                    <tr
                                        key={order.id}
                                        className="border-b border-[#eee9df]"
                                    >
                                        <td className="px-5 py-4 text-xs font-medium text-[#171713]">
                                            {order.id}
                                        </td>

                                        <td className="px-5 py-4 text-xs text-[#777064]">
                                            {order.customer}
                                        </td>

                                        <td className="px-5 py-4 text-xs text-[#171713]">
                                            {formatCurrency(order.amount)}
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
                        {topProducts.map((product, index) => (
                            <div key={product.name} className="p-5">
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
                                                {product.category}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="text-right">
                                        <p className="text-xs font-medium text-[#171713]">
                                            {product.sold} sold
                                        </p>
                                        <p className="mt-1 text-[10px] text-[#a17c45]">
                                            {formatCurrency(product.revenue)}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-4 h-1.5 bg-[#eee9df]">
                                    <div
                                        className="h-full bg-[#c3a16b]"
                                        style={{
                                            width: `${(product.sold / topProducts[0].sold) * 100}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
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
