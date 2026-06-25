"use client";

import { useEffect, useState } from "react";

type FoodItem = {
  restaurantName: string;
  contactNumber: string;
  foodName: string;
  quantity: string;
  location: string;
  image: string;
  status: string;
};

export default function FoodListPage() {
  const [foods, setFoods] = useState<FoodItem[]>([]);

  useEffect(() => {
    const storedFoods = localStorage.getItem("foodList");

    if (storedFoods) {
      setFoods(JSON.parse(storedFoods));
    }
  }, []);

  const handleRequestPickup = (index: number) => {
    const updatedFoods = [...foods];

    updatedFoods[index].status = "Requested";

    localStorage.setItem(
      "foodList",
      JSON.stringify(updatedFoods)
    );

    setFoods(updatedFoods);

    alert("Pickup requested successfully!");
  };

  const handleDelete = (index: number) => {
    const updatedFoods = foods.filter((_, i) => i !== index);

    localStorage.setItem(
      "foodList",
      JSON.stringify(updatedFoods)
    );

    setFoods(updatedFoods);
  };

  const handleClearAll = () => {
    localStorage.removeItem("foodList");
    setFoods([]);
  };

  return (
    <div className="p-10">
      <h1 className="mb-6 text-4xl font-bold">
        🍱 Food Listings
      </h1>

      <button
        onClick={handleClearAll}
        className="mb-6 rounded bg-red-600 px-4 py-2 text-white"
      >
        Clear All Foods
      </button>

      {foods.length === 0 ? (
        <p>No food available yet.</p>
      ) : (
        <div className="space-y-6">
          {foods.map((item, index) => (
            <div
              key={index}
              className="rounded-lg border p-6 shadow-lg"
            >
              {item.image && (
                <img
                  src={item.image}
                  alt={item.foodName}
                  className="mb-4 h-60 w-full rounded object-cover"
                />
              )}

              <h2 className="text-2xl font-bold">
                🍛 {item.foodName}
              </h2>

              <p className="mt-2">
                🏪 <strong>Restaurant:</strong>{" "}
                {item.restaurantName}
              </p>

              <p>
                📞 <strong>Contact:</strong>{" "}
                {item.contactNumber}
              </p>

              <p>
                🍽 <strong>Quantity:</strong>{" "}
                {item.quantity}
              </p>

              <p>
                📍 <strong>Location:</strong>{" "}
                {item.location}
              </p>

              <p>
                🚦 <strong>Status:</strong>{" "}
                {item.status}
              </p>

              <div className="mt-4 flex gap-3">
                <button
                  onClick={() => handleRequestPickup(index)}
                  className="rounded bg-green-600 px-4 py-2 text-white"
                >
                  Request Pickup
                </button>

                <button
                  onClick={() => handleDelete(index)}
                  className="rounded bg-red-600 px-4 py-2 text-white"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}