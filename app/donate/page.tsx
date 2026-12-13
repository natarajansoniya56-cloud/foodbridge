"use client";

import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { collection, addDoc, doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

const LocationPicker = dynamic(
  () => import("@/components/LocationPicker"),
  {
    ssr: false,
    loading: () => <p>Loading map...</p>,
  }
);

interface Coordinates {
  latitude: number;
  longitude: number;
}

export default function DonatePage() {
  const router = useRouter();

  const [checkingAccess, setCheckingAccess] = useState(true);
  const [isDonor, setIsDonor] = useState(false);

  const [form, setForm] = useState({
    foodName: "",
    quantity: "",
    location: "",
  });

  const [coordinates, setCoordinates] =
    useState<Coordinates | null>(null);

  const [isGettingGPS, setIsGettingGPS] = useState(false);
  const [isFindingLocation, setIsFindingLocation] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Check user authentication and role.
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

        const role = userDoc.data().role;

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
        console.error("Access verification error:", error);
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

  // Handle input changes.
  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (name === "location") {
      setCoordinates(null);
    }
  };

  // OPTION 1: Get current GPS location.
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Your browser does not support GPS location.");
      return;
    }

    setIsGettingGPS(true);
    setCoordinates(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoordinates({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });

        setIsGettingGPS(false);

        alert(
          "Current location detected successfully! Check the map and adjust the marker if necessary."
        );
      },

      (error) => {
        setIsGettingGPS(false);

        if (error.code === error.PERMISSION_DENIED) {
          alert("Please allow location permission in your browser.");
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          alert("Your current location is unavailable. Try again.");
        } else {
          alert("Location request timed out. Please try again.");
        }
      },

      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  };

  // OPTION 2: Find manually entered address.
  const handleFindLocation = async () => {
    if (form.location.trim().length < 5) {
      alert("Please enter a pickup address first.");
      return;
    }

    try {
      setIsFindingLocation(true);
      setCoordinates(null);

      const response = await fetch("/api/geocode", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          address: form.location.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Location not found.");
      }

      const latitude = Number(data.latitude);
      const longitude = Number(data.longitude);

      if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
      ) {
        throw new Error("Invalid coordinates received.");
      }

      setCoordinates({ latitude, longitude });

      alert(
        "Address found! Please confirm the exact pickup point on the map."
      );
    } catch (error) {
      console.error("Geocoding error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Unable to find this address."
      );
    } finally {
      setIsFindingLocation(false);
    }
  };

  // Update coordinates when donor moves the map marker.
  const handleLocationSelect = (
    latitude: number,
    longitude: number
  ) => {
    setCoordinates({ latitude, longitude });
  };

  // Submit donation.
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isSubmitting) return;

    const currentUser = auth.currentUser;

    if (!currentUser) {
      alert("Please log in first.");
      router.replace("/login");
      return;
    }

    // Address is OPTIONAL. Coordinates are REQUIRED.
    if (!coordinates) {
      alert("Please select your pickup location using GPS or the map.");
      return;
    }

    try {
      setIsSubmitting(true);

      const userDoc = await getDoc(doc(db, "users", currentUser.uid));

      if (!userDoc.exists()) {
        alert("Your FoodBridge profile was not found.");
        return;
      }

      const userData = userDoc.data();

      if (
        userData.role !== "donor" &&
        userData.role !== "restaurant"
      ) {
        alert("Only food donors can submit donations.");
        return;
      }

      const donorType = userData.donorType || "restaurant";

      const organizationName =
        userData.organizationName || userData.name || "Food Donor";

      await addDoc(collection(db, "foods"), {
        foodName: form.foodName.trim(),
        quantity: form.quantity.trim(),

        // Save typed address or a GPS label.
        location: form.location.trim() || "GPS location",

        latitude: coordinates.latitude,
        longitude: coordinates.longitude,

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

      setCoordinates(null);
    } catch (error) {
      console.error("Donation submission error:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Unable to submit your donation."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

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

          <h1>
            Share food. <br />
            Spread kindness.
          </h1>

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
              <label htmlFor="location">
                Pickup address (optional)
              </label>

              <textarea
                id="location"
                name="location"
                placeholder="Enter building name, street, area, city and PIN code (optional if using GPS)"
                value={form.location}
                onChange={handleChange}
                maxLength={500}
                rows={4}
              />

              <span className="signup-field-hint">
                You can enter an address or use your current GPS location.
              </span>
            </div>

            <div className="donate-field">
              <h3>📍 Select pickup location</h3>

              <button
                type="button"
                className="donate-submit"
                onClick={handleUseCurrentLocation}
                disabled={
                  isGettingGPS || isFindingLocation || isSubmitting
                }
              >
                {isGettingGPS
                  ? "Getting current location..."
                  : "📍 Use My Current Location"}
              </button>

              <p style={{ textAlign: "center", margin: "12px 0" }}>
                OR
              </p>

              <button
                type="button"
                className="donate-submit"
                onClick={handleFindLocation}
                disabled={
                  isFindingLocation || isGettingGPS || isSubmitting
                }
              >
                {isFindingLocation
                  ? "Finding address..."
                  : "🔎 Find Address on Map"}
              </button>
            </div>

            {coordinates && (
              <div className="donate-field">
                <h3>🗺️ Confirm pickup location</h3>

                <p>
                  Drag the marker or click on the map to select the
                  exact place where the NGO should collect the food.
                </p>

                <LocationPicker
                  key={`${coordinates.latitude}-${coordinates.longitude}`}
                  latitude={coordinates.latitude}
                  longitude={coordinates.longitude}
                  onLocationSelect={handleLocationSelect}
                />

                <div className="donate-note">
                  <span>✅</span>
                  <p>
                    Latitude: {coordinates.latitude.toFixed(6)}
                    <br />
                    Longitude: {coordinates.longitude.toFixed(6)}
                  </p>
                </div>
              </div>
            )}

            <div className="donate-note">
              <span>🌱</span>
              <p>
                Your donation will be listed as available for NGOs to request.
              </p>
            </div>

            <button
              type="submit"
              className="donate-submit"
              disabled={
                isSubmitting || isGettingGPS || isFindingLocation
              }
            >
              {isSubmitting ? "Submitting..." : "Donate food →"}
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