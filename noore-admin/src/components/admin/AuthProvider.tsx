"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  apiRequest,
  clearToken,
  getToken,
  type AdminUser,
} from "@/lib/api";

interface AuthContextValue {
  user: AdminUser | null;
  logout: () => void;
  updateUser: (user: AdminUser) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
    router.replace("/login");
  }, [router]);

  const updateUser = useCallback((nextUser: AdminUser) => {
    setUser(nextUser);
  }, []);

  useEffect(() => {
    let active = true;

    const verifySession = async () => {
      const token = getToken();
      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const me = await apiRequest<AdminUser>("/auth/me");
        if (!active) return;

        if (me.role !== "admin") {
          clearToken();
          router.replace("/login");
          return;
        }

        setUser(me);
        setChecking(false);
      } catch {
        if (!active) return;
        clearToken();
        router.replace("/login");
      }
    };

    void verifySession();

    return () => {
      active = false;
    };
  }, [router]);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f1e8]">
        <div className="text-center">
          <h1 className="font-serif text-3xl tracking-[0.18em] text-[#171713]">
            NOORÉ
          </h1>
          <p className="mt-3 text-[10px] uppercase tracking-[0.3em] text-[#a17c45]">
            Verifying session...
          </p>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
