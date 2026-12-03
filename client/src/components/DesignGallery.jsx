import { useState } from "react";

const CATEGORIES = [
  "All designs",
  "Botanical study",
  "Traditional",
  "Japanese",
  "Neo-Traditional",
];

function fallbackDesignImage(design, index) {
  const designDetails = `${design.title} ${design.design_type}`.toLowerCase();
  if (designDetails.includes("eagle")) return "/images/eagle.jpg";
  if (designDetails.includes("koi")) return "/images/koi_fish.webp";
  return index % 2 === 0 ? "/images/eagle.jpg" : "/images/koi_fish.webp";
}

export default function DesignGallery({ designs, artists, onSelectDesign }) {
  const [activeCategory, setActiveCategory] = useState("All designs");
  const [searchTerm, setSearchTerm] = useState("");

  const designsWithArtists = designs.map((design) => {
    const artist = artists.find((item) => item.user_id === design.artist_id);
    return {
      ...design,
      title: design.title || design.design_type,
      artist_name:
        design.artist_name ||
        (artist ? `${artist.first_name} ${artist.last_name}` : "Studio artist"),
    };
  });

  const filteredDesigns = designsWithArtists.filter((d) => {
    const matchesCat = activeCategory === "All designs" || d.design_type === activeCategory;
    const matchesSearch =
      d.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.artist_name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <section className="gallery-section">
      <div className="hero-banner">
        <div className="hero-copy">
          <span className="eyebrow">EXPRESSION BY YOUR OWN DESIGN</span>
          <h1 className="serif-heading">
            A little ink.
            <br />A lot of you.
          </h1>
          <p className="muted-copy">
            Discover original designs, meet the artists behind them, and make your
            next tattoo a story worth telling.
          </p>
          <button
            type="button"
            className="btn-gold"
            onClick={() => onSelectDesign(null)}
          >
            Find your next tattoo →
          </button>
        </div>

        <div className="hero-media">
          <img
            src="/images/homepage.jpg"
            alt="Tattoo artist working in studio"
          />
        </div>
      </div>

      <div className="gallery-controls">
        <h2 className="serif-subheading">Find your forever piece.</h2>

        <div className="filter-bar">
          <div className="pill-group">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-pill ${activeCategory === cat ? "active" : ""}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <input
            type="text"
            className="search-input"
            placeholder="Search designs or artists..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="design-grid">
        {filteredDesigns.length === 0 && (
          <p className="empty-state">
            {designs.length === 0
              ? "No designs are available yet."
              : "No designs match your search."}
          </p>
        )}
        {filteredDesigns.map((design, index) => (
          <div key={design.design_id} className="design-card">
            <img
              src={design.image_url || fallbackDesignImage(design, index)}
              alt={design.title}
              onError={(event) => {
                if (event.currentTarget.dataset.fallbackApplied) {
                  event.currentTarget.hidden = true;
                  return;
                }
                event.currentTarget.dataset.fallbackApplied = "true";
                event.currentTarget.src = fallbackDesignImage(design, index);
              }}
            />
            <div className="design-card-body">
              <h3 className="serif-card-title">{design.title}</h3>
              <p className="design-meta">
                {design.design_type} • by {design.artist_name}
              </p>
              <div className="design-card-footer">
                <span className="price-tag">
                  {design.price ? `From ₱${Number(design.price).toLocaleString()}` : "Ask for pricing"}
                </span>
                <button
                  type="button"
                  className="link-gold"
                  onClick={() => onSelectDesign(design)}
                >
                  Book design →
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}