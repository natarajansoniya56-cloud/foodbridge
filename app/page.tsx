import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-green-50 p-10">
      <h1 className="mb-3 text-center text-5xl font-bold text-green-700">
        🍱 FoodBridge Dashboard
      </h1>

      <p className="mb-10 text-center text-lg text-gray-700">
        Connecting Restaurants with NGOs to Reduce Food Waste
      </p>

      <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
        {/* Restaurant */}
        <div className="rounded-xl border bg-white p-6 shadow">
          <h2 className="mb-3 text-2xl font-bold">🍽 Restaurant</h2>
          <p className="mb-5 text-gray-600">
            Post surplus food for NGOs to collect.
          </p>

          <Link
            href="/restaurant"
            className="rounded bg-green-600 px-4 py-2 text-white"
          >
            Open Restaurant
          </Link>
        </div>

        {/* NGO */}
        <div className="rounded-xl border bg-white p-6 shadow">
          <h2 className="mb-3 text-2xl font-bold">🤝 NGO</h2>
          <p className="mb-5 text-gray-600">
            View available food and request pickups.
          </p>

          <Link
            href="/ngo"
            className="rounded bg-blue-600 px-4 py-2 text-white"
          >
            Open NGO
          </Link>
        </div>

        {/* Food Listings */}
        <div className="rounded-xl border bg-white p-6 shadow">
          <h2 className="mb-3 text-2xl font-bold">🍛 Food Listings</h2>
          <p className="mb-5 text-gray-600">
            Browse all currently available food donations.
          </p>

          <Link
            href="/list-food"
            className="rounded bg-purple-600 px-4 py-2 text-white"
          >
            View Listings
          </Link>
        </div>
      </div>
    </main>
  );
}