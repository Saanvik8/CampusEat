import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function Signup() {
  const [studentId, setStudentId] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [hostel, setHostel] = useState("Hostel A");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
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
      alert("Registration failed. Please check if this Roll Number or Email already exists.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main-content">
      <div className="page-header-banner">
        <div className="app-container">
          <h1>Student Registration</h1>
          <p>Register your student profile for direct hostel drop-offs</p>
        </div>
      </div>

      <div className="app-container" style={{ padding: "30px 20px" }}>
        <div style={{ maxWidth: "460px", margin: "0 auto" }}>
          <div className="portal-card">
            <div style={{ textAlign: "center", marginBottom: "18px" }}>
              <h2 style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--text-main)" }}>
                Create Student Account
              </h2>
              <p style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>
                Takes less than a minute. Your hostel block will be used for delivery drop-offs.
              </p>
            </div>

            <form onSubmit={handleSignup}>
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
                <label>College Email</label>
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
                style={{ width: "100%", justifyContent: "center", marginTop: "8px" }}
                disabled={loading}
              >
                {loading ? "Registering..." : "Create Account & Start Ordering"}
              </button>
            </form>

            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", textAlign: "center", marginTop: "14px" }}>
              Already registered?{" "}
              <span
                style={{ color: "var(--primary)", cursor: "pointer", fontWeight: 700 }}
                onClick={() => navigate("/login")}
              >
                Login here
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Signup;