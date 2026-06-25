"use client";

import Link from "next/link";
import { useState } from "react";

export default function RestaurantPage() {
  const [restaurantName, setRestaurantName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [foodName, setFoodName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [location, setLocation] = useState("");
  const [image, setImage] = useState("");

  // Handle image upload
  const handleImageChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onloadend = () => {
      setImage(reader.result as string);
    };

    reader.readAsDataURL(file);
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const foodData = {
  restaurantName,
  contactNumber,
  foodName,
  quantity,
  location,
  image,
  status: "Available",
};

    // Get existing food items
    const existingFoods = JSON.parse(
      localStorage.getItem("foodList") || "[]"
    );

    // Add new item
    existingFoods.push(foodData);

    // Save to localStorage
    localStorage.setItem(
      "foodList",
      JSON.stringify(existingFoods)
    );

    alert("Food Posted Successfully!");

    // Clear form
    setRestaurantName("");
    setContactNumber("");
    setFoodName("");
    setQuantity("");
    setLocation("");
    setImage("");
  };

  return (
    <div className="p-10">
      <div className="mb-6">
        <Link
          href="/list-food"
          className="rounded bg-blue-600 px-4 py-2 text-white"
        >
          View Food Listings
        </Link>
      </div>

      <h1 className="mb-6 text-3xl font-bold">
        🍽 Restaurant Dashboard
      </h1>

      <form
        onSubmit={handleSubmit}
        className="flex max-w-md flex-col gap-4"
      >
        <input
          type="text"
          placeholder="Restaurant Name"
          className="border p-2"
          value={restaurantName}
          onChange={(e) => setRestaurantName(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Contact Number"
          className="border p-2"
          value={contactNumber}
          onChange={(e) => setContactNumber(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Food Name"
          className="border p-2"
          value={foodName}
          onChange={(e) => setFoodName(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Quantity (e.g. 10 plates)"
          className="border p-2"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Location"
          className="border p-2"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          required
        />

        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
        />

        <button
          type="submit"
          className="rounded bg-green-600 py-2 text-white"
        >
          Post Food
        </button>
      </form>
    </div>
  );
}