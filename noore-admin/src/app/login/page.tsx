
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Eye,
    EyeOff,
    LockKeyhole,
    Mail,
    ArrowRight,
    ShieldCheck,
} from "lucide-react";
import {
    ApiClientError,
    apiRequest,
    clearToken,
    getToken,
    setToken,
    type AdminUser,
} from "@/lib/api";

interface LoginResponse {
    token: string;
    user: AdminUser;
}

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState({
        email: "",
        password: "",
    });

    const [errorMessage, setErrorMessage] = useState("");

    useEffect(() => {
        let active = true;

        const checkExistingSession = async () => {
            if (!getToken()) return;
            try {
                const me = await apiRequest<AdminUser>("/auth/me");
                if (!active) return;
                if (me.role === "admin") {
                    router.replace("/dashboard");
                } else {
                    clearToken();
                }
            } catch {
                if (active) clearToken();
            }
        };

        void checkExistingSession();

        return () => {
            active = false;
        };
    }, [router]);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const newErrors = {
            email: "",
            password: "",
        };

        if (!email.trim()) {
            newErrors.email = "Email address is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            newErrors.email = "Enter a valid email address";
        }

        if (!password.trim()) {
            newErrors.password = "Password is required";
        }

        setErrors(newErrors);
        setErrorMessage("");

        if (newErrors.email || newErrors.password) return;

        setSubmitting(true);
        try {
            const data = await apiRequest<LoginResponse>("/auth/login", {
                method: "POST",
                body: {
                    email: email.trim(),
                    password,
                },
            });

            if (data.user.role !== "admin") {
                clearToken();
                setErrorMessage("Access denied. Only admin accounts can sign in here.");
                return;
            }

            setToken(data.token, rememberMe);
            router.replace("/dashboard");
        } catch (err) {
            if (err instanceof ApiClientError) {
                setErrorMessage(err.message);
            } else {
                setErrorMessage("Something went wrong. Please try again.");
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="flex min-h-screen bg-[#f5f1e8]">

            {/* LEFT BRAND SECTION */}
            <section className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-[#171713] p-14 text-white lg:flex">

                <div className="absolute -right-40 top-20 h-[500px] w-[500px] rounded-full border border-[#c3a16b]/15" />

                <div className="absolute -right-24 top-36 h-[350px] w-[350px] rounded-full border border-[#c3a16b]/20" />

                <div className="relative z-10">
                    <Link href="/login">
                        <h1 className="font-serif text-4xl tracking-[0.18em]">
                            NOORÉ
                        </h1>
                    </Link>

                    <p className="mt-3 text-[9px] tracking-[0.4em] text-[#c3a16b]">
                        THE ART OF SACRED EXPRESSION
                    </p>
                </div>

                <div className="relative z-10 max-w-lg">
                    <div className="mb-8 h-px w-16 bg-[#c3a16b]" />

                    <p className="mb-5 text-[10px] uppercase tracking-[0.35em] text-[#c3a16b]">
                        Administration Portal
                    </p>

                    <h2 className="font-serif text-5xl leading-tight">
                        Manage your
                        <span className="block italic text-[#c3a16b]">
                            creative world.
                        </span>
                    </h2>

                    <p className="mt-6 max-w-sm text-sm leading-8 text-white/50">
                        A dedicated space to manage your artwork,
                        orders, customers and the NOORÉ experience.
                    </p>
                </div>

                <div className="relative z-10 flex items-center gap-3 text-[10px] tracking-wider text-white/40">
                    <ShieldCheck size={16} className="text-[#c3a16b]" />
                    SECURE ADMINISTRATION ACCESS
                </div>

            </section>

            {/* RIGHT LOGIN SECTION */}
            <section className="flex min-h-screen w-full items-center justify-center px-6 py-12 lg:w-1/2">

                <div className="w-full max-w-md">

                    {/* MOBILE BRAND */}
                    <div className="mb-14 text-center lg:hidden">
                        <h1 className="font-serif text-4xl tracking-[0.18em] text-[#171713]">
                            NOORÉ
                        </h1>

                        <p className="mt-3 text-[9px] tracking-[0.35em] text-[#a17c45]">
                            ADMINISTRATION PORTAL
                        </p>
                    </div>

                    <div className="mb-10">
                        <p className="mb-4 text-[10px] uppercase tracking-[0.35em] text-[#a17c45]">
                            Welcome Back
                        </p>

                        <h2 className="font-serif text-4xl text-[#171713] sm:text-5xl">
                            Admin Sign In
                        </h2>

                        <p className="mt-4 text-sm leading-7 text-[#777064]">
                            Enter your credentials to access the
                            administration dashboard.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} noValidate>

                        {/* EMAIL */}
                        <div className="mb-6">
                            <label className="mb-3 block text-[10px] uppercase tracking-[0.2em] text-[#777064]">
                                Email Address *
                            </label>

                            <div className={`flex items-center border bg-white transition focus-within:border-[#a17c45] ${
                                errors.email
                                    ? "border-red-500"
                                    : "border-[#d9d0bf]"
                            }`}>
                                <Mail
                                    size={17}
                                    className="ml-4 shrink-0 text-[#a17c45]"
                                />

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => {
                                        setEmail(e.target.value);
                                        setErrors(prev => ({
                                            ...prev,
                                            email: "",
                                        }));
                                    }}
                                    placeholder="admin@noore.com"
                                    autoComplete="username"
                                    className="w-full bg-transparent px-4 py-4 text-sm text-[#171713] outline-none placeholder:text-[#aaa294]"
                                />
                            </div>

                            {errors.email && (
                                <p className="mt-2 text-xs text-red-600">
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        {/* PASSWORD */}
                        <div className="mb-5">
                            <label className="mb-3 block text-[10px] uppercase tracking-[0.2em] text-[#777064]">
                                Password *
                            </label>

                            <div className={`flex items-center border bg-white transition focus-within:border-[#a17c45] ${
                                errors.password
                                    ? "border-red-500"
                                    : "border-[#d9d0bf]"
                            }`}>
                                <LockKeyhole
                                    size={17}
                                    className="ml-4 shrink-0 text-[#a17c45]"
                                />

                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        setErrors(prev => ({
                                            ...prev,
                                            password: "",
                                        }));
                                    }}
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    className="w-full bg-transparent px-4 py-4 text-sm text-[#171713] outline-none placeholder:text-[#aaa294]"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                    className="mr-4 text-[#777064] transition hover:text-[#a17c45]"
                                >
                                    {showPassword
                                        ? <EyeOff size={18} />
                                        : <Eye size={18} />
                                    }
                                </button>
                            </div>

                            {errors.password && (
                                <p className="mt-2 text-xs text-red-600">
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        {/* REMEMBER + FORGOT */}
                        <div className="mb-8 flex items-center justify-between gap-3">

                            <label className="flex cursor-pointer items-center gap-2 text-xs text-[#777064]">
                                <input
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(e) => setRememberMe(e.target.checked)}
                                    className="h-4 w-4 accent-[#a17c45]"
                                />
                                Remember me
                            </label>

                            <span className="text-xs text-[#aaa294]">
                                Forgot password?
                            </span>

                        </div>

                        {/* API ERROR MESSAGE */}
                        {errorMessage && (
                            <div className="mb-5 border border-red-300 bg-red-50 p-4 text-xs leading-6 text-red-700">
                                {errorMessage}
                            </div>
                        )}

                        {/* SIGN IN */}
                        <button
                            type="submit"
                            disabled={submitting}
                            className="group flex w-full items-center justify-center gap-3 bg-[#171713] px-6 py-5 text-[10px] uppercase tracking-[0.25em] text-white transition hover:bg-[#c3a16b] hover:text-[#171713] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {submitting ? "Signing In..." : "Sign In"}

                            {!submitting && (
                                <ArrowRight
                                    size={16}
                                    className="transition-transform group-hover:translate-x-1"
                                />
                            )}
                        </button>

                    </form>

                    <div className="mt-10 border-t border-[#d9d0bf] pt-6 text-center">
                        <p className="text-[10px] leading-6 tracking-wide text-[#999080]">
                            AUTHORIZED PERSONNEL ONLY
                        </p>
                    </div>

                </div>

            </section>

        </main>
    );
}
