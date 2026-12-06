
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { auth, db } from "@/lib/firebase";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      const userDoc = await getDoc(
        doc(db, "users", credential.user.uid)
      );

      if (!userDoc.exists()) {
        await signOut(auth);
        setError(
          "Your account exists, but your FoodBridge profile was not found. Please contact the administrator."
        );
        return;
      }

      const role = userDoc.data().role;

      const destinations: Record<string, string> = {
        donor: "/donor",
        restaurant: "/donor",
        ngo: "/ngo",
        admin: "/admin",
      };

      const destination = destinations[role];

      if (!destination) {
        await signOut(auth);
        setError(
          "Your account role is missing or invalid. Please contact the administrator."
        );
        return;
      }

      sessionStorage.setItem(
        "foodbridge-notification",
        "You're logged in successfully!"
      );

      sessionStorage.setItem(
        "foodbridge-notification-type",
        "success"
      );

      router.replace(destination);
    } catch (err: unknown) {
      console.error("Firebase login error:", err);

      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String(err.code)
          : "";

      if (
        code === "auth/invalid-credential" ||
        code === "auth/wrong-password" ||
        code === "auth/user-not-found"
      ) {
        setError("Incorrect email or password. Please try again.");
      } else if (code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else if (code === "auth/too-many-requests") {
        setError(
          "Too many unsuccessful attempts. Please wait a while and try again."
        );
      } else if (code === "auth/network-request-failed") {
        setError("Network error. Check your internet connection.");
      } else if (code === "permission-denied") {
        setError(
          "Access to your profile was denied. Please check your account permissions."
        );
      } else {
        setError("Login failed. Please try again in a moment.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-layout">
        <div className="login-welcome">
          <Link href="/" className="login-brand">
            <span className="login-brand-icon">🍱</span>
            FoodBridge
          </Link>

          <span className="login-eyebrow">WELCOME BACK</span>

          <h1>
            Good to see you
            <br />
            making a difference.
          </h1>

          <p className="login-welcome-text">
            Sign in to connect with your community, share surplus food,
            and help reduce food waste.
          </p>

          <div className="login-benefit-list">
            <div className="login-benefit">
              <span>✓</span>
              <p>Connect food donors with NGOs</p>
            </div>
            <div className="login-benefit">
              <span>✓</span>
              <p>Manage food donations easily</p>
            </div>
            <div className="login-benefit">
              <span>✓</span>
              <p>Make every meal count</p>
            </div>
          </div>

          <div className="login-green-note">
            <span>💚</span>
            <p>Less food waste. More community care.</p>
          </div>
        </div>

        <div className="login-card">
          <div className="login-card-icon" aria-hidden="true">
            👋
          </div>

          <span className="login-card-label">YOUR FOODBRIDGE ACCOUNT</span>
          <h2>Welcome back!</h2>
          <p className="login-card-description">
            Enter your details to continue.
          </p>

          <form onSubmit={handleLogin} className="login-form">
            <div className="login-field">
              <label htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
                disabled={loading}
              />
            </div>

            <div className="login-field">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                disabled={loading}
              />
            </div>

            {error && (
              <p className="login-error" role="alert">
                <span aria-hidden="true">!</span>
                {error}
              </p>
            )}

            <button
              className="login-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Signing you in..." : "Log In →"}
            </button>
          </form>

          <p className="login-signup">
            Don&apos;t have an account?{" "}
            <Link href="/signup">Create one</Link>
          </p>

          <div className="login-card-footer">
            <span>🌿</span>
            Together, we can reduce food waste.
          </div>
        </div>
      </section>
    </main>
  );
}
