
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/useAuth";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading } = useAuth();

  async function handleLogout() {
    const confirmed = window.confirm(
      "Are you sure you want to log out of FoodBridge?"
    );

    if (!confirmed) return;

    try {
      await signOut(auth);

      sessionStorage.setItem(
        "foodbridge-notification",
        "You've logged out successfully!"
      );
      sessionStorage.setItem(
        "foodbridge-notification-type",
        "success"
      );

      router.replace("/login");
    } catch (error) {
      console.error("Logout failed:", error);

      sessionStorage.setItem(
        "foodbridge-notification",
        "Logout failed. Please try again."
      );
      sessionStorage.setItem(
        "foodbridge-notification-type",
        "error"
      );

      router.refresh();
    }
  }

  const navLinks = [
    { href: "/donate", label: "Donate", icon: "🍽️" },
    { href: "/list-food", label: "Food Listings", icon: "🥗" },
    { href: "/donor", label: "Food Donor", icon: "🌱" },
    { href: "/ngo", label: "NGO", icon: "🤝" },
  ];

  return (
    <header className="fb-navbar">
      <nav className="fb-navbar-inner">
        <Link href="/" className="fb-brand">
          <span className="fb-brand-icon">🌱</span>
          <span className="fb-brand-text">
            Food<span>Bridge</span>
            <small>Share food. Spread hope.</small>
          </span>
        </Link>

        <div className="fb-nav-links">
          <Link
            href="/"
            className={`fb-nav-link ${
              pathname === "/" ? "active" : ""
            }`}
          >
            🏠 Home
          </Link>

          {!loading &&
            user &&
            navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`fb-nav-link ${
                  pathname === link.href ? "active" : ""
                }`}
              >
                {link.icon} {link.label}
              </Link>
            ))}

          {!loading && user && (
            <button
              type="button"
              onClick={handleLogout}
              className="fb-logout-btn"
            >
              ↪ Log Out
            </button>
          )}

          {!loading && !user && (
            <>
              <Link
                href="/login"
                className={`fb-nav-link ${
                  pathname === "/login" ? "active" : ""
                }`}
              >
                Log In
              </Link>

              <Link href="/signup" className="fb-signup-btn">
                Get Started →
              </Link>
            </>
          )}

          {loading && (
            <span className="fb-nav-loading">Loading...</span>
          )}
        </div>
      </nav>
    </header>
  );
}
