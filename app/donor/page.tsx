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
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

import { auth, db } from "@/lib/firebase";

type Food = {
  id: string;
  foodName: string;
  quantity: string;
  location: string;
  status: string;
  ngoName?: string;
  requestedBy?: string;
  requestedAt?: any;
};

export default function DonorPage() {

  const [foods, setFoods] = useState<Food[]>([]);

  const [organizationName, setOrganizationName] =
    useState("Food Donor");

  const [donorType, setDonorType] = useState("");

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [updatingId, setUpdatingId] =
    useState<string | null>(null);

  useEffect(() => {

    let unsubscribeFoods: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(
      auth,
      async (user) => {

        if (!user) {
          setError("Please log in to view your donations.");
          setLoading(false);
          return;
        }

        try {

          const userDoc = await getDoc(
            doc(db, "users", user.uid)
          );

          if (!userDoc.exists()) {
            setError("Donor profile not found.");
            setLoading(false);
            return;
          }

          const userData = userDoc.data();

          if (
            userData.role !== "donor" &&
            userData.role !== "restaurant"
          ) {
            setError("You do not have donor access.");
            setLoading(false);
            return;
          }

          setOrganizationName(
            userData.organizationName ||
            userData.name ||
            "Food Donor"
          );

          setDonorType(userData.donorType || "restaurant");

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
              setError("Could not load your donations.");
              setLoading(false);
            }
          );

        } catch (err) {

          console.error(err);

          setError("Could not load your donor profile.");
          setLoading(false);
        }
      }
    );

    return () => {
      unsubscribeAuth();
      unsubscribeFoods?.();
    };

  }, []);

  // Mark donation as collected
  const handleMarkCollected = async (foodId: string) => {

    const user = auth.currentUser;

    if (!user || updatingId) return;

    try {

      setUpdatingId(foodId);
      setError("");

      const foodRef = doc(db, "foods", foodId);

      const foodSnapshot = await getDoc(foodRef);

      if (!foodSnapshot.exists()) {
        throw new Error("Donation not found.");
      }

      const food = foodSnapshot.data();

      if (
        food.donorId !== user.uid ||
        food.status !== "Requested"
      ) {
        throw new Error("This donation cannot be updated.");
      }

      await updateDoc(foodRef, {
        status: "Collected",
        collectedAt: serverTimestamp(),
      });

    } catch (err) {

      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Could not update pickup status."
      );

    } finally {
      setUpdatingId(null);
    }
  };

  const availableCount = foods.filter(
    (food) => food.status === "Available"
  ).length;

  const requestedCount = foods.filter(
    (food) => food.status === "Requested"
  ).length;

  const collectedCount = foods.filter(
    (food) => food.status === "Collected"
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
              track donations and help NGOs collect meals.
            </p>

            {donorType && (
              <p>
                <strong>Organisation type:</strong>{" "}
                {formattedDonorType}
              </p>
            )}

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

        {/* STATISTICS */}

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

        {/* DONATIONS */}

        <section className="restaurant-donations">

          <div className="restaurant-section-heading">

            <div>
              <span className="restaurant-section-label">
                YOUR CONTRIBUTION
              </span>

              <h2>My Donations</h2>

              <p>
                Track donations submitted by your organisation.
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
              <h3>Your donation journey starts here!</h3>
              <p>
                You haven't made any donations yet.
              </p>

              <Link
                href="/donate"
                className="restaurant-primary-link"
              >
                Donate Your First Meal →
              </Link>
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
                        <p>
                          {food.ngoName || "NGO information unavailable"}
                        </p>
                      </div>
                    </div>

                  )}

                  {food.status === "Requested" && (

                    <button
                      type="button"
                      className="ngo-request-button"
                      onClick={() =>
                        handleMarkCollected(food.id)
                      }
                      disabled={updatingId !== null}
                    >
                      {updatingId === food.id
                        ? "Updating..."
                        : "Mark as Collected ✓"}
                    </button>

                  )}

                  {food.status === "Collected" && (
                    <p>✓ Food successfully collected.</p>
                  )}

                  {food.status === "Cancelled" && (
                    <p>Pickup request cancelled.</p>
                  )}

                  <div className="restaurant-food-footer">
                    <span>{organizationName}</span>
                    <span>💚</span>
                  </div>

                </article>

              ))}

            </div>

          )}

        </section>

        <section className="restaurant-bottom-tip">
          <span>💡</span>
          <p>
            <strong>
              A little food can make a big difference.
            </strong>
            {" "}Donate good surplus food and reduce food waste.
          </p>
        </section>

      </div>

    </main>
  );
}