"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  onSnapshot,
  deleteDoc,
  doc,
  getDoc,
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

export default function AdminPage() {
  const router = useRouter();

  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(true);

  const [foods, setFoods] = useState<FoodDonation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  // Check whether the logged-in user is an admin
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

        if (role !== "admin") {
          if (role === "donor" || role === "restaurant") {
            router.replace("/donor");
          } else if (role === "ngo") {
            router.replace("/ngo");
          } else {
            router.replace("/login");
          }

          return;
        }

        setIsAdmin(true);
      } catch (err) {
        console.error("Admin access check failed:", err);
        router.replace("/login");
      } finally {
        setCheckingAccess(false);
      }
    });

    return () => unsubscribe();
  }, [router]);

  // Load donations only after admin access is confirmed
  useEffect(() => {
    if (!isAdmin) return;

    const unsubscribe = onSnapshot(
      collection(db, "foods"),
      (snapshot) => {
        const data = snapshot.docs.map((item) => ({
          id: item.id,
          ...(item.data() as Omit<FoodDonation, "id">),
        }));

        setFoods(data);
        setLoading(false);
        setError("");
      },
      (err) => {
        console.error("Error loading donations:", err);
        setError(
          "Could not load donations. Please check your connection and try again."
        );
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [isAdmin]);

  const deleteDonation = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this donation?"
    );

    if (!confirmed || deletingId) return;

    try {
      setDeletingId(id);
      setError("");
      setSuccess("");

      await deleteDoc(doc(db, "foods", id));

      setSuccess("Donation deleted successfully.");
    } catch (err) {
      console.error("Error deleting donation:", err);
      setError("Could not delete the donation. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  const totalDonations = foods.length;

  const requestedPickups = foods.filter(
    (food) => food.status === "Requested"
  ).length;

  const availableDonations = foods.filter(
    (food) => (food.status ?? "Available") === "Available"
  ).length;

  const filteredFoods = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return foods.filter((food) => {
      const status = food.status ?? "Available";

      const matchesFilter = filter === "All" || status === filter;

      const matchesSearch = [
        food.foodName,
        food.location,
        food.quantity,
        food.organizationName,
        food.donorName,
        food.donorType,
      ].some((value) =>
        String(value ?? "").toLowerCase().includes(searchText)
      );

      return matchesFilter && matchesSearch;
    });
  }, [foods, filter, search]);

  // Do not show the dashboard while checking access
  if (checkingAccess || !isAdmin) {
    return (
      <main className="admin-page">
        <div className="admin-empty-state">
          <span>🔒</span>
          <h3>Checking access...</h3>
          <p>Please wait.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <section className="admin-hero">
        <div>
          <span className="admin-eyebrow">FOODBRIDGE · MANAGEMENT</span>
          <h1>Admin Dashboard</h1>
          <p>
            Monitor food donations, track pickup requests, and keep the
            FoodBridge community running smoothly.
          </p>
        </div>

        <div className="admin-hero-icon" aria-hidden="true">
          <span>📊</span>
        </div>
      </section>

      <section className="admin-stats">
        <article className="admin-stat-card">
          <div className="admin-stat-top">
            <span className="admin-stat-icon">📦</span>
            <span className="admin-stat-label">All records</span>
          </div>
          <p>Total Donations</p>
          <h2>{loading ? "—" : totalDonations}</h2>
        </article>

        <article className="admin-stat-card">
          <div className="admin-stat-top">
            <span className="admin-stat-icon">🚚</span>
            <span className="admin-stat-label">Pickup activity</span>
          </div>
          <p>Requested Pickups</p>
          <h2>{loading ? "—" : requestedPickups}</h2>
        </article>

        <article className="admin-stat-card">
          <div className="admin-stat-top">
            <span className="admin-stat-icon">🥗</span>
            <span className="admin-stat-label">Ready to collect</span>
          </div>
          <p>Available Donations</p>
          <h2>{loading ? "—" : availableDonations}</h2>
        </article>
      </section>

      <section className="admin-management">
        <div className="admin-heading">
          <div>
            <span className="admin-section-label">DONATION CONTROL</span>
            <h2>Manage donations</h2>
            <p>
              Search and review food donations from all organisations.
            </p>
          </div>

          <span className="admin-record-count">
            {loading ? "Loading..." : `${filteredFoods.length} records`}
          </span>
        </div>

        <div className="admin-toolbar">
          <div className="admin-search-wrap">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              placeholder="Search food, location, organisation or donor type..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search donations"
            />
          </div>

          <div className="admin-filters" aria-label="Filter donations">
            {["All", "Available", "Requested"].map((status) => (
              <button
                key={status}
                type="button"
                className={`admin-filter-button ${
                  filter === status ? "active" : ""
                }`}
                onClick={() => setFilter(status)}
                aria-pressed={filter === status}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {success && (
          <p className="admin-feedback admin-success" role="status">
            ✓ {success}
          </p>
        )}

        {error && (
          <p className="admin-feedback admin-error" role="alert">
            {error}
          </p>
        )}

        {loading ? (
          <div className="admin-empty-state">
            <span>🌿</span>
            <h3>Loading donations...</h3>
            <p>Getting the latest information from Firebase.</p>
          </div>
        ) : foods.length === 0 ? (
          <div className="admin-empty-state">
            <span>📦</span>
            <h3>No donations yet</h3>
            <p>Food donations will appear here when food donors add them.</p>
          </div>
        ) : filteredFoods.length === 0 ? (
          <div className="admin-empty-state">
            <span>🔎</span>
            <h3>No matching donations</h3>
            <p>Try another search term or select a different status filter.</p>
            <button
              type="button"
              className="admin-reset-button"
              onClick={() => {
                setSearch("");
                setFilter("All");
              }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="admin-donation-grid">
            {filteredFoods.map((food) => {
              const status = food.status ?? "Available";
              const isRequested = status === "Requested";

              return (
                <article className="admin-donation-card" key={food.id}>
                  <div className="admin-donation-top">
                    <span className="admin-food-icon">🥗</span>
                    <span
                      className={`admin-status ${
                        isRequested ? "requested" : "available"
                      }`}
                    >
                      <span className="admin-status-dot"></span>
                      {status}
                    </span>
                  </div>

                  <h3>{food.foodName || "Unnamed donation"}</h3>

                  <div className="admin-detail-row">
                    <span>Quantity</span>
                    <strong>{food.quantity || "Not provided"}</strong>
                  </div>

                  <div className="admin-detail-row">
                    <span>Location</span>
                    <strong>{food.location || "Not provided"}</strong>
                  </div>

                  <div className="admin-detail-row">
                    <span>Donor Organisation</span>
                    <strong>
                      {food.organizationName ||
                        food.donorName ||
                        "Food Donor"}
                    </strong>
                  </div>

                  <div className="admin-detail-row">
                    <span>Donor Type</span>
                    <strong>{formatDonorType(food.donorType)}</strong>
                  </div>

                  <button
                    type="button"
                    className="admin-delete-button"
                    onClick={() => deleteDonation(food.id)}
                    disabled={deletingId !== null}
                  >
                    {deletingId === food.id
                      ? "Deleting..."
                      : "🗑 Delete donation"}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <footer className="admin-footer">
        <span>🌿 FoodBridge Admin</span>
        <p>Managing donations for a better-connected community.</p>
      </footer>
    </main>
  );
}