"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/auth";
import { toast } from "sonner";
export default function Login() {
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState("");
  const { login, loading } = useAuth();
  const router = useRouter();
  return (
    <main className="container py-20 min-h-[65vh] max-w-lg">
      <p className="eyebrow text-center">WELCOME BACK</p>
      <h1 className="serif text-5xl text-center mt-3">Sign in</h1>
      <p className="text-sm text-stone-500 text-center mt-3">
        Sign in to continue your Moment Borka journey.
      </p>
      <form
        className="grid gap-4 mt-10"
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            await login({ email, password });
            toast.success("Welcome back");
            router.push(
              new URLSearchParams(window.location.search).get("next") ||
                "/account",
            );
          } catch (err: any) {
            toast.error(err?.response?.data?.message || "Login failed");
          }
        }}
      >
        <label className="text-xs">
          Email address
          <input
            required
            type="email"
            className="field mt-2"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="text-xs">
          Password
          <input
            required
            type="password"
            className="field mt-2"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <button disabled={loading} className="btn w-full mt-3">
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
      <p className="text-center text-sm mt-7 text-stone-500">
        New to Moment Borka?{" "}
        <Link className="underline text-ink" href="/register">
          Create account
        </Link>
      </p>
    </main>
  );
}
