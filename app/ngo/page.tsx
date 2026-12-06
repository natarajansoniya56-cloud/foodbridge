"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  onAuthStateChanged,
} from "firebase/auth";
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  query,
  where,
  getDoc,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import Link from "next/link";

type Food = {
  id: string;
  foodName: string;
  quantity: string | number;
  location: string;
  status: string;
  donorName?: string;
  organizationName?: string;
  donorType?: string;
};

function formatDonorType(type?: string) {
  if (!type) return "Food Donor";

  return type
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function NGOPage() {
  const router = useRouter();

  const [isNGO, setIsNGO] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(true);

  const [foods, setFoods] = useState<Food[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [requestingId, setRequestingId] = useState<string | null>(null);

  // Check whether the logged-in user is an NGO
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.replace("/login");
        return;
      }

      try {
        const userDoc = await getDoc(doc(db, "users", user.uid));

        if (!userDoc.exists()) {
          router.replace("/login");
          return;
        }

        const role = userDoc.data().role;

        if (role !== "ngo") {
          if (role === "admin") {
            router.replace("/admin");
          } else if (role === "donor" || role === "restaurant") {
            router.replace("/donor");
          } else {
            router.replace("/login");
          }

          return;
        }

        setIsNGO(true);
      } catch (err) {
        console.error("NGO access check failed:", err);
        router.replace("/login");
      } finally {
        setCheckingAccess(false);
      }
    });

    return () => unsubscribe();
  }, [router]);

  // Load available donations only after NGO access is confirmed
  useEffect(() => {
    if (!isNGO) return;

    const availableFoodsQuery = query(
      collection(db, "foods"),
      where("status", "==", "Available")
    );

    const unsubscribe = onSnapshot(
      availableFoodsQuery,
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
        console.error("Error loading food donations:", err);
        setError("Could not load food donations. Please try again.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [isNGO]);

  const handleRequestPickup = async (foodId: string) => {
    if (requestingId) return;

    try {
      setRequestingId(foodId);
      setError("");
      setSuccess("");

      await updateDoc(doc(db, "foods", foodId), {
        status: "Requested",
      });

      setSuccess("Pickup requested successfully!");
    } catch (err) {
      console.error("Error requesting food pickup:", err);
      setError("Could not request pickup. Please try again.");
    } finally {
      setRequestingId(null);
    }
  };

  // Do not display the NGO dashboard while checking access
  if (checkingAccess || !isNGO) {
    return (
      <main className="ngo-page">
        <div className="ngo-state-card">
          <span className="ngo-loading-icon">🔒</span>
          <h3>Checking access...</h3>
          <p>Please wait.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="ngo-page">
      <section className="ngo-hero">
        <div className="ngo-hero-content">
          <span className="ngo-eyebrow">FOODBRIDGE · NGO PORTAL</span>
          <h1>Good food deserves a good home.</h1>
          <p>
            Discover available food donations, request pickups, and help
            your community get the food it needs.
          </p>

          <div className="ngo-hero-actions">
            <a href="#available-food" className="ngo-primary-link">
              Explore donations
            </a>
            <Link href="/list-food" className="ngo-secondary-link">
              View food listings
            </Link>
          </div>
        </div>

        <div className="ngo-hero-art" aria-hidden="true">
          <div className="ngo-art-circle">
            <span>🌱</span>
          </div>
          <div className="ngo-art-note">
            <span>🤝</span>
            <div>
              <strong>Food with purpose</strong>
              <small>Less waste, more care</small>
            </div>
          </div>
        </div>
      </section>

      <section className="ngo-stats">
        <div className="ngo-stat-card">
          <span className="ngo-stat-icon">🥗</span>
          <div>
            <p>Available donations</p>
            <h2>{loading ? "—" : foods.length}</h2>
          </div>
        </div>

        <div className="ngo-stat-card">
          <span className="ngo-stat-icon">💚</span>
          <div>
            <p>Your mission</p>
            <h2>Feed more</h2>
          </div>
        </div>

        <div className="ngo-stat-card">
          <span className="ngo-stat-icon">♻️</span>
          <div>
            <p>Your impact</p>
            <h2>Waste less</h2>
          </div>
        </div>
      </section>

      <section className="ngo-list-section" id="available-food">
        <div className="ngo-section-heading">
          <div>
            <span className="ngo-section-label">MAKE A DIFFERENCE</span>
            <h2>Available food donations</h2>
            <p>Choose a donation and request a pickup for your NGO.</p>
          </div>

          <span className="ngo-count">
            {loading ? "Loading..." : `${foods.length} available`}
          </span>
        </div>

        {success && (
          <p className="ngo-feedback ngo-success" role="status">
            ✓ {success}
          </p>
        )}

        {error && (
          <p className="ngo-feedback ngo-error" role="alert">
            {error}
          </p>
        )}

        {loading ? (
          <div className="ngo-state-card">
            <span className="ngo-loading-icon">🌿</span>
            <h3>Finding available donations...</h3>
            <p>Please wait while we load the latest food listings.</p>
          </div>
        ) : foods.length === 0 ? (
          <div className="ngo-state-card">
            <span className="ngo-loading-icon">🍃</span>
            <h3>No donations available right now</h3>
            <p>
              New donations will appear here automatically when food
              donors add them.
            </p>
            <Link href="/list-food" className="ngo-empty-link">
              Check all food listings
            </Link>
          </div>
        ) : (
          <div className="ngo-food-grid">
            {foods.map((food) => (
              <article className="ngo-food-card" key={food.id}>
                <div className="ngo-food-top">
                  <span className="ngo-food-icon">🥗</span>
                  <span className="ngo-available-badge">
                    <span className="ngo-status-dot"></span>
                    Available
                  </span>
                </div>

                <h3>{food.foodName}</h3>
                <p className="ngo-food-description">
                  A food donation ready to make a difference in your community.
                </p>

                <div className="ngo-food-details">
                  <div>
                    <span>Quantity</span>
                    <strong>{food.quantity}</strong>
                  </div>
                  <div>
                    <span>Pickup location</span>
                    <strong>{food.location}</strong>
                  </div>
                </div>

                <div className="ngo-food-details">
                  <div>
                    <span>Donor organisation</span>
                    <strong>
                      {food.organizationName ||
                        food.donorName ||
                        "Food Donor"}
                    </strong>
                  </div>
                  <div>
                    <span>Donor type</span>
                    <strong>{formatDonorType(food.donorType)}</strong>
                  </div>
                </div>

                <button
                  type="button"
                  className="ngo-request-button"
                  onClick={() => handleRequestPickup(food.id)}
                  disabled={requestingId !== null}
                >
                  {requestingId === food.id
                    ? "Requesting pickup..."
                    : "Request pickup →"}
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer className="ngo-footer">
        <span>🌿 FoodBridge</span>
        <p>Connecting good food with people who need it.</p>
      </footer>
    </main>
  );
}