import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function Home() {
  const navigate = useNavigate();
  const [authTab, setAuthTab] = useState("register"); // 'register' | 'login'

  // Register Form State
  const [studentId, setStudentId] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [hostel, setHostel] = useState("Hostel A");
  const [submittingReg, setSubmittingReg] = useState(false);

  // Login Form State
  const [loginEmail, setLoginEmail] = useState("");
  const [submittingLogin, setSubmittingLogin] = useState(false);

  // Clean categories without emojis
  const categories = [
    "All Cafeterias",
    "Main Dining Hall",
    "Fast Food & Rolls",
    "Biryani & Meals",
    "South Indian Tiffin",
    "Fresh Shakes & Tea",
    "Night Canteen"
  ];

  const handleRegister = async (e) => {
    e.preventDefault();
    setSubmittingReg(true);
    try {
      const response = await API.post("/signup", {
        student_id: studentId,
        Name: name,
        Email: email,
        Phone_No: phone,
        Hostel_Name: hostel
      });

      if (response.data === "Success") {
        localStorage.setItem(
          "student",
          JSON.stringify({
            student_id: studentId,
            Name: name,
            Email: email,
            Phone_No: phone,
            Hostel_Name: hostel
          })
        );
        window.dispatchEvent(new Event("authChange"));
        navigate("/restaurants");
      }
    } catch (error) {
      console.error(error);
      alert("Registration failed. Please check if this Roll Number or Email is already registered.");
    } finally {
      setSubmittingReg(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setSubmittingLogin(true);
    try {
      const response = await API.post("/login", { email: loginEmail });
      if (response.data && response.data.student_id) {
        localStorage.setItem("student", JSON.stringify(response.data));
        window.dispatchEvent(new Event("authChange"));
        navigate("/restaurants");
      }
    } catch (error) {
      console.error(error);
      if (error.response && error.response.status === 404) {
        alert("Email not found. Switching to registration tab.");
        setAuthTab("register");
        setEmail(loginEmail);
      } else {
        alert("Could not reach dining server. Make sure server.js is running.");
      }
    } finally {
      setSubmittingLogin(false);
    }
  };

  return (
    <div className="main-content">
      {/* ================= HERO WITH BACKGROUND PHOTO & OVERLAY ================= */}
      <section className="hero-wrapper">
        <div className="app-container">
          <div className="hero-grid">
            {/* Left Column: Campus Value Proposition */}
            <div>
              <div className="hero-badge-pill">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span>Campus Dining &amp; Hostel Delivery</span>
              </div>

              <h1 className="hero-heading">
                Hot meals from campus kitchens, <br />
                <span className="highlight">delivered right to your hostel.</span>
              </h1>

              <p className="hero-description">
                Skip long cafeteria queues between classes and study sessions. Order food, beverages, and late-night snacks from your campus dining spots with direct delivery to Hostels A, B, C &amp; D.
              </p>

              <div className="hero-cta-group">
                <button className="btn-primary" onClick={() => navigate("/restaurants")}>
                  Browse Cafeterias &rarr;
                </button>
                <button className="btn-secondary" onClick={() => navigate("/staff-login")}>
                  Delivery Partner Portal
                </button>
              </div>

              {/* Trust Metric Stats */}
              <div className="hero-stats-row">
                <div className="stat-item">
                  <h3>10+</h3>
                  <p>Campus Canteens</p>
                </div>
                <div className="stat-item">
                  <h3>15–20m</h3>
                  <p>Avg. Delivery Time</p>
                </div>
                <div className="stat-item">
                  <h3>Free</h3>
                  <p>Hostel Drop-off</p>
                </div>
              </div>
            </div>

            {/* Right Column: Tabbed Registration / Login Card */}
            <div>
              <div className="auth-hero-box">
                <div className="auth-tabs-header">
                  <button
                    className={`auth-tab-btn ${authTab === "register" ? "active" : ""}`}
                    onClick={() => setAuthTab("register")}
                  >
                    New Student Register
                  </button>
                  <button
                    className={`auth-tab-btn ${authTab === "login" ? "active" : ""}`}
                    onClick={() => setAuthTab("login")}
                  >
                    Student Login
                  </button>
                </div>

                <div className="auth-box-body">
                  {authTab === "register" ? (
                    <form onSubmit={handleRegister}>
                      <div className="form-row-2">
                        <div className="form-group">
                          <label>Roll Number</label>
                          <input
                            type="number"
                            className="form-input"
                            placeholder="e.g. 101"
                            value={studentId}
                            onChange={(e) => setStudentId(e.target.value)}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>Full Name</label>
                          <input
                            type="text"
                            className="form-input"
                            placeholder="Alex Smith"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                          />
                        </div>
                      </div>

                      <div className="form-group">
                        <label>College Email Address</label>
                        <input
                          type="email"
                          className="form-input"
                          placeholder="student@college.edu"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                        />
                      </div>

                      <div className="form-row-2">
                        <div className="form-group">
                          <label>Phone Number</label>
                          <input
                            type="tel"
                            className="form-input"
                            placeholder="+91 98765..."
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>Hostel Block</label>
                          <select
                            className="form-select"
                            value={hostel}
                            onChange={(e) => setHostel(e.target.value)}
                          >
                            <option value="Hostel A">Hostel A</option>
                            <option value="Hostel B">Hostel B</option>
                            <option value="Hostel C">Hostel C</option>
                            <option value="Hostel D">Hostel D</option>
                          </select>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="btn-primary"
                        style={{ width: "100%", justifyContent: "center", marginTop: "6px" }}
                        disabled={submittingReg}
                      >
                        {submittingReg ? "Creating Account..." : "Create Account & Start Ordering"}
                      </button>

                      <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", textAlign: "center", marginTop: "12px" }}>
                        Already have an account?{" "}
                        <span
                          style={{ color: "var(--primary)", cursor: "pointer", fontWeight: 700 }}
                          onClick={() => setAuthTab("login")}
                        >
                          Login here
                        </span>
                      </p>
                    </form>
                  ) : (
                    <form onSubmit={handleLogin}>
                      <div className="form-group" style={{ marginBottom: "16px" }}>
                        <label>Registered College Email</label>
                        <input
                          type="email"
                          className="form-input"
                          placeholder="Enter your registered college email"
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          required
                        />
                        <small style={{ color: "var(--text-light)", display: "block", marginTop: "4px", fontSize: "0.76rem" }}>
                          Identifies your student profile and hostel destination.
                        </small>
                      </div>

                      <button
                        type="submit"
                        className="btn-primary"
                        style={{ width: "100%", justifyContent: "center" }}
                        disabled={submittingLogin}
                      >
                        {submittingLogin ? "Verifying..." : "Enter Food Court &rarr;"}
                      </button>

                      <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", textAlign: "center", marginTop: "14px" }}>
                        New to campus dining?{" "}
                        <span
                          style={{ color: "var(--primary)", cursor: "pointer", fontWeight: 700 }}
                          onClick={() => setAuthTab("register")}
                        >
                          Register profile
                        </span>
                      </p>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= CATEGORIES CHIPS ================= */}
      <section className="categories-section">
        <div className="app-container">
          <div className="category-chips-row">
            {categories.map((cat, idx) => (
              <div
                key={idx}
                className="category-chip"
                onClick={() => navigate("/restaurants")}
              >
                <span>{cat}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section className="steps-section">
        <div className="app-container">
          <div className="section-title-wrap">
            <h2>How It Works</h2>
            <p>Simple, reliable food ordering designed for campus life.</p>
          </div>

          <div className="steps-grid">
            <div className="step-card">
              <div className="step-number-badge">1</div>
              <h4>Select Cafeteria</h4>
              <p>
                Browse menus from food courts, student messes, and bakeries across campus.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number-badge">2</div>
              <h4>Place Your Order</h4>
              <p>
                Add portions to your tray. Choose between Online UPI payment or Cash on Delivery.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number-badge">3</div>
              <h4>Hostel Gate Drop-off</h4>
              <p>
                An on-campus delivery partner brings your hot meal directly to your designated hostel block.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= CAMPUS COVERAGE CALLOUT ================= */}
      <section style={{ padding: "48px 0" }}>
        <div className="app-container">
          <div
            style={{
              background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
              borderRadius: "var(--radius-md)",
              padding: "36px 32px",
              color: "white",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "24px"
            }}
          >
            <div style={{ maxWidth: "560px" }}>
              <span
                style={{
                  background: "rgba(5, 150, 105, 0.2)",
                  color: "#34d399",
                  padding: "3px 10px",
                  borderRadius: "var(--radius-full)",
                  fontSize: "0.74rem",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.4px"
                }}
              >
                Hostel Delivery Service
              </span>
              <h2 style={{ fontSize: "1.5rem", margin: "10px 0 8px", color: "white", fontWeight: 800 }}>
                Direct Delivery to Hostels A, B, C &amp; D
              </h2>
              <p style={{ color: "#94a3b8", fontSize: "0.88rem", lineHeight: "1.5" }}>
                Active throughout lunch and dinner hours. Dedicated campus riders ensure meals arrive fresh and on time.
              </p>
            </div>

            <div>
              <button
                className="btn-primary"
                style={{ background: "var(--secondary)", padding: "10px 24px" }}
                onClick={() => navigate("/restaurants")}
              >
                Explore Menus &rarr;
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
