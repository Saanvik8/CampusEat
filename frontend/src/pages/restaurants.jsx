import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

const restaurantImages = {
  101: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&auto=format&fit=crop",
  102: "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=600&auto=format&fit=crop",
  103: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&auto=format&fit=crop",
  104: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&auto=format&fit=crop",
  105: "https://images.unsplash.com/photo-1543007630-9710e4a00a20?w=600&auto=format&fit=crop",
  106: "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=600&auto=format&fit=crop",
  107: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&auto=format&fit=crop",
  108: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&auto=format&fit=crop",
  109: "https://images.unsplash.com/photo-1543007630-9710e4a00a20?w=600&auto=format&fit=crop",
  110: "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=600&auto=format&fit=crop",
  default: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&auto=format&fit=crop"
};

function Restaurants() {
  const [restaurants, setRestaurants] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const filterTags = ["All", "Main Canteen", "Night Mess", "Fast Food", "Beverages"];

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const response = await API.get("/restaurants");
        setRestaurants(response.data);
      } catch (err) {
        console.error("Failed to load restaurants", err);
        setError("Could not connect to the campus dining server. Make sure server.js is running.");
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurants();
  }, []);

  const filtered = restaurants.filter((r) => {
    const matchesSearch =
      r.Restaurant_Name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.Address?.toLowerCase().includes(searchQuery.toLowerCase());

    if (selectedTag === "All") return matchesSearch;
    return matchesSearch && (
      r.Restaurant_Name?.toLowerCase().includes(selectedTag.toLowerCase()) ||
      r.Address?.toLowerCase().includes(selectedTag.toLowerCase())
    );
  });

  return (
    <div className="main-content">
      {/* Header Banner */}
      <div className="page-header-banner">
        <div className="app-container">
          <div className="page-header-row">
            <div>
              <h1>Campus Dining Places</h1>
              <p>Explore hot meals, beverages, and quick snacks ready for hostel drop-off.</p>
            </div>

            <div className="search-bar-wrap">
              <span className="search-icon-pos">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </span>
              <input
                type="text"
                className="search-bar-input"
                placeholder="Search cafeteria or meal..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Filter Chips */}
          <div style={{ display: "flex", gap: "8px", marginTop: "16px", flexWrap: "wrap" }}>
            {filterTags.map((tag) => (
              <button
                key={tag}
                className={`category-chip ${selectedTag === tag ? "active" : ""}`}
                style={{ padding: "5px 12px", fontSize: "0.78rem" }}
                onClick={() => setSelectedTag(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="app-container">
        {loading && (
          <div style={{ textAlign: "center", padding: "60px 0", color: "var(--text-muted)" }}>
            <p style={{ fontSize: "0.95rem", fontWeight: 600 }}>Loading campus dining spots...</p>
          </div>
        )}

        {error && (
          <div style={{ textAlign: "center", padding: "40px 0", color: "var(--primary)" }}>
            <p style={{ fontWeight: 600 }}>{error}</p>
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "50px 0", color: "var(--text-muted)" }}>
            <p style={{ fontSize: "0.95rem" }}>No dining spots match "{searchQuery}"</p>
            <button
              className="btn-secondary"
              style={{ marginTop: "12px", color: "var(--text-main)", border: "1px solid var(--border-light)" }}
              onClick={() => {
                setSearchQuery("");
                setSelectedTag("All");
              }}
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Restaurant Cards Grid */}
        <div className="restaurants-grid">
          {filtered.map((restaurant) => {
            const imgUrl = restaurantImages[restaurant.restaurant_id] || restaurantImages.default;

            return (
              <div
                key={restaurant.restaurant_id}
                className="restaurant-card"
                onClick={() => navigate(`/menu/${restaurant.restaurant_id}`)}
              >
                <div className="card-img-container">
                  <img
                    src={imgUrl}
                    alt={restaurant.Restaurant_Name}
                    onError={(e) => {
                      e.target.src = restaurantImages.default;
                    }}
                  />
                  <div className="card-pill-tag open">
                    Open &bull; 15–20m
                  </div>
                </div>

                <div className="card-body">
                  <div>
                    <h3 className="card-title">{restaurant.Restaurant_Name}</h3>
                    <p className="card-address-text">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                        <circle cx="12" cy="10" r="3" />
                      </svg>
                      <span>{restaurant.Address || "Main Dining Hall"}</span>
                    </p>
                  </div>

                  <div className="card-meta-row">
                    <span className="rating-badge">
                      4.6 &bull; 80+ orders
                    </span>
                    <span className="explore-menu-link">
                      View Menu &rarr;
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Restaurants;