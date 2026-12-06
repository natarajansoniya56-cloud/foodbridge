"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

interface FoodDonation {
  id: string;
  foodName: string;
  quantity: string;
  location: string;
  status?: string;
  donorName?: string;
  organizationName?: string;
  donorType?: string;
}

function formatDonorType(type?: string) {
  if (!type) return "Food Donor";

  return type
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function ListFoodPage() {
  const router = useRouter();

  const [role, setRole] = useState("");
  const [checkingAccess, setCheckingAccess] = useState(true);

  const [foods, setFoods] = useState<FoodDonation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [requestingId, setRequestingId] = useState<string | null>(null);
  const [filter, setFilter] = useState("All");

  // Fetch food donations
  const fetchFoods = useCallback(async () => {
    try {
      setError("");

      const querySnapshot = await getDocs(collection(db, "foods"));

      const data = querySnapshot.docs.map((item) => ({
        id: item.id,
        ...(item.data() as Omit<FoodDonation, "id">),
      }));

      setFoods(data);
    } catch (error) {
      console.error("Error fetching foods:", error);
      setError("We couldn't load the donations. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Verify the user's role before displaying food listings
  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!active) return;

      setCheckingAccess(true);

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
        const userRole = userData.role;

        if (
          userRole !== "donor" &&
          userRole !== "restaurant" &&
          userRole !== "ngo" &&
          userRole !== "admin"
        ) {
          router.replace("/login");
          return;
        }

        setRole(userRole);

        await fetchFoods();
      } catch (error) {
        if (!active) return;

        console.error("Error checking food listing access:", error);
        setError("Could not verify your account. Please try again.");
        setLoading(false);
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
  }, [router, fetchFoods]);

  // NGO pickup request
  const requestPickup = async (id: string) => {
    if (role !== "ngo") {
      alert("Only NGO accounts can request food pickups.");
      return;
    }

    try {
      setRequestingId(id);

      await updateDoc(doc(db, "foods", id), {
        status: "Requested",
      });

      await fetchFoods();

      alert("Pickup requested successfully! 💚");
    } catch (error) {
      console.error("Error requesting pickup:", error);
      alert("Failed to request pickup. Please try again.");
    } finally {
      setRequestingId(null);
    }
  };

  // Admin delete donation
  const deleteDonation = async (id: string) => {
    if (role !== "admin") {
      alert("Only administrators can delete donations.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this donation? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      await deleteDoc(doc(db, "foods", id));

      await fetchFoods();

      alert("Donation deleted successfully.");
    } catch (error) {
      console.error("Error deleting donation:", error);
      alert("Failed to delete donation. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  const availableCount = foods.filter(
    (food) => (food.status || "Available") === "Available"
  ).length;

  const requestedCount = foods.filter(
    (food) => food.status === "Requested"
  ).length;

  const filteredFoods = foods.filter((food) => {
    const status = food.status || "Available";
    return filter === "All" || status === filter;
  });

  // Wait until access is verified
  if (checkingAccess) {
    return (
      <main className="food-list-page">
        <div className="food-list-shell">
          <div className="food-list-empty">
            <span className="food-list-empty-icon">🔒</span>
            <h3>Checking access...</h3>
            <p>Please wait while we verify your account.</p>
          </div>
        </div>
      </main>
    );
  }

  if (!role) return null;

  return (
    <main className="food-list-page">
      <div className="food-list-shell">
        <section className="food-list-hero">
          <div className="food-list-hero-content">
            <span className="food-list-eyebrow">
              🌱 GOOD FOOD, GOOD PURPOSE
            </span>

            <h1>
              Discover food.
              <br />
              Share hope.
            </h1>

            <p>
              Explore food donations shared by restaurants, marriage halls,
              hostels and other organisations in your community.
              Request a pickup and help make sure good food reaches people
              who need it.
            </p>
          </div>

          <div className="food-list-hero-art" aria-hidden="true">
            <span>🥗</span>
            <div>💚</div>
          </div>
        </section>

        <section className="food-list-stats">
          <article className="food-list-stat">
            <span>🍱</span>
            <div>
              <p>Total Donations</p>
              <strong>{loading ? "—" : foods.length}</strong>
            </div>
          </article>

          <article className="food-list-stat">
            <span>🌿</span>
            <div>
              <p>Available</p>
              <strong>{loading ? "—" : availableCount}</strong>
            </div>
          </article>

          <article className="food-list-stat">
            <span>🤝</span>
            <div>
              <p>Pickup Requested</p>
              <strong>{loading ? "—" : requestedCount}</strong>
            </div>
          </article>
        </section>

        <section className="food-list-content">
          <div className="food-list-heading">
            <div>
              <span className="food-list-section-label">
                FROM OUR COMMUNITY
              </span>
              <h2>Food Donations</h2>
              <p>Find available food and track pickup requests.</p>
            </div>

            <button
              type="button"
              className="food-list-refresh"
              onClick={() => {
                setLoading(true);
                void fetchFoods();
              }}
              disabled={
                loading || deletingId !== null || requestingId !== null
              }
            >
              ↻ Refresh
            </button>
          </div>

          <div className="food-list-filters" aria-label="Filter donations">
            {["All", "Available", "Requested"].map((option) => (
              <button
                type="button"
                key={option}
                className={`food-list-filter ${
                  filter === option ? "active" : ""
                }`}
                onClick={() => setFilter(option)}
                aria-pressed={filter === option}
              >
                {option === "All"
                  ? "All Donations"
                  : option === "Available"
                    ? "Available"
                    : "Pickup Requested"}
              </button>
            ))}
          </div>

          {error && (
            <div className="food-list-error" role="alert">
              <p>{error}</p>
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  void fetchFoods();
                }}
              >
                Try again
              </button>
            </div>
          )}

          {loading ? (
            <div className="food-list-empty">
              <span className="food-list-empty-icon">🌿</span>
              <h3>Finding food donations...</h3>
              <p>Please wait while we load the latest listings.</p>
            </div>
          ) : !error && filteredFoods.length === 0 ? (
            <div className="food-list-empty">
              <span className="food-list-empty-icon">
                {foods.length === 0 ? "🍽️" : "🔎"}
              </span>

              <h3>
                {foods.length === 0
                  ? "No donations yet"
                  : "No donations in this category"}
              </h3>

              <p>
                {foods.length === 0
                  ? "New food donations will appear here when food donors share them."
                  : "Try another filter to see more food donations."}
              </p>

              {filter !== "All" && (
                <button
                  type="button"
                  className="food-list-action"
                  onClick={() => setFilter("All")}
                >
                  View All Donations
                </button>
              )}
            </div>
          ) : !error ? (
            <div className="food-list-grid">
              {filteredFoods.map((food) => {
                const status = food.status || "Available";
                const isRequested = status === "Requested";

                return (
                  <article className="food-list-card" key={food.id}>
                    <div className="food-list-card-top">
                      <span className="food-list-food-icon">🍲</span>

                      <span
                        className={`food-list-status ${
                          isRequested ? "requested" : "available"
                        }`}
                      >
                        <span className="food-list-status-dot" />
                        {isRequested
                          ? "Pickup Requested"
                          : "Available"}
                      </span>
                    </div>

                    <h3>{food.foodName}</h3>

                    <p className="food-list-card-description">
                      Shared with care through FoodBridge.
                    </p>

                    <div className="food-list-detail">
                      <span>📦</span>
                      <div>
                        <small>Quantity</small>
                        <p>{food.quantity}</p>
                      </div>
                    </div>

                    <div className="food-list-detail">
                      <span>📍</span>
                      <div>
                        <small>Pickup Location</small>
                        <p>{food.location}</p>
                      </div>
                    </div>

                    <div className="food-list-detail">
                      <span>🏢</span>
                      <div>
                        <small>Donor Organisation</small>
                        <p>
                          {food.organizationName ||
                            food.donorName ||
                            "Food Donor"}
                        </p>
                      </div>
                    </div>

                    <div className="food-list-detail">
                      <span>🌱</span>
                      <div>
                        <small>Donor Type</small>
                        <p>{formatDonorType(food.donorType)}</p>
                      </div>
                    </div>

                    <div className="food-list-actions">
                      {role === "ngo" && !isRequested && (
                        <button
                          type="button"
                          className="food-list-action"
                          onClick={() => void requestPickup(food.id)}
                          disabled={
                            requestingId !== null || deletingId !== null
                          }
                        >
                          {requestingId === food.id
                            ? "Requesting..."
                            : "🚚 Request Pickup"}
                        </button>
                      )}

                      {isRequested && (
                        <div className="food-list-requested-note">
                          ✓ Pickup has been requested
                        </div>
                      )}

                      {role === "admin" && (
                        <button
                          type="button"
                          className="food-list-delete"
                          onClick={() => void deleteDonation(food.id)}
                          disabled={
                            deletingId !== null || requestingId !== null
                          }
                        >
                          {deletingId === food.id
                            ? "Deleting..."
                            : "🗑 Delete"}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : null}
        </section>

        <section className="food-list-tip">
          <span>💚</span>
          <p>
            <strong>Good food should never go to waste.</strong>{" "}
            Every successful connection between a donor and an NGO can help
            someone in your community.
          </p>
        </section>
      </div>
    </main>
  );
}