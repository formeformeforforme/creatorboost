"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();

  const [mode, setMode] = useState<"signup" | "login">("signup");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
            },
          },
        });

        if (error) throw error;

        if (data.session) {
          router.push("/dashboard");
          return;
        }

        setMessage(
          "Account created. Login now, or check email if confirmation is enabled."
        );
        setMode("login");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        router.push("/dashboard");
      }
    } catch (err) {
      const error = err as Error;

      if (error.message.toLowerCase().includes("rate limit")) {
        setMessage(
          "Supabase email rate limit exceeded. For localhost, turn off email confirmation or wait around 1 hour."
        );
      } else {
        setMessage(error.message);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="warm-shell grid min-h-screen place-items-center px-5 py-10">
      <div className="card-strong w-full max-w-xl p-6 md:p-10">
        <Link href="/" className="mx-auto flex w-fit items-center gap-3">
          <div className="brand-icon">⚡</div>
          <span className="text-3xl font-black tracking-tight text-slate-950">
            CreatorBoost
          </span>
        </Link>

        <p className="mt-5 text-center text-lg font-bold text-slate-500">
          Get discovered by real creators.
        </p>

        <div className="mt-9 grid grid-cols-2 rounded-full border border-orange-100 bg-orange-50 p-1">
          <button
            type="button"
            onClick={() => {
              setMessage("");
              setMode("signup");
            }}
            className={`rounded-full px-5 py-4 text-sm font-black transition ${
              mode === "signup"
                ? "bg-white text-slate-950 shadow-sm"
                : "text-slate-500"
            }`}
          >
            Create Account
          </button>

          <button
            type="button"
            onClick={() => {
              setMessage("");
              setMode("login");
            }}
            className={`rounded-full px-5 py-4 text-sm font-black transition ${
              mode === "login"
                ? "bg-white text-slate-950 shadow-sm"
                : "text-slate-500"
            }`}
          >
            Log In
          </button>
        </div>

        <form onSubmit={handleAuth} className="mt-8 space-y-4">
          {mode === "signup" && (
            <input
              className="input"
              placeholder="Full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          )}

          <input
            className="input"
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            className="input"
            type="password"
            placeholder={mode === "signup" ? "Create password" : "Password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
          />

          <button className="btn btn-primary w-full text-lg" disabled={loading}>
            {loading
              ? "Please wait..."
              : mode === "signup"
                ? "Create free account →"
                : "Log in →"}
          </button>
        </form>

        {message && (
          <div className="mt-5 rounded-3xl border border-orange-200 bg-orange-50 p-5 text-sm font-bold text-orange-900">
            {message}
          </div>
        )}

        <p className="mt-6 text-center text-sm font-bold leading-6 text-slate-500">
          By continuing, you agree to use CreatorBoost for genuine creator
          discovery and visibility.
        </p>

        <div className="mt-8 border-t border-orange-100 pt-6 text-center">
          <Link href="/" className="font-black text-orange-600">
            ← Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}