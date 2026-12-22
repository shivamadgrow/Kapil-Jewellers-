"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12 bg-[#F6F1E7]/50">
      <div className="w-full max-w-md rounded-3xl bg-white border-2 border-[#C9A449]/60 shadow-xl overflow-hidden">
        <div className="bg-gradient-to-r from-[#171411] to-[#141210] p-7 text-center text-white space-y-2">
          <img
            src="/logo-white.svg"
            alt="Suvarna Shilpi Jewellers"
            className="h-16 w-16 mx-auto rounded-full"
          />
          <h1 className="font-display text-2xl font-bold">
            Suvarna Shilpi Jewellers Admin Portal
          </h1>
          <p className="text-xs text-[#F7E3A1] inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-[#F5D061]" />
            Role-Based Access (Admin & Staff)
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-7 space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#141210] mb-1">
              Staff / Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@suvarnashilpi.in"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#C9A449]/60 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#141210] mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#C9A449]/60 text-sm"
            />
          </div>

          {error && (
            <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#141210] text-white text-sm font-bold hover:bg-[#171411] transition-colors"
          >
            <Lock className="w-4 h-4 text-[#F5D061]" />
            {loading ? "Authenticating..." : "Sign In to Dashboard"}
          </button>
        </form>
      </div>
    </div>
  );
}
