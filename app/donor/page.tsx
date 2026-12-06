
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

type Food = {
  id: string;
  foodName: string;
  quantity: string;
  location: string;
  status: string;
};

export default function DonorPage() {
  const [foods, setFoods] = useState<Food[]>([]);
  const [organizationName, setOrganizationName] = useState("Food Donor");
  const [donorType, setDonorType] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let unsubscribeFoods: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setError("Please log in to view your donations.");
        setLoading(false);
        return;
      }

      try {
        const userDoc = await getDoc(doc(db, "users", user.uid));

        if (userDoc.exists()) {
          const userData = userDoc.data();

          setOrganizationName(
            userData.organizationName || userData.name || "Food Donor"
          );
          setDonorType(userData.donorType || "restaurant");
        }

        const foodsQuery = query(
          collection(db, "foods"),
          where("donorId", "==", user.uid)
        );

        unsubscribeFoods = onSnapshot(
          foodsQuery,
          (snapshot) => {
            const data = snapshot.docs
              .map((foodDoc) => ({
                id: foodDoc.id,
                ...(foodDoc.data() as Omit<Food, "id">),
              }))
              .filter(
                (food) =>
                  food.status === "Available" ||
                  food.status === "Requested"
              );

            setFoods(data);
            setLoading(false);
            setError("");
          },
          (err) => {
            console.error("Error loading donor donations:", err);
            setError("Could not load your donations. Please try again.");
            setLoading(false);
          }
        );
      } catch (err) {
        console.error("Error loading donor profile:", err);
        setError("Could not load your donor profile.");
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      unsubscribeFoods?.();
    };
  }, []);

  const availableCount = foods.filter(
    (food) => food.status === "Available"
  ).length;

  const requestedCount = foods.filter(
    (food) => food.status === "Requested"
  ).length;

  const formattedDonorType = donorType
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

  return (
    <main className="restaurant-page">
      <div className="restaurant-shell">
        <section className="restaurant-hero">
          <div>
            <span className="restaurant-eyebrow">
              🌿 YOUR IMPACT STARTS HERE
            </span>

            <h1>Food Donor Dashboard</h1>

            <p>
              Welcome, {organizationName}! Share your surplus food,
              track donations and help NGOs collect meals for people in need.
            </p>

            {donorType && (
              <p>
                <strong>Organisation type:</strong> {formattedDonorType}
              </p>
            )}

            <Link href="/donate" className="restaurant-primary-link">
              <span>＋</span> Donate Surplus Food
            </Link>
          </div>

          <div className="restaurant-hero-art" aria-hidden="true">
            <span className="restaurant-plate">🍲</span>
            <span className="restaurant-leaf">🌿</span>
            <span className="restaurant-heart">💚</span>
          </div>
        </section>

        <section className="restaurant-stats">
          <article className="restaurant-stat-card">
            <div className="restaurant-stat-icon">🍱</div>
            <div>
              <p>Total Active Donations</p>
              <strong>{loading ? "—" : foods.length}</strong>
            </div>
          </article>

          <article className="restaurant-stat-card">
            <div className="restaurant-stat-icon available-icon">🌱</div>
            <div>
              <p>Available for Pickup</p>
              <strong>{loading ? "—" : availableCount}</strong>
            </div>
          </article>

          <article className="restaurant-stat-card">
            <div className="restaurant-stat-icon requested-icon">🤝</div>
            <div>
              <p>Pickup Requested</p>
              <strong>{loading ? "—" : requestedCount}</strong>
            </div>
          </article>
        </section>

        <section className="restaurant-donations">
          <div className="restaurant-section-heading">
            <div>
              <span className="restaurant-section-label">
                YOUR CONTRIBUTION
              </span>
              <h2>My Donations</h2>
              <p>Track the food donations submitted by your organisation.</p>
            </div>

            <Link href="/donate" className="restaurant-secondary-link">
              + Add Donation
            </Link>
          </div>

          {error && (
            <div className="restaurant-message restaurant-error" role="alert">
              {error}
            </div>
          )}

          {loading ? (
            <div className="restaurant-message">
              <span className="restaurant-loader">🌿</span>
              <p>Loading your donations...</p>
            </div>
          ) : foods.length === 0 ? (
            <div className="restaurant-empty">
              <span>🍽️</span>
              <h3>Your donation journey starts here!</h3>
              <p>
                You haven't made any active donations yet.
                Share surplus food to help people in need.
              </p>
              <Link href="/donate" className="restaurant-primary-link">
                Donate Your First Meal →
              </Link>
            </div>
          ) : (
            <div className="restaurant-food-grid">
              {foods.map((food) => (
                <article className="restaurant-food-card" key={food.id}>
                  <div className="restaurant-food-top">
                    <span className="restaurant-food-emoji">🥗</span>

                    <span
                      className={`restaurant-status ${
                        food.status === "Requested"
                          ? "status-requested"
                          : "status-available"
                      }`}
                    >
                      <span className="restaurant-status-dot" />
                      {food.status === "Requested"
                        ? "Pickup Requested"
                        : "Available"}
                    </span>
                  </div>

                  <h3>{food.foodName}</h3>

                  <div className="restaurant-food-detail">
                    <span>📦</span>
                    <div>
                      <small>Quantity</small>
                      <p>{food.quantity}</p>
                    </div>
                  </div>

                  <div className="restaurant-food-detail">
                    <span>📍</span>
                    <div>
                      <small>Pickup Location</small>
                      <p>{food.location}</p>
                    </div>
                  </div>

                  <div className="restaurant-food-footer">
                    <span>{organizationName}</span>
                    <span aria-label="Food donation">💚</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="restaurant-bottom-tip">
          <span>💡</span>
          <p>
            <strong>A little food can make a big difference.</strong>
            {" "}Donate good surplus food and help reduce food waste in your community.
          </p>
        </section>
      </div>
    </main>
  );
}
