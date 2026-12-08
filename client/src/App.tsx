import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import "./App.css";
import { searchService } from "./services/search.service";
import type { MachineSummary } from "./services/search.service";
import { RentalDialog } from "./components/booking/RentalDialog";

const categories = [
  { label: "All equipment", value: "" },
  { label: "Tractors", value: "TRACTOR" },
  { label: "Harvesters", value: "HARVESTER" },
  { label: "Sprayers", value: "SPRAYER" },
  { label: "Rotavators", value: "ROTAVATOR" },
];

const machineImages: Record<string, string> = {
  TRACTOR: "/images/machines/tractor.svg",
  HARVESTER: "/images/machines/harvester.svg",
  SPRAYER: "/images/machines/sprayer.svg",
  ROTAVATOR: "/images/machines/rotavator.svg",
  SEEDER: "/images/machines/seeder.svg",
  PLOUGH: "/images/machines/plough.svg",
  PUMP: "/images/machines/pump.svg",
};

function App() {
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [machines, setMachines] = useState<MachineSummary[]>([]);
  const [loadingMachines, setLoadingMachines] = useState(true);
  const [machineError, setMachineError] = useState("");
  const [selectedMachine, setSelectedMachine] = useState<MachineSummary | null>(null);

  useEffect(() => {
    let active = true;
    setLoadingMachines(true);
    setMachineError("");

    void searchService
      .search({
        q: submittedSearch || undefined,
        category: category || undefined,
      })
      .then(({ machines: results }) => {
        if (active) setMachines(results);
      })
      .catch((error: unknown) => {
        if (active) {
          setMachines([]);
          setMachineError(
            error instanceof Error ? error.message : "Could not load machines",
          );
        }
      })
      .finally(() => {
        if (active) setLoadingMachines(false);
      });

    return () => {
      active = false;
    };
  }, [category, submittedSearch]);

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#" aria-label="AgriShare home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <path
                d="M16 26V14m0 7c-5.5 0-9-3.5-9-9 5.5 0 9 3.5 9 9Zm0-5c0-5.5 3.5-9 9-9 0 5.5-3.5 9-9 9Z"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span>AgriShare</span>
        </a>
        <nav className="desktop-nav" aria-label="Main navigation">
          <a href="#machines">Explore machines</a>
          <a href="#how-it-works">How it works</a>
          <a href="#owners">For owners</a>
        </nav>
        <a className="header-action" href="#machines">
          Find equipment <span aria-hidden="true">↗</span>
        </a>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow"><span /> GROW MORE, OWN LESS</p>
          <h1>
            The right machine.
            <br />
            <em>Right when you need it.</em>
          </h1>
          <p className="hero-description">
            Book trusted farm equipment from nearby owners. Simple hourly
            pricing, more time in the field.
          </p>
          <form
            className="search-box"
            onSubmit={(event: FormEvent<HTMLFormElement>) => {
              event.preventDefault();
              setSubmittedSearch(search.trim());
              document
                .getElementById("machines")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <label className="search-icon" htmlFor="machine-search" aria-label="Search">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.8" />
                <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </label>
            <input
              id="machine-search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="What do you need for your farm?"
            />
            <button type="submit">Search machines</button>
          </form>
          <p className="search-hint">
            Try <button onClick={() => setSearch("tractor")}>tractor</button>,{" "}
            <button onClick={() => setSearch("harvester")}>harvester</button> or{" "}
            <button onClick={() => setSearch("sprayer")}>sprayer</button>
          </p>
          <div className="trust-row">
            <div className="avatar-stack" aria-hidden="true">
              <span>R</span><span>S</span><span>M</span><span>+</span>
            </div>
            <p><strong>Made for local farms</strong><br />Equipment from your community</p>
          </div>
        </div>

        <div className="hero-art" aria-label="Illustration of a tractor in a field">
          <div className="art-sun" />
          <div className="art-hill art-hill-back" />
          <div className="art-hill art-hill-front" />
          <div className="art-label"><span className="online-dot" /> NEARBY &amp; READY</div>
          <div className="tractor-illustration" aria-hidden="true">
            <div className="tractor-roof" />
            <div className="tractor-cab">
              <span />
            </div>
            <div className="tractor-hood" />
            <div className="tractor-nose" />
            <div className="tractor-exhaust" />
            <div className="tractor-wheel tractor-wheel-large"><i /></div>
            <div className="tractor-wheel tractor-wheel-small"><i /></div>
            <div className="tractor-ground" />
          </div>
          <div className="art-note"><span>✦</span> Ready for your next season</div>
        </div>
      </section>

      <section className="proof-bar" aria-label="AgriShare highlights">
        <div><strong>Local</strong><span>owners you can trust</span></div>
        <i />
        <div><strong>Flexible</strong><span>book by the hour</span></div>
        <i />
        <div><strong>Upfront</strong><span>clear, fair pricing</span></div>
      </section>

      <section className="machines-section" id="machines">
        <div className="section-heading">
          <div>
            <p className="eyebrow">READY WHEN YOU ARE</p>
            <h2>Find your next machine</h2>
            <p className="section-description">
              Available listings from local machine owners.
            </p>
          </div>
          <a className="text-link" href="#machines">View all machines <span>→</span></a>
        </div>
        <div className="category-list" role="group" aria-label="Filter machines by type">
          {categories.map((item) => (
            <button
              className={category === item.value ? "category-chip active" : "category-chip"}
              key={item.value}
              onClick={() => setCategory(item.value)}
              type="button"
            >
              {item.label}
            </button>
          ))}
        </div>
        {machineError && (
          <p className="api-error" role="alert">
            {machineError}. Check that the AgriShare API is running and configured.
          </p>
        )}
        {loadingMachines && (
          <p className="machine-loading" role="status">Loading available machines…</p>
        )}
        <div className="machine-grid">
          {!loadingMachines && !machineError && machines.map((machine) => {
            const fallbackImage =
              machineImages[machine.category] ?? "/images/machines/equipment.svg";
            return (
              <article className="machine-card" key={machine.id}>
                <div className={`machine-visual ${visualColor(machine.category)}`}>
                  <img
                    className="machine-photo"
                    src={machine.imageUrl || fallbackImage}
                    alt={machine.name}
                    onError={(event) => {
                      if (event.currentTarget.getAttribute("src") !== fallbackImage) {
                        event.currentTarget.src = fallbackImage;
                      }
                    }}
                  />
                  {machine.ownerTrustScore >= 4.8 && (
                    <span className="machine-badge">Top rated</span>
                  )}
                  <span className="machine-type">{formatCategory(machine.category)}</span>
                </div>
                <div className="machine-info">
                  <div className="machine-title-row">
                    <h3>{machine.name}</h3>
                    <span className="rating">★ {machine.ownerTrustScore.toFixed(1)}</span>
                  </div>
                  <p className="machine-location">
                    <span>⌖</span>{" "}
                    {machine.location
                      ? `${machine.location.latitude.toFixed(2)}, ${machine.location.longitude.toFixed(2)}`
                      : "Location not set"}
                    {machine.ownerName ? ` · ${machine.ownerName}` : ""}
                  </p>
                  <div className="machine-price">
                    <span>
                      <strong>
                        ₹{Math.round(machine.dailyRate / 100).toLocaleString("en-IN")}
                      </strong>{" "}
                      / hour
                    </span>
                    <button
                      type="button"
                      aria-label={`Rent ${machine.name}`}
                      onClick={() => setSelectedMachine(machine)}
                    >
                      Rent <span>→</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
          {!loadingMachines && !machineError && machines.length === 0 && (
            <p className="empty-results">
              No matching machines are listed yet. Try another search or check back soon.
            </p>
          )}
        </div>
      </section>

      <section className="how-section" id="how-it-works">
        <p className="eyebrow">GOOD THINGS GROW TOGETHER</p>
        <h2>More field time. Less waiting.</h2>
        <div className="steps-grid">
          <article><span>01</span><h3>Find what you need</h3><p>Browse nearby equipment by type, price, and availability.</p></article>
          <article><span>02</span><h3>Book with confidence</h3><p>See clear rates and connect with a local machine owner.</p></article>
          <article><span>03</span><h3>Get back to growing</h3><p>Use the right equipment for the job, then get on with your day.</p></article>
        </div>
      </section>

      <section className="owner-banner" id="owners">
        <div>
          <p className="eyebrow">YOUR MACHINE CAN GO FURTHER</p>
          <h2>Put idle equipment to work.</h2>
          <p>Share your machine with nearby farmers and earn from the hours it would otherwise sit unused.</p>
        </div>
        <a href="mailto:hello@agrishare.local">List your machine <span>→</span></a>
      </section>

      <footer className="site-footer">
        <a className="brand" href="#" aria-label="AgriShare home">
          <span className="brand-mark" aria-hidden="true">✳</span> AgriShare
        </a>
        <p>Rooted in community. Growing together.</p>
        <span>© 2026 AgriShare</span>
      </footer>
      {selectedMachine && (
        <RentalDialog
          machine={selectedMachine}
          onClose={() => setSelectedMachine(null)}
        />
      )}
    </main>
  );
}

function formatCategory(category: string) {
  return category.toLowerCase().replace(/^\w/, (letter) => letter.toUpperCase());
}

function visualColor(category: string) {
  if (category === "TRACTOR") return "terracotta";
  if (category === "HARVESTER") return "leaf";
  return "sunshine";
}

export default App;