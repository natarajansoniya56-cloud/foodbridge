"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  onSnapshot,
  doc,
  query,
  where,
  getDoc,
  runTransaction,
  serverTimestamp,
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
  requestedBy?: string;
  ngoName?: string;
};

export default function NGOPage() {
  const router = useRouter();

  const [isNGO, setIsNGO] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(true);

  const [foods, setFoods] = useState<Food[]>([]);
  const [myRequests, setMyRequests] = useState<Food[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [requestingId, setRequestingId] =
    useState<string | null>(null);

  const [ngoName, setNgoName] = useState("");
  const [userId, setUserId] = useState("");

  // Verify NGO account
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.replace("/login");
        return;
      }

      try {
        const userDoc = await getDoc(
          doc(db, "users", user.uid)
        );

        if (!userDoc.exists()) {
          router.replace("/login");
          return;
        }

        const userData = userDoc.data();

        if (userData.role !== "ngo") {
          if (userData.role === "admin") {
            router.replace("/admin");
          } else {
            router.replace("/donor");
          }

          return;
        }

        setUserId(user.uid);

        setNgoName(
          userData.organizationName ||
          userData.name ||
          user.displayName ||
          "NGO"
        );

        setIsNGO(true);
      } catch (err) {
        console.error(err);
        setError("Could not verify NGO account.");
      } finally {
        setCheckingAccess(false);
      }
    });

    return () => unsubscribe();
  }, [router]);

  // Load available donations
  useEffect(() => {
    if (!isNGO) return;

    const foodsQuery = query(
      collection(db, "foods"),
      where("status", "==", "Available")
    );

    const unsubscribe = onSnapshot(
      foodsQuery,
      (snapshot) => {
        const data = snapshot.docs.map((foodDoc) => ({
          id: foodDoc.id,
          ...(foodDoc.data() as Omit<Food, "id">),
        }));

        setFoods(data);
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setError("Could not load available donations.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [isNGO]);

  // Load this NGO's requests
  useEffect(() => {
    if (!userId) return;

    const requestsQuery = query(
      collection(db, "foods"),
      where("requestedBy", "==", userId)
    );

    const unsubscribe = onSnapshot(
      requestsQuery,
      (snapshot) => {
        const data = snapshot.docs.map((foodDoc) => ({
          id: foodDoc.id,
          ...(foodDoc.data() as Omit<Food, "id">),
        }));

        setMyRequests(data);
      },
      (err) => {
        console.error(err);
        setError("Could not load your pickup requests.");
      }
    );

    return () => unsubscribe();
  }, [userId]);

  // Request pickup using Firestore transaction
  const handleRequestPickup = async (foodId: string) => {
    if (!userId || requestingId) return;

    try {
      setRequestingId(foodId);
      setError("");
      setSuccess("");

      await runTransaction(db, async (transaction) => {
        const foodRef = doc(db, "foods", foodId);

        const foodSnapshot = await transaction.get(foodRef);

        if (!foodSnapshot.exists()) {
          throw new Error("Donation no longer exists.");
        }

        if (foodSnapshot.data().status !== "Available") {
          throw new Error(
            "Sorry! Another NGO has already requested this food."
          );
        }

        transaction.update(foodRef, {
          status: "Requested",
          requestedBy: userId,
          ngoName: ngoName,
          requestedAt: serverTimestamp(),
        });
      });

      setSuccess("Pickup requested successfully!");
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Could not request pickup."
      );
    } finally {
      setRequestingId(null);
    }
  };

  // Cancel pickup request
  const handleCancelRequest = async (foodId: string) => {
    if (!userId || requestingId) return;

    try {
      setRequestingId(foodId);
      setError("");
      setSuccess("");

      await runTransaction(db, async (transaction) => {
        const foodRef = doc(db, "foods", foodId);

        const foodSnapshot = await transaction.get(foodRef);

        if (!foodSnapshot.exists()) {
          throw new Error("Donation not found.");
        }

        const food = foodSnapshot.data();

        if (
          food.status !== "Requested" ||
          food.requestedBy !== userId
        ) {
          throw new Error("You cannot cancel this request.");
        }

        transaction.update(foodRef, {
          status: "Cancelled",
          cancelledAt: serverTimestamp(),
        });
      });

      setSuccess("Pickup request cancelled successfully!");
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Could not cancel request."
      );
    } finally {
      setRequestingId(null);
    }
  };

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
          <span className="ngo-eyebrow">
            FOODBRIDGE · NGO PORTAL
          </span>

          <h1>Good food deserves a good home.</h1>

          <p>
            Discover food donations, request pickups and
            support your community.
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

        <div className="ngo-hero-art">
          <div className="ngo-art-circle">
            <span>🌱</span>
          </div>
        </div>
      </section>

      {success && (
        <p className="ngo-feedback ngo-success">
          ✓ {success}
        </p>
      )}

      {error && (
        <p className="ngo-feedback ngo-error">
          {error}
        </p>
      )}

      {/* AVAILABLE DONATIONS */}

      <section className="ngo-list-section" id="available-food">

        <div className="ngo-section-heading">
          <div>
            <span className="ngo-section-label">
              MAKE A DIFFERENCE
            </span>

            <h2>Available food donations</h2>

            <p>Choose a donation and request a pickup.</p>
          </div>

          <span className="ngo-count">
            {loading ? "Loading..." : `${foods.length} available`}
          </span>
        </div>

        {loading ? (
          <div className="ngo-state-card">
            <h3>Finding available donations...</h3>
          </div>
        ) : foods.length === 0 ? (
          <div className="ngo-state-card">
            <span>🍃</span>
            <h3>No donations available right now</h3>
            <p>New donations will appear here automatically.</p>
          </div>
        ) : (
          <div className="ngo-food-grid">

            {foods.map((food) => (
              <article className="ngo-food-card" key={food.id}>

                <div className="ngo-food-top">
                  <span className="ngo-food-icon">🥗</span>

                  <span className="ngo-available-badge">
                    Available
                  </span>
                </div>

                <h3>{food.foodName}</h3>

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
                </div>

                <button
                  type="button"
                  className="ngo-request-button"
                  onClick={() => handleRequestPickup(food.id)}
                  disabled={requestingId !== null}
                >
                  {requestingId === food.id
                    ? "Requesting..."
                    : "Request pickup →"}
                </button>

              </article>
            ))}

          </div>
        )}

      </section>

      {/* MY REQUESTS */}

      <section className="ngo-list-section">

        <div className="ngo-section-heading">
          <div>
            <span className="ngo-section-label">
              TRACK YOUR PICKUPS
            </span>

            <h2>My Pickup Requests</h2>

            <p>Manage your requested food donations.</p>
          </div>
        </div>

        {myRequests.length === 0 ? (
          <div className="ngo-state-card">
            <span>📦</span>
            <h3>No pickup requests yet</h3>
            <p>Your requested donations will appear here.</p>
          </div>
        ) : (
          <div className="ngo-food-grid">

            {myRequests.map((food) => (
              <article className="ngo-food-card" key={food.id}>

                <h3>{food.foodName}</h3>

                <div className="ngo-food-details">
                  <div>
                    <span>Quantity</span>
                    <strong>{food.quantity}</strong>
                  </div>

                  <div>
                    <span>Status</span>
                    <strong>{food.status}</strong>
                  </div>
                </div>

                <p>Pickup location: {food.location}</p>

                {food.status === "Requested" && (
                  <button
                    type="button"
                    className="ngo-request-button"
                    onClick={() => handleCancelRequest(food.id)}
                    disabled={requestingId !== null}
                  >
                    {requestingId === food.id
                      ? "Cancelling..."
                      : "Cancel request"}
                  </button>
                )}

                {food.status === "Collected" && (
                  <p>✓ Food successfully collected!</p>
                )}

                {food.status === "Cancelled" && (
                  <p>Request cancelled.</p>
                )}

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