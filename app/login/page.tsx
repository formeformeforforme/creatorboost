"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();

  const [mode, setMode] = useState<"login" | "signup">("signup");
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
          "Account created. Check your email if confirmation is enabled, otherwise login now."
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
          "Supabase email rate limit exceeded. Turn off email confirmation for local testing, wait around 1 hour, or use custom SMTP."
        );
      } else {
        setMessage(error.message);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-5 py-10">
      <div className="card w-full max-w-md p-7">
        <Link href="/" className="text-2xl font-black">
          Creator<span className="text-cyan-300">Boost</span>
        </Link>

        <h1 className="mt-8 text-4xl font-black">
          {mode === "signup" ? "Create account" : "Welcome back"}
        </h1>

        <p className="muted mt-3">
          Login to add your channel, discover creators, and unlock visibility.
        </p>

        <form onSubmit={handleAuth} className="mt-7 space-y-4">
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
            placeholder="Password, minimum 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
          />

          <button
            className="btn btn-primary w-full"
            disabled={loading}
            type="submit"
          >
            {loading
              ? "Please wait..."
              : mode === "signup"
                ? "Create Account"
                : "Login"}
          </button>
        </form>

        {message && (
          <p className="mt-5 rounded-2xl border border-white/10 bg-white/[0.05] p-4 text-sm text-slate-200">
            {message}
          </p>
        )}

        <button
          className="mt-6 w-full text-center text-sm font-bold text-cyan-200"
          onClick={() => {
            setMessage("");
            setMode(mode === "signup" ? "login" : "signup");
          }}
        >
          {mode === "signup"
            ? "Already have account? Login"
            : "New user? Create account"}
        </button>
      </div>
    </main>
  );
}