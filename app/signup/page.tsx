"use client";

import { useState } from "react";
import Link from "next/link";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("donor");
  const [donorType, setDonorType] = useState("restaurant");
  const [organizationName, setOrganizationName] = useState("");
  const [address, setAddress] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (role === "donor" && !organizationName.trim()) {
      setError("Please enter your organisation name.");
      return;
    }

    if (!address.trim()) {
      setError("Please enter your full address.");
      return;
    }

    setLoading(true);

    try {
      const cleanName = name.trim();
      const cleanEmail = email.trim();
      const cleanAddress = address.trim();

      const credential = await createUserWithEmailAndPassword(
        auth,
        cleanEmail,
        password
      );

      const userData = {
        name: cleanName,
        email: cleanEmail,
        role,
        address: cleanAddress,

        ...(role === "donor"
          ? {
              donorType,
              organizationName: organizationName.trim(),
            }
          : {}),

        createdAt: new Date().toISOString(),
      };

      await setDoc(doc(db, "users", credential.user.uid), userData);

      setSuccess("Account created successfully! You can now log in.");

      setName("");
      setEmail("");
      setPassword("");
      setRole("donor");
      setDonorType("restaurant");
      setOrganizationName("");
      setAddress("");

    } catch (err: unknown) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String(err.code)
          : "";

      if (code === "auth/email-already-in-use") {
        setError("This email already has an account. Please log in.");
      } else if (code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else if (code === "auth/weak-password") {
        setError("Choose a stronger password with at least 6 characters.");
      } else {
        console.error("Signup error:", err);
        setError("We couldn't create your account. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="signup-page">
      <section className="signup-layout">

        <div className="signup-intro">
          <span className="signup-eyebrow">
            💚 BECOME PART OF THE CHANGE
          </span>

          <h1>
            Join FoodBridge.
            <br />
            Share more.
            <br />
            Waste less.
          </h1>

          <p className="signup-intro-text">
            Connect surplus food donors with NGOs and help good food reach
            people who need it.
          </p>

          <div className="signup-benefits">
            <div className="signup-benefit">
              <span>🍽️</span>
              <div>
                <strong>For Food Donors</strong>
                <p>
                  Restaurants, marriage halls, hostels and more can donate
                  surplus food.
                </p>
              </div>
            </div>

            <div className="signup-benefit">
              <span>🤝</span>
              <div>
                <strong>For NGOs</strong>
                <p>Discover food donations and request pickups.</p>
              </div>
            </div>
          </div>

          <div className="signup-motto">
            <span>🌱</span>
            Every meal matters. Every connection counts.
          </div>
        </div>

        <div className="signup-card">
          <div className="signup-card-heading">
            <div className="signup-brand-icon">🍱</div>
            <h2>Create your account</h2>
            <p>Sign up to start making a difference.</p>
          </div>

          <form onSubmit={handleSignup} className="signup-form">

            <div className="signup-field">
              <label htmlFor="name">Full name</label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                autoComplete="name"
                maxLength={100}
                required
              />
            </div>

            <div className="signup-field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </div>

            <div className="signup-field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                autoComplete="new-password"
                minLength={6}
                required
              />
              <span className="signup-field-hint">
                Use at least 6 characters.
              </span>
            </div>

            <div className="signup-field">
              <label htmlFor="role">I am joining as a...</label>
              <select
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
              >
                <option value="donor">🍽️ Food Donor</option>
                <option value="ngo">🤝 NGO</option>
              </select>
            </div>

            {role === "donor" && (
              <>
                <div className="signup-field">
                  <label htmlFor="organizationName">
                    Organisation name
                  </label>
                  <input
                    id="organizationName"
                    type="text"
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    placeholder="Enter your organisation name"
                    maxLength={150}
                    required
                  />
                </div>

                <div className="signup-field">
                  <label htmlFor="donorType">Organisation type</label>
                  <select
                    id="donorType"
                    value={donorType}
                    onChange={(e) => setDonorType(e.target.value)}
                    required
                  >
                    <option value="restaurant">🍽️ Restaurant / Hotel</option>
                    <option value="marriage_hall">💍 Marriage Hall</option>
                    <option value="hostel">🏫 Hostel</option>
                    <option value="catering">🥘 Catering Service</option>
                    <option value="college">🎓 College / School</option>
                    <option value="corporate_canteen">
                      🏢 Corporate Canteen
                    </option>
                    <option value="event_organizer">
                      🎉 Event Organiser
                    </option>
                    <option value="other">📦 Other</option>
                  </select>
                </div>
              </>
            )}

            <div className="signup-field">
              <label htmlFor="address">
                {role === "donor"
                  ? "Restaurant / Organisation Address"
                  : "NGO Address"}
              </label>

              <textarea
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter street, area, city, state and PIN code"
                rows={3}
                maxLength={500}
                required
              />
              <span className="signup-field-hint">
                Enter your complete address so nearby food donations can be
                identified.
              </span>
            </div>

            {error && (
              <p className="signup-feedback signup-error" role="alert">
                ⚠️ {error}
              </p>
            )}

            {success && (
              <p className="signup-feedback signup-success" role="status">
                ✓ {success}
              </p>
            )}

            <button
              type="submit"
              className="signup-submit"
              disabled={loading}
            >
              {loading ? "Creating your account..." : "Create Account →"}
            </button>

          </form>

          <div className="signup-login">
            Already part of FoodBridge?{" "}
            <Link href="/login">Log in</Link>
          </div>

          <Link href="/" className="signup-home-link">
            ← Back to Home
          </Link>
        </div>

      </section>
    </main>
  );
}