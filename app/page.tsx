import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-green-100">
      <div className="text-center">
        <h1 className="text-5xl font-bold text-green-700">
          FoodBridge
        </h1>

        <p className="mt-4 text-xl">
          Connecting Restaurants with NGOs to Reduce Food Waste
        </p>

        <div className="mt-6 flex justify-center gap-4">
          <Link
            href="/restaurant"
            className="rounded bg-green-600 px-6 py-3 text-white"
          >
            🍽 Restaurant
          </Link>

          <Link
            href="/ngo"
            className="rounded bg-purple-600 px-6 py-3 text-white"
          >
            🤝 NGO
          </Link>

          <Link
            href="/list-food"
            className="rounded bg-blue-600 px-6 py-3 text-white"
          >
            🍱 Food Listings
          </Link>
        </div>
      </div>
    </main>
  );
}