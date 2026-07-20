"use client";

import Link from "next/link";
import axios from "axios";

export default function UserLoginPage() {
  const attemptLogin = async () => {
    try {
      const payLoad = {
        "email": "test@user.co",
        "password": "testuser",
      }

      const response = await axios.post("https://verifund-mmwl.onrender.com/api/auth/login/", payLoad);
      console.log("Login successful:", response.data);
    } catch (error) {
      console.error("Login failed:", error);
    }
  }

  return (
    <main className="px-4 pb-14 pt-6 sm:px-8 lg:px-12">
      <section className="mx-auto grid w-full max-w-5xl gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-2 md:p-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600">User Account</p>
          <h1 className="mt-3 text-3xl font-extrabold text-slate-900">Welcome back</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Log in to manage your campaigns, track donations, and submit disbursement requests.
          </p>

          <div className="mt-6 space-y-2 text-sm text-slate-600">
            <p>Need admin access?</p>
            <Link href="/admin/login" className="font-semibold text-emerald-700 hover:text-emerald-800">
              Go to Admin Login
            </Link>
          </div>
        </div>

        <form className="space-y-4" action="#" method="post">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700">
              Email
            </label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-700">
              Password
            </label>
            <input
              id="password"
              type="password"
              placeholder="Enter password"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <button type="submit" className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">
            Log In
          </button>

          <p className="text-center text-sm text-slate-500">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="font-semibold text-emerald-700 hover:text-emerald-800">
              Register
            </Link>
          </p>
        </form>
        <button onClick={attemptLogin} className="w-full rounded-lg bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500">
          Attempt Test Login
        </button>
      </section>
    </main>
  );
}
