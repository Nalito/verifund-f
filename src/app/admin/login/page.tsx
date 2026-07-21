"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await axios.post(`${process.env.NEXT_PUBLIC_BASEURL}/api/auth/login`, {
        email,
        password,
      });

      const data = response.data;
      if (data.role !== "ADMIN") {
        router.push("/login?message=This%20account%20does%20not%20have%20admin%20access.%20Please%20use%20user%20login.");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify({
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        role: data.role,
      }));

      router.push("/admin/dashboard");
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        setError("Invalid email or password.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="px-4 pb-14 pt-6 sm:px-8 lg:px-12">
      <section className="mx-auto grid w-full max-w-5xl gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-2 md:p-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">Admin Access</p>
          <h1 className="mt-3 text-3xl font-extrabold text-slate-900">Admin login</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Sign in to review campaigns, approve disbursements, and monitor platform activity.
          </p>

          <div className="mt-6 space-y-2 text-sm text-slate-600">
            <p>Are you a donor or beneficiary?</p>
            <Link href="/login" className="font-semibold text-emerald-700 hover:text-emerald-800">
              Go to User Login
            </Link>
          </div>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="admin-email" className="mb-1 block text-sm font-medium text-slate-700">
              Admin email
            </label>
            <input
              id="admin-email"
              type="email"
              placeholder="admin@verifund.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-1 block text-sm font-medium text-slate-700">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading ? "Logging in…" : "Admin Log In"}
          </button>

          <p className="text-center text-sm text-slate-500">
            Need an admin account?{" "}
            <Link href="/admin/register" className="font-semibold text-indigo-700 hover:text-indigo-800">
              Register as Admin
            </Link>
          </p>
        </form>
      </section>
    </main>
  );
}
