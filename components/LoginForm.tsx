"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { friendlyAuthError } from "@/lib/auth-errors";
import { FormRow, inputClassName } from "@/components/FormRow";
import { FeedbackAlert } from "@/components/FeedbackAlert";
import { FadeIn } from "@/components/FadeIn";

export function LoginForm({
  showConfigError = false,
}: {
  showConfigError?: boolean;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    const supabase = createClient();

    if (mode === "signup") {
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });
      setLoading(false);
      if (signUpError) {
        setError(friendlyAuthError(signUpError.message));
        return;
      }
      setMessage(
        "Account created! If email confirmation is on, check your inbox. Otherwise, log in below."
      );
      setMode("login");
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);

    if (signInError) {
      setError(friendlyAuthError(signInError.message));
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <FadeIn>
      <section className="card bg-base-100 ring-base-300/50 w-full max-w-md shadow-2xl ring-1">
        <section className="card-body">
          <section className="tabs tabs-boxed mb-2">
            <button
              type="button"
              className={`tab flex-1 ${mode === "login" ? "tab-active" : ""}`}
              onClick={() => setMode("login")}
            >
              Log in
            </button>
            <button
              type="button"
              className={`tab flex-1 ${mode === "signup" ? "tab-active" : ""}`}
              onClick={() => setMode("signup")}
            >
              Sign up
            </button>
          </section>

          <h2 className="card-title text-lg">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h2>
          <p className="text-sm opacity-70">
            {mode === "login"
              ? "Log in to track your shows and spending."
              : "Sign up free to start logging concerts."}
          </p>

          {showConfigError && (
            <FeedbackAlert
              variant="error"
              message="Supabase is not configured. Copy .env.local.example to .env.local, add your project URL and anon key, then restart the dev server."
            />
          )}

          <form className="mt-4 space-y-3" onSubmit={handleSubmit}>
            <FormRow label="Email" htmlFor="email" required>
              <input
                id="email"
                type="email"
                className={inputClassName}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </FormRow>
            <FormRow
              label="Password"
              htmlFor="password"
              required
              helper="At least 6 characters"
            >
              <input
                id="password"
                type="password"
                className={inputClassName}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
              />
            </FormRow>

            {error && (
              <FeedbackAlert
                variant="error"
                message={error}
                onDismiss={() => setError(null)}
              />
            )}
            {message && (
              <FeedbackAlert variant="success" message={message} />
            )}

            <button
              type="submit"
              className={`btn btn-primary btn-lg w-full ${loading ? "loading" : ""}`}
              disabled={loading}
            >
              {loading
                ? "Please wait…"
                : mode === "login"
                  ? "Log in"
                  : "Sign up"}
            </button>
          </form>
        </section>
      </section>
    </FadeIn>
  );
}
