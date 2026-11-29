"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/auth";
import { toast } from "sonner";
export default function Register() {
  const [v, setV] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const { register, loading } = useAuth();
  const router = useRouter();
  return (
    <main className="container py-20 min-h-[65vh] max-w-lg">
      <p className="eyebrow text-center">JOIN OUR COMMUNITY</p>
      <h1 className="serif text-5xl text-center mt-3">Create account</h1>
      <form
        className="grid gap-4 mt-10"
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            await register(v);
            toast.success("Account created");
            router.push("/account");
          } catch (err: any) {
            toast.error(err?.response?.data?.message || "Registration failed");
          }
        }}
      >
        {[
          ["name", "Full name", "text"],
          ["email", "Email address", "email"],
          ["password", "Password", "password"],
          ["confirmPassword", "Confirm password", "password"],
        ].map(([k, l, t]) => (
          <label key={k} className="text-xs">
            {l}
            <input
              required
              type={t}
              minLength={k.includes("password") ? 8 : undefined}
              className="field mt-2"
              value={(v as any)[k]}
              onChange={(e) => setV({ ...v, [k]: e.target.value })}
            />
          </label>
        ))}
        <button disabled={loading} className="btn w-full mt-3">
          {loading ? "Creating…" : "Create account"}
        </button>
      </form>
      <p className="text-center text-sm mt-7 text-stone-500">
        Already registered?{" "}
        <Link className="underline text-ink" href="/login">
          Sign in
        </Link>
      </p>
    </main>
  );
}
