
"use client";

import { useEffect, useMemo, useState } from "react";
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
} from "lucide-react";

type CustomerStatus = "Active" | "Inactive";

interface CustomerOrder {
    id: string;
    date: string;
    total: number;
    status: "Pending" | "Confirmed" | "Processing" | "Shipped" | "Delivered" | "Cancelled";
}

interface Customer {
    id: string;
    name: string;
    email: string;
    phone: string;
    city: string;
    address: string;
    joined: string;
    status: CustomerStatus;
    ordersCount: number;
    totalSpent: number;
    orders: CustomerOrder[];
}

interface ApiCustomer {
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

interface CustomersApiResponse {
    success: boolean;
    data: {
        items: ApiCustomer[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
        summary: {
            totalCustomers: number;
            totalOrders: number;
            totalSpent: number;
            guestOrders: number;
        };
    };
}

interface CustomerDetailsApiResponse {
    success: boolean;
    data: {
        id: string;
        name: string;
        email: string;
        joinedAt: string;
        phone: string | null;
        city: string | null;
        address: string | null;
        ordersCount: number;
        totalSpent: number;
        orders: {
            id: string;
            total: number;
            status: string;
            createdAt: string;
        }[];
    };
}


function formatCurrency(amount: number) {
    return `Rs. ${amount.toLocaleString("en-PK")}`;
}

function getOrderStatusStyle(status: string) {
    const styles: Record<string, string> = {
        Pending: "bg-amber-50 text-amber-700",
        Processing: "bg-purple-50 text-purple-700",
        Shipped: "bg-indigo-50 text-indigo-700",
        Delivered: "bg-green-50 text-green-700",
        Cancelled: "bg-red-50 text-red-700",
    };

    return styles[status] || "bg-gray-100 text-gray-600";
}

export default function CustomersPage() {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [isCustomerLoading, setIsCustomerLoading] = useState(false);

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchCustomers = async () => {
            try {
                setIsLoading(true);
                setError("");

                const token =
                    localStorage.getItem("noore_admin_token") ||
                    sessionStorage.getItem("noore_admin_token");

                const response = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/admin/customers?page=1&limit=100`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                const result: CustomersApiResponse = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error("Failed to fetch customers.");
                }

                const mappedCustomers: Customer[] = result.data.items.map(
                    (customer) => ({
                        id: customer.id,
                        name: customer.name,
                        email: customer.email,
                        phone: customer.phone || "N/A",
                        city: customer.city || "N/A",
                        address: customer.address || "N/A",
                        joined: new Date(customer.joinedAt).toLocaleDateString(
                            "en-US",
                            {
                                month: "short",
                                day: "2-digit",
                                year: "numeric",
                            }
                        ),
                        status: "Active",
                        ordersCount: customer.ordersCount,
                        totalSpent: customer.totalSpent,
                        orders: [],
                    })
                );

                setCustomers(mappedCustomers);
            } catch (err) {
                console.error("Customers fetch error:", err);
                setError(
                    err instanceof Error
                        ? err.message
                        : "Something went wrong."
                );
            } finally {
                setIsLoading(false);
            }
        };

        fetchCustomers();
    }, []);

    const filteredCustomers = useMemo(() => {
        return customers.filter((customer) => {
            const searchValue = search.toLowerCase();

            const matchesSearch =
                customer.name.toLowerCase().includes(searchValue) ||
                customer.email.toLowerCase().includes(searchValue) ||
                customer.phone.includes(searchValue) ||
                customer.city.toLowerCase().includes(searchValue);

            const matchesStatus =
                statusFilter === "All" ||
                customer.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [customers, search, statusFilter]);

    const totalOrders = customers.reduce(
        (sum, customer) => sum + customer.ordersCount,
        0
    );

    const totalSpent = customers.reduce(
        (sum, customer) => sum + customer.totalSpent,
        0
    );

    const activeCustomers = customers.filter(
        (customer) => customer.status === "Active"
    ).length;

    const updateCustomerStatus = (
        customerId: string,
        status: CustomerStatus
    ) => {
        setCustomers((prev) =>
            prev.map((customer) =>
                customer.id === customerId
                    ? { ...customer, status }
                    : customer
            )
        );

        setSelectedCustomer((prev) =>
            prev?.id === customerId
                ? { ...prev, status }
                : prev
        );
    };

    const handleViewCustomer = async (customerId: string) => {
        try {
            setIsCustomerLoading(true);

            const token =
                localStorage.getItem("noore_admin_token") ||
                sessionStorage.getItem("noore_admin_token");

            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/admin/customers/${customerId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const result: CustomerDetailsApiResponse = await response.json();

            if (!response.ok || !result.success) {
                throw new Error("Failed to fetch customer details.");
            }

            const customer = result.data;

            const mappedCustomer: Customer = {
                id: customer.id,
                name: customer.name,
                email: customer.email,
                phone: customer.phone || "N/A",
                city: customer.city || "N/A",
                address: customer.address || "N/A",
                joined: new Date(customer.joinedAt).toLocaleDateString(
                    "en-US",
                    {
                        month: "short",
                        day: "2-digit",
                        year: "numeric",
                    }
                ),
                status: "Active",
                ordersCount: customer.ordersCount,
                totalSpent: customer.totalSpent,
                orders: customer.orders.map((order) => ({
                    id: order.id,
                    total: order.total,
                    date: new Date(order.createdAt).toLocaleDateString(
                        "en-US",
                        {
                            month: "short",
                            day: "2-digit",
                            year: "numeric",
                        }
                    ),
                    status: (
                        order.status.charAt(0).toUpperCase() +
                        order.status.slice(1)
                    ) as CustomerOrder["status"],
                })),
            };

            setSelectedCustomer(mappedCustomer);
        } catch (error) {
            console.error("Customer details error:", error);
            alert(
                error instanceof Error
                    ? error.message
                    : "Something went wrong."
            );
        } finally {
            setIsCustomerLoading(false);
        }
    };

    return (
        <div className="space-y-8">

            {isCustomerLoading && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center bg-[#171713]/40 backdrop-blur-sm">
                    <div className="bg-white px-10 py-8 text-center shadow-xl">
                        <div className="mx-auto h-9 w-9 animate-spin rounded-full border-[3px] border-[#e5dfd3] border-t-[#a17c45]" />

                        <p className="mt-5 font-serif text-lg text-[#171713]">
                            Loading Customer
                        </p>

                        <p className="mt-2 text-xs text-[#777064]">
                            Fetching customer details...
                        </p>
                    </div>
                </div>
            )}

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
                        View and manage your registered customers.
                    </p>
                </div>

                <p className="text-xs text-[#777064]">
                    {customers.length} Total Customers
                </p>
            </div>

            {/* SUMMARY CARDS */}
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {[
                    {
                        title: "Total Customers",
                        value: customers.length,
                        icon: Users,
                    },
                    {
                        title: "Active Customers",
                        value: activeCustomers,
                        icon: Users,
                    },
                    {
                        title: "Total Orders",
                        value: totalOrders,
                        icon: ShoppingBag,
                    },
                    {
                        title: "Customer Spending",
                        value: formatCurrency(totalSpent),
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
                            Customer profiles and order activity.
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <div className="flex items-center border border-[#d9d0bf] px-3">
                            <Search size={16} className="text-[#a17c45]" />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search customers..."
                                className="w-full bg-transparent px-3 py-3 text-xs outline-none sm:w-52"
                            />
                        </div>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="border border-[#d9d0bf] bg-white px-3 py-3 text-xs outline-none"
                        >
                            <option value="All">All Customers</option>
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[850px] text-left">
                        <thead>
                            <tr className="border-b border-[#e5dfd3] bg-[#faf8f3]">
                                {[
                                    "Customer",
                                    "Contact",
                                    "Location",
                                    "Orders",
                                    "Total Spent",
                                    "Status",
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
                            {filteredCustomers.map((customer) => {
                                const spent = customer.totalSpent;
                                return (
                                    <tr
                                        key={customer.id}
                                        className="border-b border-[#eee9df] transition hover:bg-[#faf8f3]"
                                    >
                                        <td className="px-5 py-5">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#eee8dc] font-serif text-lg text-[#a17c45]">
                                                    {customer.name.charAt(0)}
                                                </div>

                                                <div>
                                                    <p className="text-sm font-medium text-[#171713]">
                                                        {customer.name}
                                                    </p>
                                                    <p className="mt-1 text-[10px] text-[#999080]">
                                                        Joined {customer.joined}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-5 py-5">
                                            <p className="text-xs text-[#171713]">
                                                {customer.email}
                                            </p>
                                            <p className="mt-1 text-[10px] text-[#999080]">
                                                {customer.phone}
                                            </p>
                                        </td>

                                        <td className="px-5 py-5 text-xs text-[#777064]">
                                            {customer.city}
                                        </td>

                                        <td className="px-5 py-5 text-xs text-[#171713]">
                                            {customer.ordersCount}
                                        </td>

                                        <td className="px-5 py-5 text-xs font-medium text-[#171713]">
                                            {formatCurrency(spent)}
                                        </td>

                                        <td className="px-5 py-5">
                                            <span
                                                className={`inline-block px-3 py-2 text-[10px] ${customer.status === "Active"
                                                    ? "bg-green-50 text-green-700"
                                                    : "bg-gray-100 text-gray-600"
                                                    }`}
                                            >
                                                {customer.status}
                                            </span>
                                        </td>

                                        <td className="px-5 py-5">
                                            <button
                                                onClick={() => handleViewCustomer(customer.id)}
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

                {filteredCustomers.length === 0 && (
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
                            Try another search or filter.
                        </p>
                    </div>
                )}

                <div className="border-t border-[#e5dfd3] px-5 py-4">
                    <p className="text-xs text-[#777064]">
                        Showing {filteredCustomers.length} of {customers.length} customers
                    </p>
                </div>
            </div>

            {/* CUSTOMER DETAILS MODAL */}
            {selectedCustomer && (
                <div
                    className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/60 px-4 py-8 backdrop-blur-sm sm:items-center"
                    onClick={() => setSelectedCustomer(null)}
                >
                    <div
                        className="relative my-auto w-full max-w-2xl bg-[#f5f1e8] p-6 shadow-2xl sm:p-8"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            onClick={() => setSelectedCustomer(null)}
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
                                {selectedCustomer.name.charAt(0)}
                            </div>

                            <div>
                                <h2 className="font-serif text-3xl text-[#171713]">
                                    {selectedCustomer.name}
                                </h2>
                                <p className="mt-1 text-xs text-[#777064]">
                                    Customer #{selectedCustomer.id}
                                </p>
                            </div>
                        </div>

                        <div className="mt-7 grid gap-5 border-y border-[#d9d0bf] py-6 sm:grid-cols-2">
                            <div className="flex items-start gap-3">
                                <Mail size={17} className="mt-1 text-[#a17c45]" />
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
                                <Phone size={17} className="mt-1 text-[#a17c45]" />
                                <div>
                                    <p className="text-[10px] uppercase tracking-wider text-[#777064]">
                                        Phone Number
                                    </p>
                                    <p className="mt-2 text-sm text-[#171713]">
                                        {selectedCustomer.phone}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <MapPin size={17} className="mt-1 text-[#a17c45]" />
                                <div>
                                    <p className="text-[10px] uppercase tracking-wider text-[#777064]">
                                        Address
                                    </p>
                                    <p className="mt-2 text-sm leading-6 text-[#171713]">
                                        {selectedCustomer.address}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <CalendarDays size={17} className="mt-1 text-[#a17c45]" />
                                <div>
                                    <p className="text-[10px] uppercase tracking-wider text-[#777064]">
                                        Customer Since
                                    </p>
                                    <p className="mt-2 text-sm text-[#171713]">
                                        {selectedCustomer.joined}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* CUSTOMER STATUS */}
                        <div className="mt-6">
                            <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                                Customer Status
                            </label>

                            <select
                                value={selectedCustomer.status}
                                onChange={(e) =>
                                    updateCustomerStatus(
                                        selectedCustomer.id,
                                        e.target.value as CustomerStatus
                                    )
                                }
                                className="w-full border border-[#d9d0bf] bg-white p-3 text-xs outline-none focus:border-[#a17c45]"
                            >
                                <option value="Active">Active</option>
                                <option value="Inactive">Inactive</option>
                            </select>
                        </div>

                        {/* ORDER HISTORY */}
                        <div className="mt-8">
                            <div className="flex items-center justify-between">
                                <h3 className="font-serif text-2xl text-[#171713]">
                                    Order History
                                </h3>
                                <span className="text-xs text-[#777064]">
                                    {selectedCustomer.orders.length} Orders
                                </span>
                            </div>

                            {selectedCustomer.orders.length > 0 ? (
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
                                                    <p className="text-xs font-medium text-[#171713]">
                                                        {order.id}
                                                    </p>
                                                    <p className="mt-1 text-[10px] text-[#999080]">
                                                        {order.date}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="sm:text-right">
                                                <p className="text-sm font-medium text-[#171713]">
                                                    {formatCurrency(order.total)}
                                                </p>
                                                <span
                                                    className={`mt-2 inline-block px-2 py-1 text-[9px] ${getOrderStatusStyle(order.status)}`}
                                                >
                                                    {order.status}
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
                            onClick={() => setSelectedCustomer(null)}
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
