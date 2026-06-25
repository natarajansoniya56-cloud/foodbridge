import Link from "next/link";

export default function NGOPage() {
  return (
    <div className="p-10">
      <h1 className="mb-6 text-4xl font-bold text-blue-700">
        🤝 NGO Dashboard
      </h1>

      <p className="mb-6 text-lg">
        Welcome to FoodBridge! Browse available food donations and request
        pickups for distribution.
      </p>

      <div className="flex gap-4">
        <Link
          href="/list-food"
          className="rounded bg-green-600 px-6 py-3 text-white"
        >
          🍱 View Food Listings
        </Link>

        <Link
          href="/"
          className="rounded bg-gray-600 px-6 py-3 text-white"
        >
          🏠 Home
        </Link>
      </div>
    </div>
  );
}