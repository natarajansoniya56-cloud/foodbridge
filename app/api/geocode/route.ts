import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { address } = await request.json();

    if (
      !address ||
      typeof address !== "string" ||
      address.trim().length < 5
    ) {
      return NextResponse.json(
        { error: "Please enter a valid pickup address." },
        { status: 400 }
      );
    }

    // Clean the address.
    let searchAddress = address
      .replace(/\bTk\b/gi, "Taluk")
      .replace(/\bDist\b/gi, "District")
      .replace(/\bTrichy\b/gi, "Tiruchirappalli")
      .replace(/\s+/g, " ")
      .trim();

    // Add geographical context.
    if (!/Tamil Nadu/i.test(searchAddress)) {
      searchAddress += ", Tamil Nadu";
    }

    if (!/India/i.test(searchAddress)) {
      searchAddress += ", India";
    }

    const url = new URL(
      "https://nominatim.openstreetmap.org/search"
    );

    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("q", searchAddress);
    url.searchParams.set("countrycodes", "in");
    url.searchParams.set("limit", "5");
    url.searchParams.set("addressdetails", "1");

    const response = await fetch(url.toString(), {
      headers: {
        "User-Agent": "FoodBridge/1.0 (food donation application)",
        "Accept-Language": "en",
      },
      next: {
        revalidate: 86400,
      },
    });

    if (!response.ok) {
      throw new Error("Geocoding service failed.");
    }

    const data = await response.json();

    if (!data || data.length === 0) {
      return NextResponse.json(
        {
          error:
            "Location not found. Please try another address or nearby landmark.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      latitude: Number(data[0].lat),
      longitude: Number(data[0].lon),
      displayName: data[0].display_name,
    });

  } catch (error) {
    console.error("Geocoding error:", error);

    return NextResponse.json(
      {
        error: "Unable to find the location. Please try again.",
      },
      { status: 500 }
    );
  }
}