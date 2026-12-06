
import Link from "next/link";

const features = [
  {
    icon: "🌱",
    title: "For Food Donors",
    description:
      "Restaurants, marriage halls, hostels, catering services, colleges and other organisations can share surplus food with people in need.",
    href: "/donor",
    button: "Food Donor Dashboard",
  },
  {
    icon: "🤝",
    title: "For NGOs",
    description:
      "Discover available food donations and request pickups to support your community.",
    href: "/ngo",
    button: "NGO Dashboard",
  },
  {
    icon: "🥗",
    title: "Food Listings",
    description:
      "Explore food donations and check their current availability and pickup status.",
    href: "/list-food",
    button: "Explore Donations",
  },
];

const steps = [
  {
    number: "01",
    title: "Food donors share",
    description:
      "Restaurants, marriage halls, hostels and other organisations list their surplus food on FoodBridge.",
  },
  {
    number: "02",
    title: "NGOs discover",
    description:
      "NGOs browse available donations and request food pickups for their communities.",
  },
  {
    number: "03",
    title: "Food reaches people",
    description:
      "Surplus food reaches people in need instead of going to waste.",
  },
];

export default function Home() {
  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="home-hero-content">
          <span className="home-eyebrow">
            🌱 GOOD FOOD. GREATER GOOD.
          </span>

          <h1>
            Every meal matters.
            <br />
            <span>Every connection counts.</span>
          </h1>

          <p className="home-hero-description">
            FoodBridge connects food donors such as restaurants,
            marriage halls, hostels and other organisations with
            NGOs to reduce food waste and help surplus food reach
            people who need it.
          </p>

          <div className="home-hero-actions">
            <Link
              href="/donate"
              className="home-button home-button-primary"
            >
              Share Surplus Food →
            </Link>

            <Link
              href="/list-food"
              className="home-button home-button-secondary"
            >
              Explore Food
            </Link>
          </div>

          <div className="home-impact-note">
            <span aria-hidden="true">💚</span>
            <p>Less food waste. More hope. Stronger communities.</p>
          </div>
        </div>

        <div
          className="home-hero-art"
          aria-label="Food donation illustration"
        >
          <div className="home-art-circle">
            <span className="home-art-leaf leaf-one">🌿</span>
            <span className="home-art-food">🥗</span>
            <span className="home-art-leaf leaf-two">🍃</span>
          </div>

          <div className="home-art-caption">
            <span>🌎</span>
            <div>
              <strong>A better way to share</strong>
              <p>Connecting food with purpose</p>
            </div>
          </div>
        </div>
      </section>

      <section className="home-features">
        <div className="home-section-heading">
          <span className="home-section-label">
            ONE PLATFORM, MANY POSSIBILITIES
          </span>
          <h2>How can you make a difference?</h2>
          <p>
            Whether you have food to share or people to support,
            there is a place for you here.
          </p>
        </div>

        <div className="home-feature-grid">
          {features.map((feature) => (
            <article
              className="home-feature-card"
              key={feature.title}
            >
              <div
                className="home-feature-icon"
                aria-hidden="true"
              >
                {feature.icon}
              </div>

              <h3>{feature.title}</h3>
              <p>{feature.description}</p>

              <Link
                href={feature.href}
                className="home-feature-link"
              >
                {feature.button} <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="home-how">
        <div className="home-section-heading">
          <span className="home-section-label">
            SIMPLE. MEANINGFUL. CONNECTED.
          </span>
          <h2>How FoodBridge works</h2>
          <p>
            Three simple steps can turn surplus food into a
            meaningful contribution.
          </p>
        </div>

        <div className="home-steps-grid">
          {steps.map((step) => (
            <article className="home-step" key={step.number}>
              <span className="home-step-number">
                {step.number}
              </span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="home-cta">
        <div>
          <span>💚 SMALL ACTIONS, BIG IMPACT</span>
          <h2>Let&apos;s make surplus food count.</h2>
          <p>
            Join the effort to build a community with less food waste.
          </p>
        </div>

        <Link
          href="/signup"
          className="home-button home-button-light"
        >
          Get Started →
        </Link>
      </section>

      <footer className="home-footer">
        <strong>🍱 FoodBridge</strong>
        <p>
          Connecting food with people. Building a better tomorrow.
        </p>
      </footer>
    </main>
  );
}
