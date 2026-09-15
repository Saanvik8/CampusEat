import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [student, setStudent] = useState(null);
  const [staff, setStaff] = useState(null);

  const checkAuth = () => {
    try {
      const storedStudent = localStorage.getItem("student");
      setStudent(storedStudent ? JSON.parse(storedStudent) : null);

      const storedStaff = localStorage.getItem("staffUser");
      setStaff(storedStaff ? JSON.parse(storedStaff) : null);
    } catch (e) {
      console.error("Failed to parse auth", e);
    }
  };

  useEffect(() => {
    checkAuth();

    const handleAuthChange = () => checkAuth();
    window.addEventListener("authChange", handleAuthChange);
    window.addEventListener("storage", handleAuthChange);

    return () => {
      window.removeEventListener("authChange", handleAuthChange);
      window.removeEventListener("storage", handleAuthChange);
    };
  }, [location]);

  const handleStudentLogout = () => {
    localStorage.removeItem("student");
    window.dispatchEvent(new Event("authChange"));
    navigate("/login");
  };

  const handleStaffLogout = () => {
    localStorage.removeItem("staffUser");
    window.dispatchEvent(new Event("authChange"));
    navigate("/staff-login");
  };

  return (
    <>
      {/* Top Notice Bar */}
      <div className="top-notice-bar">
        <span className="pill">Campus Service</span>
        <span>Direct hostel delivery to Blocks A, B, C &amp; D &bull; Avg. 15–20 mins &bull; Zero delivery surcharge</span>
      </div>

      <nav>
        <div className="nav-inner">
          <div className="brand-logo" onClick={() => navigate(student ? "/restaurants" : "/")}>
            <div className="brand-icon">
              {/* Clean Utensils SVG */}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 2v6a3 3 0 0 1-3 3 3 3 0 0 1-3-3V2" />
                <path d="M15 2v14" />
                <path d="M6 2v20" />
                <path d="M6 7h4a2 2 0 0 0 2-2V2" />
              </svg>
            </div>
            <div className="brand-name">
              CAMPUS <span>EAT</span>
            </div>
          </div>

          <div className="nav-menu">
            <button
              className={`nav-link ${location.pathname === "/restaurants" ? "active" : ""}`}
              onClick={() => navigate("/restaurants")}
            >
              Restaurants
            </button>

            {student ? (
              <>
                <div className="nav-user-pill">
                  <div className="user-avatar-circle">
                    {student.Name ? student.Name.charAt(0).toUpperCase() : "S"}
                  </div>
                  <div style={{ lineHeight: 1.2 }}>
                    <div className="user-name-text">{student.Name || "Student"}</div>
                    <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>
                      {student.Hostel_Name || "Hostel"}
                    </div>
                  </div>
                </div>
                <button className="nav-logout-btn" onClick={handleStudentLogout}>
                  Logout
                </button>
              </>
            ) : staff ? (
              <>
                <button
                  className={`nav-link nav-link-staff ${location.pathname === "/staff-login" ? "active" : ""}`}
                  onClick={() => navigate("/staff-login")}
                >
                  Staff Portal: {staff.Name}
                </button>
                <button className="nav-logout-btn" onClick={handleStaffLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  className={`nav-link ${location.pathname === "/admin-login" ? "active" : ""}`}
                  onClick={() => navigate("/admin-login")}
                >
                  Admin
                </button>

                <button
                  className={`nav-link nav-link-staff ${location.pathname === "/staff-login" ? "active" : ""}`}
                  onClick={() => navigate("/staff-login")}
                >
                  Staff Portal
                </button>

                <button
                  className="btn-primary"
                  style={{ padding: "7px 16px", fontSize: "0.82rem" }}
                  onClick={() => navigate("/login")}
                >
                  Student Login
                </button>
              </>
            )}
          </div>
        </div>
      </nav>
    </>
  );
}

export default Navbar;