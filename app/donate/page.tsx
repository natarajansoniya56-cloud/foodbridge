"use client";

import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { collection, addDoc, doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

export default function DonatePage() {
  const router = useRouter();

  const [checkingAccess, setCheckingAccess] = useState(true);
  const [isDonor, setIsDonor] = useState(false);

  const [form, setForm] = useState({
    foodName: "",
    quantity: "",
    location: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Check whether the logged-in user is a donor
  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!active) return;

      setCheckingAccess(true);
      setIsDonor(false);

      if (!user) {
        router.replace("/login");
        return;
      }

      try {
        const userDoc = await getDoc(doc(db, "users", user.uid));

        if (!active) return;

        if (!userDoc.exists()) {
          router.replace("/login");
          return;
        }

        const userData = userDoc.data();
        const role = userData.role;

        if (role !== "donor" && role !== "restaurant") {
          if (role === "admin") {
            router.replace("/admin");
          } else if (role === "ngo") {
            router.replace("/ngo");
          } else {
            router.replace("/login");
          }

          return;
        }

        setIsDonor(true);
      } catch (error) {
        console.error("Error checking donation page access:", error);
        router.replace("/login");
      } finally {
        if (active) {
          setCheckingAccess(false);
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [router]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isSubmitting) return;

    const currentUser = auth.currentUser;

    if (!currentUser) {
      alert("Please log in before submitting a food donation.");
      router.replace("/login");
      return;
    }

    try {
      setIsSubmitting(true);

      const userDoc = await getDoc(
        doc(db, "users", currentUser.uid)
      );

      if (!userDoc.exists()) {
        alert("Your FoodBridge profile was not found. Please contact the administrator.");
        return;
      }

      const userData = userDoc.data();

      if (userData.role !== "donor" && userData.role !== "restaurant") {
        alert("Only food donors can submit food donations.");
        return;
      }

      const donorType = userData.donorType || "restaurant";

      const organizationName =
        userData.organizationName || userData.name || "Food Donor";

      await addDoc(collection(db, "foods"), {
        foodName: form.foodName.trim(),
        quantity: form.quantity.trim(),
        location: form.location.trim(),
        status: "Available",

        donorId: currentUser.uid,
        donorName: userData.name || "",
        organizationName,
        donorType,

        createdAt: new Date().toISOString(),
      });

      alert("Your food donation was submitted successfully! 💚");

      setForm({
        foodName: "",
        quantity: "",
        location: "",
      });
    } catch (error) {
      console.error("Error saving donation:", error);
      alert("Unable to submit your donation. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Display a loading message until access is verified
  if (checkingAccess || !isDonor) {
    return (
      <main className="donate-page">
        <section className="donate-shell">
          <div className="donate-card">
            <h2>🔒 Checking access...</h2>
            <p>Please wait while we verify your account.</p>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="donate-page">
      <section className="donate-shell">
        <div className="donate-intro">
          <span className="donate-label">💚 MAKE A DIFFERENCE</span>

          <h1>Share food. <br />Spread kindness.</h1>

          <p>
            Your surplus food can become someone else's next meal.
            Add your donation details and help us reduce food waste.
          </p>

          <div className="donate-impact">
            <span className="donate-impact-icon">🍲</span>
            <div>
              <strong>Every meal matters</strong>
              <p>Good food deserves a second chance.</p>
            </div>
          </div>

          <div className="donate-impact">
            <span className="donate-impact-icon">🤝</span>
            <div>
              <strong>Connect with NGOs</strong>
              <p>Make surplus food available for pickup.</p>
            </div>
          </div>
        </div>

        <div className="donate-card">
          <div className="donate-card-heading">
            <span className="donate-form-icon">🍽️</span>
            <h2>Donate food</h2>
            <p>Enter the details of your food donation.</p>
          </div>

          <form onSubmit={handleSubmit} className="donate-form">
            <div className="donate-field">
              <label htmlFor="foodName">Food name</label>
              <input
                id="foodName"
                type="text"
                name="foodName"
                placeholder="e.g. Idly, rice, chapati"
                value={form.foodName}
                onChange={handleChange}
                required
                maxLength={100}
              />
            </div>

            <div className="donate-field">
              <label htmlFor="quantity">Quantity</label>
              <input
                id="quantity"
                type="text"
                name="quantity"
                placeholder="e.g. 10 plates"
                value={form.quantity}
                onChange={handleChange}
                required
                maxLength={100}
              />
            </div>

            <div className="donate-field">
              <label htmlFor="location">Pickup location</label>
              <input
                id="location"
                type="text"
                name="location"
                placeholder="Enter the pickup address or area"
                value={form.location}
                onChange={handleChange}
                required
                maxLength={200}
              />
            </div>

            <div className="donate-note">
              <span>🌱</span>
              <p>Your donation will be listed as available for NGOs to request.</p>
            </div>

            <button
              type="submit"
              className="donate-submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Submitting donation..." : "Donate food  →"}
            </button>

            <p className="donate-privacy">
              Thank you for helping reduce food waste. 💚
            </p>
          </form>
        </div>
      </section>
    </main>
  );
}