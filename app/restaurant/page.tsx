"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { onAuthStateChanged } from "firebase/auth";

import {
  collection,
  onSnapshot,
  query,
  where,
  doc,
  getDoc,
} from "firebase/firestore";

import { auth, db } from "@/lib/firebase";

type Food = {
  id: string;
  foodName: string;
  quantity: string;
  location: string;
  status: string;
  ngoName?: string;
};

export default function RestaurantPage() {

  const [foods, setFoods] = useState<Food[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [restaurantName, setRestaurantName] = useState("");

  useEffect(() => {

    let unsubscribeFoods: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(
      auth,
      async (user) => {

        if (!user) {
          setError("Please log in.");
          setLoading(false);
          return;
        }

        try {

          const userDoc = await getDoc(
            doc(db, "users", user.uid)
          );

          if (!userDoc.exists()) {
            throw new Error("Restaurant profile not found.");
          }

          const userData = userDoc.data();

          if (
            userData.role !== "restaurant" &&
            userData.role !== "donor"
          ) {
            throw new Error("Access denied.");
          }

          setRestaurantName(
            userData.organizationName ||
            userData.name ||
            "Restaurant"
          );

          const foodsQuery = query(
            collection(db, "foods"),
            where("donorId", "==", user.uid)
          );

          unsubscribeFoods = onSnapshot(
            foodsQuery,
            (snapshot) => {

              const data = snapshot.docs.map((foodDoc) => ({
                id: foodDoc.id,
                ...(foodDoc.data() as Omit<Food, "id">),
              }));

              setFoods(data);
              setLoading(false);
              setError("");
            },
            (err) => {
              console.error(err);
              setError("Could not load restaurant donations.");
              setLoading(false);
            }
          );

        } catch (err) {

          console.error(err);

          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
          );

          setLoading(false);
        }
      }
    );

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

  const collectedCount = foods.filter(
    (food) => food.status === "Collected"
  ).length;

  return (

    <main className="restaurant-page">

      <div className="restaurant-shell">

        <section className="restaurant-hero">

          <div>

            <span className="restaurant-eyebrow">
              🌿 YOUR IMPACT STARTS HERE
            </span>

            <h1>Restaurant Dashboard</h1>

            <p>
              Welcome, {restaurantName}! Track your food donations
              and see which NGOs request pickups.
            </p>

            <Link
              href="/donate"
              className="restaurant-primary-link"
            >
              ＋ Donate Surplus Food
            </Link>

          </div>

          <div className="restaurant-hero-art">
            <span className="restaurant-plate">🍲</span>
            <span className="restaurant-leaf">🌿</span>
            <span className="restaurant-heart">💚</span>
          </div>

        </section>

        <section className="restaurant-stats">

          <article className="restaurant-stat-card">
            <div className="restaurant-stat-icon">🍱</div>
            <div>
              <p>Total Donations</p>
              <strong>{loading ? "—" : foods.length}</strong>
            </div>
          </article>

          <article className="restaurant-stat-card">
            <div className="restaurant-stat-icon">🌱</div>
            <div>
              <p>Available</p>
              <strong>{loading ? "—" : availableCount}</strong>
            </div>
          </article>

          <article className="restaurant-stat-card">
            <div className="restaurant-stat-icon">🤝</div>
            <div>
              <p>Requested</p>
              <strong>{loading ? "—" : requestedCount}</strong>
            </div>
          </article>

          <article className="restaurant-stat-card">
            <div className="restaurant-stat-icon">✓</div>
            <div>
              <p>Collected</p>
              <strong>{loading ? "—" : collectedCount}</strong>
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

              <p>
                Monitor your food donation requests.
              </p>
            </div>

            <Link
              href="/donate"
              className="restaurant-secondary-link"
            >
              + Add Donation
            </Link>

          </div>

          {error && (
            <div className="restaurant-message restaurant-error">
              {error}
            </div>
          )}

          {loading ? (

            <div className="restaurant-message">
              Loading your donations...
            </div>

          ) : foods.length === 0 ? (

            <div className="restaurant-empty">
              <span>🍽️</span>
              <h3>No donations yet</h3>
              <p>Start sharing your surplus food.</p>
            </div>

          ) : (

            <div className="restaurant-food-grid">

              {foods.map((food) => (

                <article
                  className="restaurant-food-card"
                  key={food.id}
                >

                  <div className="restaurant-food-top">
                    <span className="restaurant-food-emoji">
                      🥗
                    </span>

                    <span
                      className={`restaurant-status ${
                        food.status === "Requested"
                          ? "status-requested"
                          : "status-available"
                      }`}
                    >
                      {food.status}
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

                  {food.status === "Requested" && (
                    <div className="restaurant-food-detail">
                      <span>🤝</span>
                      <div>
                        <small>Requested by NGO</small>
                        <p>{food.ngoName || "NGO"}</p>
                      </div>
                    </div>
                  )}

                  {food.status === "Collected" && (
                    <p>✓ Donation collected successfully.</p>
                  )}

                  {food.status === "Cancelled" && (
                    <p>Pickup request cancelled.</p>
                  )}

                  <div className="restaurant-food-footer">
                    <span>{restaurantName}</span>
                    <span>💚</span>
                  </div>

                </article>

              ))}

            </div>

          )}

        </section>

      </div>

    </main>
  );
}