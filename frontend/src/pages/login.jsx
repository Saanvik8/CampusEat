import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function Login() {
  const [email, setEmail] = useState("");
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await API.post("/login", { email: email });
      if (response.data && response.data.student_id) {
        localStorage.setItem("student", JSON.stringify(response.data));
        window.dispatchEvent(new Event("authChange"));
        navigate("/restaurants");
      }
    } catch (error) {
      console.error(error);
      if (error.response && error.response.status === 404) {
        alert("Email not registered! Please sign up first.");
        navigate("/signup");
      } else {
        alert("Server connection error. Make sure server.js is running.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main-content">
      <div className="page-header-banner">
        <div className="app-container">
          <h1>Student Sign In</h1>
          <p>Access your student account to order from campus cafeterias</p>
        </div>
      </div>

      <div className="app-container" style={{ padding: "30px 20px" }}>
        <div style={{ maxWidth: "400px", margin: "0 auto" }}>
          <div className="portal-card">
            <div style={{ textAlign: "center", marginBottom: "16px" }}>
              <h2 style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--text-main)" }}>
                Student Login
              </h2>
              <p style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>
                Enter your registered college email to enter the dining portal.
              </p>
            </div>

            <form onSubmit={handleLogin}>
              <div className="form-group" style={{ marginBottom: "16px" }}>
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

              <button
                type="submit"
                className="btn-primary"
                style={{ width: "100%", justifyContent: "center" }}
                disabled={loading}
              >
                {loading ? "Verifying..." : "Enter Food Court &rarr;"}
              </button>
            </form>

            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", textAlign: "center", marginTop: "14px" }}>
              Don't have an account yet?{" "}
              <span
                style={{ color: "var(--primary)", cursor: "pointer", fontWeight: 700 }}
                onClick={() => navigate("/signup")}
              >
                Register here
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;